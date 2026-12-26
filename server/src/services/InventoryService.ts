import mongoose, { ClientSession, Types } from 'mongoose';
import crypto from 'crypto';
import {
  InventoryBalance,
  InventoryReservation,
  InventoryMovement,
  IInventoryReservation,
} from '../models/index.js';

export interface ReserveItemRequest {
  variantId: string;
  sku: string;
  quantity: number;
}

export class InventoryService {
  /**
   * Atomically reserves stock using a MongoDB multi-document transaction.
   * Sorts variant IDs consistently to prevent deadlock.
   */
  static async reserveStock(params: {
    items: ReserveItemRequest[];
    orderReference?: string;
    cartId?: string;
    customerId?: string;
    expiryMinutes?: number;
    externalSession?: ClientSession;
  }): Promise<{ reservationReference: string; expiresAt: Date }> {
    const session = params.externalSession || (await mongoose.startSession());
    const isLocalSession = !params.externalSession;

    if (isLocalSession) {
      session.startTransaction();
    }

    try {
      // Sort items by variantId to prevent database transaction deadlocks
      const sortedItems = [...params.items].sort((a, b) => a.variantId.localeCompare(b.variantId));
      const reservationReference = `RES-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const expiresAt = new Date(Date.now() + (params.expiryMinutes || 15) * 60 * 1000);

      const reservationItems: any[] = [];

      for (const item of sortedItems) {
        // Atomic conditional update: only reserve if (onHand - reserved - committed - unavailable) >= quantity
        // Using MongoDB aggregation expression in findOneAndUpdate or strict query condition:
        const balance = await InventoryBalance.findOneAndUpdate(
          {
            variant: new Types.ObjectId(item.variantId),
            $expr: {
              $gte: [
                {
                  $subtract: [
                    '$onHand',
                    { $add: ['$reserved', '$committed', '$unavailable'] },
                  ],
                },
                item.quantity,
              ],
            },
          },
          {
            $inc: { reserved: item.quantity },
          },
          { session, new: true }
        );

        if (!balance) {
          throw new Error(`Insufficient stock for item SKU: ${item.sku}. Requested: ${item.quantity}`);
        }

        reservationItems.push({
          variant: balance.variant,
          sku: balance.sku,
          quantity: item.quantity,
        });

        // Record movement ledger atomically
        await InventoryMovement.create(
          [
            {
              variant: balance.variant,
              sku: balance.sku,
              quantity: item.quantity,
              movementType: 'CHECKOUT_RESERVE',
              orderReference: params.orderReference,
              reservationReference,
              actorRole: 'SYSTEM',
              reason: `Checkout reservation hold (${item.quantity} units)`,
              onHandAfter: balance.onHand,
              reservedAfter: balance.reserved,
              committedAfter: balance.committed,
              unavailableAfter: balance.unavailable,
            },
          ],
          { session }
        );
      }

      // Create reservation document
      await InventoryReservation.create(
        [
          {
            reservationReference,
            orderReference: params.orderReference,
            cartId: params.cartId,
            customerId: params.customerId ? new Types.ObjectId(params.customerId) : undefined,
            items: reservationItems,
            status: 'active',
            expiresAt,
          },
        ],
        { session }
      );

      if (isLocalSession) {
        await session.commitTransaction();
      }

      return { reservationReference, expiresAt };
    } catch (err) {
      if (isLocalSession) {
        await session.abortTransaction();
      }
      throw err;
    } finally {
      if (isLocalSession) {
        session.endSession();
      }
    }
  }

  /**
   * Confirms payment: moves reserved stock to committed stock.
   */
  static async confirmCommittedStock(
    reservationReference: string,
    orderReference: string,
    externalSession?: ClientSession
  ): Promise<void> {
    const session = externalSession || (await mongoose.startSession());
    const isLocalSession = !externalSession;

    if (isLocalSession) {
      session.startTransaction();
    }

    try {
      const reservation = await InventoryReservation.findOne({
        reservationReference,
        status: 'active',
      }).session(session);

      if (!reservation) {
        throw new Error(`Active reservation ${reservationReference} not found.`);
      }

      for (const item of reservation.items) {
        const balance = await InventoryBalance.findOneAndUpdate(
          {
            variant: item.variant,
            reserved: { $gte: item.quantity },
          },
          {
            $inc: { reserved: -item.quantity, committed: item.quantity },
          },
          { session, new: true }
        );

        if (!balance) {
          throw new Error(`Inconsistent stock balance for variant ${item.sku} during commitment.`);
        }

        await InventoryMovement.create(
          [
            {
              variant: balance.variant,
              sku: balance.sku,
              quantity: item.quantity,
              movementType: 'ORDER_CONFIRM',
              orderReference,
              reservationReference,
              actorRole: 'SYSTEM',
              reason: 'Payment captured: reserved stock committed',
              onHandAfter: balance.onHand,
              reservedAfter: balance.reserved,
              committedAfter: balance.committed,
              unavailableAfter: balance.unavailable,
            },
          ],
          { session }
        );
      }

      reservation.status = 'completed';
      reservation.completedAt = new Date();
      await reservation.save({ session });

      if (isLocalSession) {
        await session.commitTransaction();
      }
    } catch (err) {
      if (isLocalSession) {
        await session.abortTransaction();
      }
      throw err;
    } finally {
      if (isLocalSession) {
        session.endSession();
      }
    }
  }

  /**
   * Releases an active reservation if payment is cancelled or failed.
   */
  static async releaseReservation(
    reservationReference: string,
    reason = 'Payment cancelled/failed',
    externalSession?: ClientSession
  ): Promise<void> {
    const session = externalSession || (await mongoose.startSession());
    const isLocalSession = !externalSession;

    if (isLocalSession) {
      session.startTransaction();
    }

    try {
      const reservation = await InventoryReservation.findOne({
        reservationReference,
        status: 'active',
      }).session(session);

      if (!reservation) return; // Already released or expired

      for (const item of reservation.items) {
        const balance = await InventoryBalance.findOneAndUpdate(
          {
            variant: item.variant,
            reserved: { $gte: item.quantity },
          },
          {
            $inc: { reserved: -item.quantity },
          },
          { session, new: true }
        );

        if (balance) {
          await InventoryMovement.create(
            [
              {
                variant: balance.variant,
                sku: balance.sku,
                quantity: -item.quantity,
                movementType: 'RESERVATION_RELEASE',
                reservationReference,
                actorRole: 'SYSTEM',
                reason,
                onHandAfter: balance.onHand,
                reservedAfter: balance.reserved,
                committedAfter: balance.committed,
                unavailableAfter: balance.unavailable,
              },
            ],
            { session }
          );
        }
      }

      reservation.status = 'released';
      reservation.releasedAt = new Date();
      await reservation.save({ session });

      if (isLocalSession) {
        await session.commitTransaction();
      }
    } catch (err) {
      if (isLocalSession) {
        await session.abortTransaction();
      }
      throw err;
    } finally {
      if (isLocalSession) {
        session.endSession();
      }
    }
  }

  /**
   * Background cleanup: safely claims and releases expired reservations.
   */
  static async cleanupExpiredReservations(): Promise<number> {
    const expiredList = await InventoryReservation.find({
      status: 'active',
      expiresAt: { $lt: new Date() },
    }).limit(50);

    let count = 0;
    for (const res of expiredList) {
      try {
        await this.releaseReservation(res.reservationReference, 'Reservation expired automatically');
        count++;
      } catch (err) {
        console.error(`Failed to release expired reservation ${res.reservationReference}:`, err);
      }
    }
    return count;
  }

  /**
   * Owner manual stock adjustment with reason.
   */
  static async adjustStock(params: {
    variantId: string;
    delta: number;
    reason: string;
    actorId: string;
    actorRole: string;
  }): Promise<any> {
    const balance = await InventoryBalance.findOneAndUpdate(
      {
        variant: new Types.ObjectId(params.variantId),
        $expr: { $gte: [{ $add: ['$onHand', params.delta] }, 0] },
      },
      {
        $inc: { onHand: params.delta },
      },
      { new: true }
    );

    if (!balance) {
      throw new Error('Adjustment would result in negative on-hand stock.');
    }

    await InventoryMovement.create({
      variant: balance.variant,
      sku: balance.sku,
      quantity: params.delta,
      movementType: 'MANUAL_ADJUSTMENT',
      actorId: new Types.ObjectId(params.actorId),
      actorRole: params.actorRole,
      reason: params.reason,
      onHandAfter: balance.onHand,
      reservedAfter: balance.reserved,
      committedAfter: balance.committed,
      unavailableAfter: balance.unavailable,
    });

    return balance;
  }
}

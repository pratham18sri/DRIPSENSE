import { Types } from 'mongoose';
import {
  ReturnRequest,
  IReturnRequest,
  Order,
  Refund,
  InventoryBalance,
  InventoryMovement,
  ReplacementOrderLink,
  ProductVariant,
} from '../models/index.js';
import { AuditService } from './AuditService.js';

export class ReturnService {
  static async requestReturn(params: {
    orderReference: string;
    customerEmail?: string;
    items: { variantId: string; quantity: number; reason: string; photos?: string[] }[];
    reasonCategory: 'size_fit' | 'damaged' | 'defective' | 'not_as_pictured' | 'other';
    customerNotes?: string;
    type: 'refund' | 'exchange';
    exchangeVariantId?: string;
    customerId?: string;
  }): Promise<IReturnRequest> {
    const order = await Order.findOne({ orderReference: params.orderReference });
    if (!order) throw new Error('Order not found.');

    const emailToVerify = params.customerEmail?.trim();
    if (emailToVerify) {
      if (order.customerEmail.toLowerCase() !== emailToVerify.toLowerCase()) {
        throw new Error('Email does not match order record.');
      }
    } else if (params.customerId && order.customerId) {
      if (order.customerId.toString() !== params.customerId.toString()) {
        throw new Error('Order does not belong to this customer account.');
      }
    } else {
      throw new Error('Customer verification required (email or login).');
    }

    if (order.orderStatus !== 'delivered' && order.orderStatus !== 'shipped') {
      throw new Error('Returns can only be requested for shipped or delivered orders.');
    }

    // Check existing return request
    const existing = await ReturnRequest.findOne({
      orderReference: params.orderReference,
      status: { $in: ['requested', 'approved', 'received', 'inspected'] },
    });
    if (existing) {
      throw new Error('An active return request is already open for this order.');
    }

    const returnItems: any[] = [];
    for (const item of params.items) {
      const orderItem = order.items.find(
        (oi) => oi.variantId.toString() === item.variantId
      );
      if (!orderItem) throw new Error('Item not found in order.');
      if (item.quantity > orderItem.quantity) {
        throw new Error(`Cannot return ${item.quantity} units; only ${orderItem.quantity} purchased.`);
      }

      returnItems.push({
        variantId: orderItem.variantId,
        sku: orderItem.sku,
        title: orderItem.title,
        size: orderItem.size,
        colorName: orderItem.colorName,
        quantity: item.quantity,
        reason: item.reason,
        photos: item.photos || [],
      });
    }

    const returnReq = await ReturnRequest.create({
      orderId: order._id,
      orderReference: order.orderReference,
      customerId: params.customerId ? new Types.ObjectId(params.customerId) : order.customerId,
      customerEmail: order.customerEmail,
      items: returnItems,
      reasonCategory: params.reasonCategory,
      customerNotes: params.customerNotes,
      status: 'requested',
      type: params.type,
      exchangeVariantId: params.exchangeVariantId ? new Types.ObjectId(params.exchangeVariantId) : undefined,
      restocked: false,
    });

    return returnReq;
  }

  static async reviewReturn(params: {
    returnId: string;
    status: 'approved' | 'rejected' | 'received' | 'inspected' | 'refunded' | 'exchanged' | 'closed';
    inspectionNotes?: string;
    restock: boolean;
    refundAmountPaise?: number;
    ownerId: string;
  }): Promise<IReturnRequest> {
    const returnReq = await ReturnRequest.findById(params.returnId);
    if (!returnReq) throw new Error('Return request not found.');

    returnReq.status = params.status;
    if (params.inspectionNotes) returnReq.inspectionNotes = params.inspectionNotes;

    const order = await Order.findById(returnReq.orderId);

    // Prevent duplicate stock restoration; restock only after receipt/inspection decision
    if (['inspected', 'received'].includes(params.status) && params.restock) {
      if (!returnReq.restocked) {
        for (const item of returnReq.items) {
          const balance = await InventoryBalance.findOneAndUpdate(
            { variant: item.variantId },
            { $inc: { onHand: item.quantity } },
            { new: true }
          );

          if (balance) {
            await InventoryMovement.create({
              variant: balance.variant,
              sku: balance.sku,
              quantity: item.quantity,
              movementType: 'RETURN_RESTOCK',
              orderReference: returnReq.orderReference,
              actorId: new Types.ObjectId(params.ownerId),
              actorRole: 'OWNER',
              reason: `Return restocked after inspection: ${item.reason}`,
              onHandAfter: balance.onHand,
              reservedAfter: balance.reserved,
              committedAfter: balance.committed,
              unavailableAfter: balance.unavailable,
            });
          }
        }
        returnReq.restocked = true;
      }
    }

    // Prevent duplicate refund creation
    if (params.status === 'refunded' && params.refundAmountPaise && order) {
      if (returnReq.refundId) {
        throw new Error('A refund has already been processed for this return request.');
      }
      const existingSucceededRefunds = await Refund.find({
        orderReference: order.orderReference,
        status: 'succeeded',
      });
      const alreadyRefunded = existingSucceededRefunds.reduce((s, r) => s + r.amountPaise, 0);
      if (params.refundAmountPaise > order.totalPaise - alreadyRefunded) {
        throw new Error('Refund exceeds remaining captured order balance.');
      }

      const refund = await Refund.create({
        orderReference: order.orderReference,
        amountPaise: params.refundAmountPaise,
        currency: order.currency,
        reason: returnReq.reasonCategory,
        status: 'succeeded',
        provider: order.paymentMethod,
        processedAt: new Date(),
      });
      returnReq.refundId = refund._id;
      returnReq.refundAmountPaise = params.refundAmountPaise;

      order.paymentStatus =
        alreadyRefunded + params.refundAmountPaise >= order.totalPaise ? 'refunded' : 'partially_refunded';
      await order.save();
    }

    // Exchange action: validate & reserve stock before creating replacement order link
    if (params.status === 'exchanged' && returnReq.exchangeVariantId && order) {
      if (returnReq.replacementOrderReference) {
        throw new Error('A replacement order has already been created for this return.');
      }
      const replacementVariant = await ProductVariant.findById(returnReq.exchangeVariantId);
      if (!replacementVariant) {
        throw new Error('Requested replacement variant does not exist.');
      }
      const qtyNeeded = returnReq.items.reduce((s, i) => s + i.quantity, 0) || 1;
      const repBal = await InventoryBalance.findOne({ variant: replacementVariant._id });
      const avail = repBal
        ? Math.max(0, repBal.onHand - repBal.reserved - repBal.committed - repBal.unavailable)
        : 0;
      if (!repBal || avail < qtyNeeded) {
        throw new Error(`Insufficient stock for exchange SKU ${replacementVariant.sku} (${avail} available).`);
      }

      const updatedBal = await InventoryBalance.findOneAndUpdate(
        { variant: replacementVariant._id },
        { $inc: { committed: qtyNeeded } },
        { new: true }
      );
      if (updatedBal) {
        await InventoryMovement.create({
          variant: updatedBal.variant,
          sku: updatedBal.sku,
          quantity: -qtyNeeded,
          movementType: 'ORDER_CONFIRM',
          orderReference: order.orderReference,
          actorId: new Types.ObjectId(params.ownerId),
          actorRole: 'OWNER',
          reason: `Exchange stock committed for return ${returnReq._id.toString()}`,
          onHandAfter: updatedBal.onHand,
          reservedAfter: updatedBal.reserved,
          committedAfter: updatedBal.committed,
          unavailableAfter: updatedBal.unavailable,
        });
      }

      const repOrderRef = `REP-${order.orderReference}-${Date.now().toString().slice(-4)}`;
      returnReq.replacementOrderReference = repOrderRef;

      await ReplacementOrderLink.create({
        originalOrderReference: order.orderReference,
        replacementOrderReference: repOrderRef,
        returnRequestId: returnReq._id,
      });
    }

    await returnReq.save();

    await AuditService.log({
      action: `RETURN_${params.status.toUpperCase()}`,
      actorId: params.ownerId,
      resourceType: 'ReturnRequest',
      resourceId: returnReq._id.toString(),
      details: { orderReference: returnReq.orderReference, status: params.status },
    });

    return returnReq;
  }

  static async listReturns(params: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ returns: IReturnRequest[]; total: number; page: number; totalPages: number }> {
    const filter: any = {};
    if (params.status) filter.status = params.status;

    const page = Math.max(1, params.page || 1);
    const limit = Math.min(50, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const [returns, total] = await Promise.all([
      ReturnRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ReturnRequest.countDocuments(filter),
    ]);

    return { returns, total, page, totalPages: Math.ceil(total / limit) };
  }
}

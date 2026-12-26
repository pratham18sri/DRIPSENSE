import crypto from 'crypto';
import Razorpay from 'razorpay';
import {
  Order,
  PaymentAttempt,
  Payment,
  IOrder,
  Cart,
} from '../models/index.js';
import { InventoryService } from './InventoryService.js';
import { NotificationService } from './NotificationService.js';
import { AuditService } from './AuditService.js';

export class PaymentService {
  private static getRazorpayClient(): Razorpay | null {
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
    }
    return null;
  }

  static async createPaymentAttempt(params: {
    orderReference: string;
    amountPaise: number;
    provider: 'simulator' | 'razorpay' | 'cod';
  }): Promise<{
    attemptReference: string;
    providerOrderId?: string;
    keyId?: string;
    paymentMode: string;
  }> {
    const attemptReference = `ATT-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    let providerOrderId: string | undefined = undefined;

    const rzp = this.getRazorpayClient();
    const actualProvider =
      params.provider === 'razorpay' && rzp ? 'razorpay' : params.provider === 'cod' ? 'cod' : 'simulator';

    if (actualProvider === 'razorpay' && rzp) {
      const rzpOrder = await rzp.orders.create({
        amount: params.amountPaise,
        currency: 'INR',
        receipt: params.orderReference,
      });
      providerOrderId = rzpOrder.id;
    } else if (actualProvider === 'simulator') {
      providerOrderId = `sim_order_${Date.now()}`;
    }

    await PaymentAttempt.create({
      attemptReference,
      orderReference: params.orderReference,
      provider: actualProvider,
      providerOrderId,
      amountPaise: params.amountPaise,
      currency: 'INR',
      status: 'initiated',
    });

    return {
      attemptReference,
      providerOrderId,
      keyId: actualProvider === 'razorpay' ? process.env.RAZORPAY_KEY_ID : undefined,
      paymentMode: actualProvider,
    };
  }

  /**
   * Local payment simulator implementation for local dev & testing.
   */
  static async simulatePayment(params: {
    orderReference: string;
    outcome: 'success' | 'failure' | 'cancel' | 'duplicate';
    cartId?: string;
  }): Promise<{ success: boolean; message: string; order: any }> {
    const order = await Order.findOne({ orderReference: params.orderReference });
    if (!order) throw new Error('Order not found.');

    const attempt = await PaymentAttempt.findOne({
      orderReference: params.orderReference,
    }).sort({ createdAt: -1 });

    if (!attempt) throw new Error('Payment attempt not found.');

    if (params.outcome === 'success') {
      // Idempotency guard: prevent duplicate payment capture or discount redemption on retries
      if (order.paymentStatus === 'captured') {
        return {
          success: true,
          message: 'Payment already captured and processed.',
          order,
        };
      }

      attempt.status = 'success';
      attempt.providerPaymentId = `sim_pay_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      await attempt.save();

      // Commit reserved inventory atomically
      if (order.reservationReference) {
        await InventoryService.confirmCommittedStock(
          order.reservationReference,
          order.orderReference
        );
      }

      order.orderStatus = 'confirmed';
      order.paymentStatus = 'captured';
      await order.save();

      // Record discount redemption idempotently (no double counting across retries)
      if (order.discountCode && order.discountPaise > 0) {
        const { Discount, DiscountRedemption } = await import('../models/index.js');
        const existingRed = await DiscountRedemption.findOne({ orderReference: order.orderReference });
        if (!existingRed) {
          const disc = await Discount.findOneAndUpdate(
            { code: order.discountCode.toUpperCase(), isActive: true },
            { $inc: { usedCount: 1 } },
            { new: true }
          );
          if (disc) {
            await DiscountRedemption.create({
              discountId: disc._id,
              code: disc.code,
              orderReference: order.orderReference,
              customerId: order.customerId,
              guestEmail: order.guestEmail || order.customerEmail,
              amountSavedPaise: order.discountPaise,
              redeemedAt: new Date(),
            });
          }
        }
      }

      // Create Payment record
      await Payment.create({
        orderReference: order.orderReference,
        paymentAttemptId: attempt._id,
        amountPaise: order.totalPaise,
        currency: order.currency,
        provider: 'simulator',
        providerPaymentId: attempt.providerPaymentId,
        capturedAt: new Date(),
      });

      // Clear user cart if cartId provided
      if (params.cartId) {
        await Cart.findByIdAndUpdate(params.cartId, { items: [], couponCode: undefined });
      }

      await NotificationService.sendOrderConfirmation(order);

      await AuditService.log({
        action: 'PAYMENT_CAPTURED_SIMULATOR',
        resourceType: 'Order',
        resourceId: order._id.toString(),
        details: { orderReference: order.orderReference, amountPaise: order.totalPaise },
      });

      return {
        success: true,
        message: 'Simulated payment succeeded. Order confirmed.',
        order,
      };
    } else if (params.outcome === 'cancel' || params.outcome === 'failure') {
      attempt.status = params.outcome === 'cancel' ? 'cancelled' : 'failed';
      await attempt.save();

      // Release reserved stock back to available
      if (order.reservationReference) {
        await InventoryService.releaseReservation(
          order.reservationReference,
          `Payment ${params.outcome}`
        );
      }

      order.orderStatus = 'cancelled';
      order.paymentStatus = 'failed';
      order.cancellationReason = `Payment ${params.outcome}`;
      await order.save();

      return {
        success: false,
        message: `Payment ${params.outcome}. Stock reservation released.`,
        order,
      };
    } else {
      // Duplicate event test
      return {
        success: true,
        message: 'Duplicate event acknowledged without double-processing.',
        order,
      };
    }
  }

  static verifyRazorpaySignature(params: {
    orderId: string;
    paymentId: string;
    signature: string;
  }): boolean {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) return false;

    const body = `${params.orderId}|${params.paymentId}`;
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
    return expected === params.signature;
  }
}

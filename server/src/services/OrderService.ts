import crypto from 'crypto';
import { Types } from 'mongoose';
import {
  Order,
  IOrder,
  ProductVariant,
  Product,
  OrderEvent,
  Cart,
  Refund,
} from '../models/index.js';
import { InventoryService } from './InventoryService.js';
import { PricingService } from './PricingService.js';
import { PaymentService } from './PaymentService.js';
import { AuditService } from './AuditService.js';

export class OrderService {
  static async createOrderFromCart(params: {
    cartId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: any;
    billingAddress?: any;
    deliveryOption?: 'standard' | 'express';
    paymentMethod: 'simulator' | 'razorpay' | 'cod';
    notes?: string;
    customerId?: string;
  }): Promise<{ order: IOrder; paymentAttempt: any }> {
    const cart = await Cart.findById(params.cartId);
    if (!cart || cart.items.length === 0) {
      throw new Error('Your bag is currently empty.');
    }

    // Revalidate items against live catalogue
    const variantIds = cart.items.map((i) => i.variant);
    const variants = await ProductVariant.find({ _id: { $in: variantIds } });
    const products = await Product.find({ _id: { $in: cart.items.map((i) => i.product) } });

    const variantMap = new Map<string, any>(variants.map((v) => [v._id.toString(), v]));
    const productMap = new Map<string, any>(products.map((p) => [p._id.toString(), p]));

    const snapshotItems: any[] = [];
    const reserveRequests: any[] = [];

    for (const item of cart.items) {
      const v = variantMap.get(item.variant.toString());
      const p = productMap.get(item.product.toString());
      if (!v || !p || p.status !== 'active' || p.isDemoData || !p.basePricePaise || p.basePricePaise <= 0) {
        throw new Error(`Product "${p?.title || 'Unknown'}" is no longer available. Please remove it from your bag before checking out.`);
      }

      const unitPricePaise = v.pricePaise || p.basePricePaise;
      const lineTotalPaise = unitPricePaise * item.quantity;

      snapshotItems.push({
        productId: p._id,
        category: p.category,
        variantId: v._id,
        sku: v.sku,
        title: p.title,
        slug: p.slug,
        size: v.size,
        colorName: v.colorName,
        colorHex: v.colorHex,
        quantity: item.quantity,
        unitPricePaise,
        lineTotalPaise,
        image: v.images?.[0] || p.coverImage,
      });

      reserveRequests.push({
        variantId: v._id.toString(),
        sku: v.sku,
        quantity: item.quantity,
      });
    }

    const totals = await PricingService.calculateCartTotals({
      items: snapshotItems,
      couponCode: cart.couponCode,
      deliveryOption: params.deliveryOption,
      customerId: params.customerId,
    });

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const orderReference = `FRM-${dateStr}-${randomSuffix}`;

    // Reserve stock atomically with multi-document transaction
    const { reservationReference } = await InventoryService.reserveStock({
      items: reserveRequests,
      orderReference,
      cartId: params.cartId,
      customerId: params.customerId,
      expiryMinutes: 20,
    });

    const isCOD = params.paymentMethod === 'cod';

    const order = await Order.create({
      orderReference,
      customerId: params.customerId ? new Types.ObjectId(params.customerId) : undefined,
      isGuest: !params.customerId,
      guestEmail: !params.customerId ? params.customerEmail.toLowerCase().trim() : undefined,
      customerName: params.customerName.trim(),
      customerEmail: params.customerEmail.toLowerCase().trim(),
      customerPhone: params.customerPhone.trim(),
      shippingAddress: params.shippingAddress,
      billingAddress: params.billingAddress || params.shippingAddress,
      items: snapshotItems,
      subtotalPaise: totals.subtotalPaise,
      discountPaise: totals.discountPaise,
      discountCode: totals.discountCode,
      shippingPaise: totals.shippingPaise,
      taxPaise: totals.taxPaise,
      totalPaise: totals.totalPaise,
      currency: 'INR',
      orderStatus: isCOD ? 'confirmed' : 'pending',
      paymentStatus: isCOD ? 'pending' : 'pending',
      fulfilmentStatus: 'unfulfilled',
      paymentMethod: params.paymentMethod,
      reservationReference,
      notes: params.notes,
    });

    if (isCOD) {
      // For COD, commit stock immediately upon order placement
      await InventoryService.confirmCommittedStock(reservationReference, orderReference);
      await Cart.findByIdAndUpdate(params.cartId, { items: [], couponCode: undefined });
    }

    // Create payment attempt outside the database transaction
    const paymentAttempt = await PaymentService.createPaymentAttempt({
      orderReference,
      amountPaise: order.totalPaise,
      provider: params.paymentMethod,
    });

    await OrderEvent.create({
      orderReference,
      eventType: 'ORDER_CREATED',
      actorRole: params.customerId ? 'CUSTOMER' : 'GUEST',
      actorId: params.customerId ? new Types.ObjectId(params.customerId) : undefined,
      description: `Order ${orderReference} initialized (${isCOD ? 'COD' : 'Online Payment'})`,
    });

    return { order, paymentAttempt };
  }

  static async getOrderByReference(orderReference: string, userEmail?: string, userId?: string, isOwner = false): Promise<IOrder> {
    const order = await Order.findOne({ orderReference });
    if (!order) throw new Error('Order not found.');

    if (!isOwner) {
      const matchCustomer = userId && order.customerId?.toString() === userId;
      const matchEmail = userEmail && order.customerEmail.toLowerCase() === userEmail.toLowerCase();
      if (!matchCustomer && !matchEmail) {
        throw new Error('Access denied. You do not have permission to view this order.');
      }
    }

    return order;
  }

  static async listOrders(params: {
    customerId?: string;
    status?: string;
    paymentStatus?: string;
    fulfilmentStatus?: string;
    courierName?: string;
    city?: string;
    state?: string;
    startDate?: string;
    endDate?: string;
    excludeDemo?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ orders: IOrder[]; total: number; page: number; totalPages: number }> {
    const filter: any = {};
    if (params.customerId) filter.customerId = new Types.ObjectId(params.customerId);
    if (params.status) filter.orderStatus = params.status;
    if (params.paymentStatus) filter.paymentStatus = params.paymentStatus;
    if (params.fulfilmentStatus) filter.fulfilmentStatus = params.fulfilmentStatus;
    if (params.courierName) filter.courierName = { $regex: params.courierName.trim(), $options: 'i' };
    if (params.city) filter['shippingAddress.city'] = { $regex: params.city.trim(), $options: 'i' };
    if (params.state) filter['shippingAddress.state'] = { $regex: params.state.trim(), $options: 'i' };
    if (params.excludeDemo) filter.isDemoData = { $ne: true };
    if (params.startDate || params.endDate) {
      filter.createdAt = {};
      if (params.startDate) filter.createdAt.$gte = new Date(params.startDate);
      if (params.endDate) filter.createdAt.$lte = new Date(params.endDate);
    }
    if (params.search) {
      const q = params.search.trim();
      filter.$or = [
        { orderReference: { $regex: q, $options: 'i' } },
        { customerEmail: { $regex: q, $options: 'i' } },
        { customerName: { $regex: q, $options: 'i' } },
        { customerPhone: { $regex: q, $options: 'i' } },
        { trackingNumber: { $regex: q, $options: 'i' } },
        { 'items.title': { $regex: q, $options: 'i' } },
        { 'items.sku': { $regex: q, $options: 'i' } },
      ];
    }

    const page = Math.max(1, params.page || 1);
    const limit = Math.min(50, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter),
    ]);

    return { orders, total, page, totalPages: Math.ceil(total / limit) };
  }

  static async cancelOrder(orderReference: string, reason: string, actorRole = 'CUSTOMER', actorId?: string): Promise<IOrder> {
    const order = await Order.findOne({ orderReference });
    if (!order) throw new Error('Order not found.');

    if (['shipped', 'delivered', 'cancelled'].includes(order.orderStatus)) {
      throw new Error(`Order cannot be cancelled in status: ${order.orderStatus}`);
    }

    if (order.reservationReference) {
      await InventoryService.releaseReservation(order.reservationReference, `Order cancelled: ${reason}`);
    }

    order.orderStatus = 'cancelled';
    order.cancelledAt = new Date();
    order.cancellationReason = reason;
    await order.save();

    await OrderEvent.create({
      orderReference,
      eventType: 'ORDER_CANCELLED',
      actorRole,
      actorId: actorId ? new Types.ObjectId(actorId) : undefined,
      description: `Order cancelled. Reason: ${reason}`,
    });

    return order;
  }

  static async setDeliveryEstimate(
    orderReference: string,
    params: { date?: Date; range?: string; notes?: string; actorEmail?: string }
  ): Promise<IOrder> {
    const order = await Order.findOne({ orderReference });
    if (!order) throw new Error('Order not found.');

    if (params.date) order.estimatedDeliveryDate = params.date;
    if (params.range) order.estimatedDeliveryRange = params.range;
    if (params.notes) order.internalNotes = params.notes;

    await order.save();

    await OrderEvent.create({
      orderReference,
      eventType: 'DELIVERY_ESTIMATE_UPDATED',
      actorRole: 'OWNER',
      description: `Delivery estimate updated to: ${params.range || params.date?.toISOString() || 'custom'}`,
      metadata: { date: params.date, range: params.range, notes: params.notes },
    });

    return order;
  }

  static async issueRefund(
    orderReference: string,
    params: { amountPaise: number; reason: string; actorEmail?: string }
  ): Promise<any> {
    const order = await Order.findOne({ orderReference });
    if (!order) throw new Error('Order not found.');

    if (order.paymentStatus !== 'captured' && order.paymentStatus !== 'partially_refunded') {
      throw new Error('Only captured orders can be refunded.');
    }

    // Check existing refunds
    const existingRefunds = await Refund.find({ orderReference, status: 'succeeded' });
    const totalRefunded = existingRefunds.reduce((sum: number, r: any) => sum + r.amountPaise, 0);
    const maxRefundable = order.totalPaise - totalRefunded;

    if (params.amountPaise <= 0 || params.amountPaise > maxRefundable) {
      throw new Error(`Refund amount must be between 1 and ₹${maxRefundable / 100} remaining captured amount.`);
    }

    const refund = await Refund.create({
      orderReference,
      amountPaise: params.amountPaise,
      currency: order.currency,
      reason: params.reason,
      status: 'succeeded',
      provider: order.paymentMethod,
      providerRefundId: `ref_${Date.now()}`,
      processedAt: new Date(),
    });

    const newTotalRefunded = totalRefunded + params.amountPaise;
    order.paymentStatus = newTotalRefunded >= order.totalPaise ? 'refunded' : 'partially_refunded';
    await order.save();

    await OrderEvent.create({
      orderReference,
      eventType: 'REFUND_PROCESSED',
      actorRole: 'OWNER',
      description: `Refund of ₹${params.amountPaise / 100} issued. Reason: ${params.reason}`,
      metadata: { refundId: refund._id, amountPaise: params.amountPaise },
    });

    return refund;
  }
}

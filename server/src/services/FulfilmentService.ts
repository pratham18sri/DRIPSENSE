import { Order, Shipment, InventoryBalance, InventoryMovement, OrderEvent } from '../models/index.js';
import { Types } from 'mongoose';

export class FulfilmentService {
  static async createShipment(params: {
    orderReference: string;
    courierName: string;
    trackingNumber: string;
    trackingUrl?: string;
    ownerId: string;
  }): Promise<any> {
    const order = await Order.findOne({ orderReference: params.orderReference });
    if (!order) throw new Error('Order not found.');

    if (order.orderStatus === 'cancelled') {
      throw new Error('Cannot ship a cancelled order.');
    }

    // Create Shipment
    const shipmentItems = order.items.map((i) => ({ sku: i.sku, quantity: i.quantity }));
    const shipment = await Shipment.create({
      orderReference: order.orderReference,
      courierName: params.courierName,
      trackingNumber: params.trackingNumber,
      trackingUrl: params.trackingUrl,
      items: shipmentItems,
      status: 'in_transit',
      shippedAt: new Date(),
    });

    // Reduce onHand and committed stock in inventory ledger
    for (const item of order.items) {
      const balance = await InventoryBalance.findOneAndUpdate(
        { variant: item.variantId },
        {
          $inc: { onHand: -item.quantity, committed: -item.quantity },
        },
        { new: true }
      );

      if (balance) {
        await InventoryMovement.create({
          variant: balance.variant,
          sku: balance.sku,
          quantity: -item.quantity,
          movementType: 'ORDER_DISPATCH',
          orderReference: order.orderReference,
          actorId: new Types.ObjectId(params.ownerId),
          actorRole: 'OWNER',
          reason: `Dispatched with courier ${params.courierName} (${params.trackingNumber})`,
          onHandAfter: balance.onHand,
          reservedAfter: balance.reserved,
          committedAfter: balance.committed,
          unavailableAfter: balance.unavailable,
        });
      }
    }

    order.orderStatus = 'shipped';
    order.fulfilmentStatus = 'shipped';
    order.shippedAt = new Date();
    order.trackingNumber = params.trackingNumber;
    order.courierName = params.courierName;
    await order.save();

    await OrderEvent.create({
      orderReference: order.orderReference,
      eventType: 'ORDER_SHIPPED',
      actorRole: 'OWNER',
      actorId: new Types.ObjectId(params.ownerId),
      description: `Dispatched via ${params.courierName}. Tracking: ${params.trackingNumber}`,
    });

    return shipment;
  }

  static async markDelivered(orderReference: string, ownerId: string): Promise<any> {
    const order = await Order.findOne({ orderReference });
    if (!order) throw new Error('Order not found.');

    order.orderStatus = 'delivered';
    order.fulfilmentStatus = 'delivered';
    order.deliveredAt = new Date();
    await order.save();

    await Shipment.updateMany(
      { orderReference },
      { status: 'delivered', deliveredAt: new Date() }
    );

    await OrderEvent.create({
      orderReference,
      eventType: 'ORDER_DELIVERED',
      actorRole: 'OWNER',
      actorId: new Types.ObjectId(ownerId),
      description: 'Shipment delivered to customer.',
    });

    return order;
  }
}

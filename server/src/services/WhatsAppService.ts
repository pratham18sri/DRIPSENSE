import { Order, StoreSettings, CommunicationLog } from '../models/index.js';
import { normalizePhone } from '../utils/phone.js';
import { AuditService } from './AuditService.js';

export interface WhatsAppDraftResult {
  orderReference: string;
  recipientName: string;
  recipientPhone: string;
  digitsOnly: string;
  phone?: string;
  message: string;
  messageBody?: string;
  waUrl: string;
  waMeUrl?: string;
  logId: string;
}

export class WhatsAppService {
  /**
   * Generates a personalized WhatsApp delivery update draft with verified order information
   * and a URL-encoded wa.me link.
   */
  static async generateDraft(params: {
    orderReference: string;
    templateType?: 'order_confirmation' | 'dispatch' | 'tracking' | 'estimated_delivery' | 'delivery_follow_up';
    deliveryEstimate?: string;
    customMessage?: string;
    actorEmail?: string;
  }): Promise<WhatsAppDraftResult> {
    const order = await Order.findOne({ orderReference: params.orderReference });
    if (!order) throw new Error('Order not found.');
    if (order.isDemoData) {
      throw new Error('Cannot generate customer WhatsApp messages for DEMO / TEST records.');
    }

    const settings = await StoreSettings.findOne().lean();
    const brandName = settings?.brandName || 'Drip sense';

    // Verify recipient phone number
    const rawPhone = order.shippingAddress?.phone || order.customerPhone;
    const phoneNorm = normalizePhone(rawPhone);
    if (!phoneNorm.isValid || !phoneNorm.digitsOnly) {
      throw new Error(`Customer phone number (${rawPhone}) could not be parsed to a valid international format.`);
    }

    let estimate = params.deliveryEstimate || order.estimatedDeliveryRange || '';
    if (!estimate && order.estimatedDeliveryDate) {
      estimate = new Date(order.estimatedDeliveryDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }

    const tplType = params.templateType || (estimate ? 'estimated_delivery' : 'dispatch');
    if (tplType === 'estimated_delivery' && !estimate) {
      throw new Error(
        'Expected delivery date or range is required for Estimated Delivery messages. Set an estimate first or pick another template.'
      );
    }

    const itemSummaries = order.items.map((it) => `${it.quantity}x ${it.title} (${it.size})`);
    const shortProductSummary = itemSummaries.join(', ');

    const trackingLine =
      order.trackingNumber && order.courierName
        ? `Tracking: ${order.courierName} — ${order.trackingNumber}${order.trackingUrl ? ` (${order.trackingUrl})` : ''}`
        : '';

    const statusMap: Record<string, string> = {
      unfulfilled: 'Confirmed & Preparing',
      partially_shipped: 'Partially Dispatched',
      shipped: 'Dispatched / In Transit',
      delivered: 'Delivered',
    };
    const fulfilmentStatus = statusMap[order.fulfilmentStatus] || order.fulfilmentStatus;

    let message = '';
    if (params.customMessage && params.customMessage.trim()) {
      message = params.customMessage.trim();
    } else if (tplType === 'order_confirmation') {
      message = [
        `Hi ${order.customerName},`,
        '',
        `Thank you for ordering from ${brandName}!`,
        `Order: ${order.orderReference}`,
        `Items: ${shortProductSummary}`,
        `Status: ${fulfilmentStatus}`,
        '',
        'We will share tracking details once dispatched.',
      ].join('\n');
    } else if (tplType === 'delivery_follow_up') {
      message = [
        `Hi ${order.customerName},`,
        '',
        `Your ${brandName} order ${order.orderReference} (${shortProductSummary}) has been marked delivered.`,
        'Please reply to this message if you need any sizing or after-sales assistance.',
      ].join('\n');
    } else {
      message = [
        `Hi ${order.customerName},`,
        '',
        `Update on your ${brandName} order:`,
        '',
        `Order: ${order.orderReference}`,
        `Items: ${shortProductSummary}`,
        `Status: ${fulfilmentStatus}`,
        estimate ? `Expected delivery: ${estimate}` : '',
        trackingLine || '',
        '',
        'For assistance, please reply to this message.',
      ]
        .filter((line) => line !== '')
        .join('\n');
    }

    // Format wa.me link: digits only, encoded text
    const waUrl = `https://wa.me/${phoneNorm.digitsOnly}?text=${encodeURIComponent(message)}`;

    // Persist draft in communication log
    const log = await CommunicationLog.create({
      orderReference: order.orderReference,
      channel: 'whatsapp',
      recipientPhone: phoneNorm.e164,
      recipientEmail: order.customerEmail,
      templateName: tplType,
      messageBody: message,
      status: 'drafted',
      provider: 'manual_wa_me',
      actorEmail: params.actorEmail,
      metadata: {
        digitsOnly: phoneNorm.digitsOnly,
        waUrl,
        estimate: estimate || undefined,
      },
    });

    return {
      orderReference: order.orderReference,
      recipientName: order.customerName,
      recipientPhone: phoneNorm.formatted,
      digitsOnly: phoneNorm.digitsOnly,
      phone: phoneNorm.formatted,
      message,
      messageBody: message,
      waUrl,
      waMeUrl: waUrl,
      logId: log._id.toString(),
    };
  }

  static async markOpened(logId: string, actorEmail?: string): Promise<void> {
    const log = await CommunicationLog.findById(logId);
    if (log && log.status === 'drafted') {
      log.status = 'opened';
      if (actorEmail) log.actorEmail = actorEmail;
      await log.save();
    }
  }

  static async markSent(logId: string, actorEmail?: string): Promise<void> {
    const log = await CommunicationLog.findById(logId);
    if (log) {
      log.status = 'marked_sent';
      if (actorEmail) log.actorEmail = actorEmail;
      await log.save();

      await AuditService.log({
        action: 'WHATSAPP_UPDATE_MANUALLY_SENT',
        actorEmail,
        actorRole: 'OWNER',
        resourceType: 'Order',
        resourceId: log.orderReference,
        details: { logId: log._id.toString(), phone: log.recipientPhone },
      });
    }
  }

  static async getLogs(orderReference: string) {
    return CommunicationLog.find({ orderReference }).sort({ createdAt: -1 }).lean();
  }
}

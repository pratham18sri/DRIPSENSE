import { Types } from 'mongoose';
import { CustomerRequest, ICustomerRequest, Order, OrderEvent } from '../models/index.js';
import { AuditService } from './AuditService.js';

export class CustomerRequestService {
  static async createRequest(params: {
    orderReference?: string;
    customerId?: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    requestType: 'order_query' | 'address_change' | 'cancellation' | 'size_exchange' | 'return_refund' | 'product_availability';
    description: string;
    attachments?: string[];
    proposedAddress?: any;
  }): Promise<ICustomerRequest> {
    let orderId: Types.ObjectId | undefined;

    if (params.orderReference) {
      const order = await Order.findOne({ orderReference: params.orderReference });
      if (!order) throw new Error(`Order ${params.orderReference} was not found.`);
      orderId = order._id;

      if (params.requestType === 'address_change') {
        if (order.fulfilmentStatus === 'shipped' || order.fulfilmentStatus === 'delivered') {
          throw new Error('Address changes cannot be requested after order has been shipped or delivered.');
        }
        if (!params.proposedAddress) {
          throw new Error('Proposed delivery address is mandatory for address change requests.');
        }
      }
    }

    const request = await CustomerRequest.create({
      orderReference: params.orderReference,
      orderId,
      customerId: params.customerId ? new Types.ObjectId(params.customerId) : undefined,
      customerName: params.customerName.trim(),
      customerEmail: params.customerEmail.toLowerCase().trim(),
      customerPhone: params.customerPhone?.trim(),
      requestType: params.requestType,
      description: params.description.trim(),
      attachments: params.attachments || [],
      proposedAddress: params.proposedAddress,
      status: 'open',
    });

    await AuditService.log({
      action: 'CUSTOMER_REQUEST_CREATED',
      actorEmail: params.customerEmail,
      actorRole: 'CUSTOMER',
      resourceType: 'CustomerRequest',
      resourceId: request._id.toString(),
      details: { requestType: params.requestType, orderReference: params.orderReference },
    });

    return request;
  }

  static async listRequests(params: {
    status?: string;
    requestType?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (params.status && params.status !== 'all') {
      filter.status = params.status;
    }
    if (params.requestType && params.requestType !== 'all') {
      filter.requestType = params.requestType;
    }
    if (params.search) {
      const regex = new RegExp(params.search, 'i');
      filter.$or = [
        { customerName: regex },
        { customerEmail: regex },
        { orderReference: regex },
        { description: regex },
      ];
    }

    const [requests, total] = await Promise.all([
      CustomerRequest.find(filter)
        .populate('orderId', 'orderReference orderStatus fulfilmentStatus totalPaise')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CustomerRequest.countDocuments(filter),
    ]);

    return {
      requests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async getRequestById(id: string) {
    const request = await CustomerRequest.findById(id)
      .populate('orderId')
      .populate('customerId', 'name email createdAt')
      .lean();
    if (!request) throw new Error('Customer request not found.');
    return request;
  }

  static async updateRequest(id: string, params: {
    status?: string;
    internalNotes?: string;
    customerResponse?: string;
    actorEmail?: string;
  }) {
    const request = await CustomerRequest.findById(id);
    if (!request) throw new Error('Customer request not found.');

    if (params.status) request.status = params.status as any;
    if (params.internalNotes !== undefined) request.internalNotes = params.internalNotes;
    if (params.customerResponse !== undefined) request.customerResponse = params.customerResponse;

    await request.save();

    await AuditService.log({
      action: 'CUSTOMER_REQUEST_UPDATED',
      actorEmail: params.actorEmail,
      actorRole: 'OWNER',
      resourceType: 'CustomerRequest',
      resourceId: request._id.toString(),
      details: { status: request.status },
    });

    return request;
  }

  static async applyAddressChange(id: string, actorEmail?: string) {
    const request = await CustomerRequest.findById(id);
    if (!request) throw new Error('Customer request not found.');
    if (request.requestType !== 'address_change' || !request.proposedAddress) {
      throw new Error('This request does not contain a proposed address change.');
    }

    const order = await Order.findOne({ orderReference: request.orderReference });
    if (!order) throw new Error('Linked order not found.');

    if (order.fulfilmentStatus === 'shipped' || order.fulfilmentStatus === 'delivered') {
      throw new Error('Cannot update delivery address: Order has already been dispatched.');
    }

    // Save previous snapshot in event
    const oldAddress = { ...order.shippingAddress };

    // Apply proposed address
    order.shippingAddress = {
      fullName: request.proposedAddress.fullName || order.shippingAddress.fullName,
      phone: request.proposedAddress.phone || order.shippingAddress.phone,
      addressLine1: request.proposedAddress.addressLine1 || order.shippingAddress.addressLine1,
      addressLine2: request.proposedAddress.addressLine2,
      city: request.proposedAddress.city || order.shippingAddress.city,
      state: request.proposedAddress.state || order.shippingAddress.state,
      postalCode: request.proposedAddress.postalCode || order.shippingAddress.postalCode,
      country: request.proposedAddress.country || 'India',
      landmark: request.proposedAddress.landmark,
      instructions: request.proposedAddress.instructions,
    };

    await order.save();

    // Create order event
    await OrderEvent.create({
      orderReference: order.orderReference,
      eventType: 'SHIPPING_ADDRESS_CHANGED_BY_REQUEST',
      actorRole: 'OWNER',
      description: `Delivery address updated as requested by customer in request ${request._id}`,
      metadata: { oldAddress, newAddress: order.shippingAddress },
    });

    request.status = 'resolved';
    request.customerResponse = 'Delivery address updated successfully prior to dispatch.';
    await request.save();

    await AuditService.log({
      action: 'ORDER_ADDRESS_UPDATED_VIA_REQUEST',
      actorEmail,
      actorRole: 'OWNER',
      resourceType: 'Order',
      resourceId: order.orderReference,
      details: { requestId: request._id.toString() },
    });

    return { order, request };
  }
}

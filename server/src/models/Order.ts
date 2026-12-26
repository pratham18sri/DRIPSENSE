import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IOrderItemSnapshot {
  productId: Types.ObjectId;
  variantId: Types.ObjectId;
  sku: string;
  title: string;
  slug: string;
  size: string;
  colorName: string;
  colorHex: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  image: string;
}

export interface IAddressSnapshot {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  landmark?: string;
  instructions?: string;
  label?: string;
  coordinates?: {
    lat: number;
    lng: number;
    accuracy?: number;
  };
}

export interface IOrder extends Document {
  orderReference: string;
  customerId?: Types.ObjectId;
  isGuest: boolean;
  guestEmail?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: IAddressSnapshot;
  billingAddress?: IAddressSnapshot;
  items: IOrderItemSnapshot[];
  subtotalPaise: number;
  discountPaise: number;
  discountCode?: string;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  currency: string;
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'captured' | 'failed' | 'refunded' | 'partially_refunded';
  fulfilmentStatus: 'unfulfilled' | 'partially_shipped' | 'shipped' | 'delivered';
  paymentMethod: 'simulator' | 'razorpay' | 'cod';
  reservationReference?: string;
  notes?: string;
  internalNotes?: string;
  estimatedDeliveryDate?: Date;
  estimatedDeliveryRange?: string;
  cancelledAt?: Date;
  cancellationReason?: string;
  shippedAt?: Date;
  deliveredAt?: Date;
  trackingNumber?: string;
  trackingUrl?: string;
  courierName?: string;
  isDemoData?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderReference: { type: String, required: true, unique: true, uppercase: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    isGuest: { type: Boolean, default: false },
    guestEmail: { type: String, lowercase: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    customerPhone: { type: String, required: true, trim: true },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine1: { type: String, required: true },
      addressLine2: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true, default: 'India' },
      landmark: { type: String },
      instructions: { type: String },
      label: { type: String, default: 'home' },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
        accuracy: { type: Number },
      },
    },
    billingAddress: {
      fullName: { type: String },
      phone: { type: String },
      addressLine1: { type: String },
      addressLine2: { type: String },
      city: { type: String },
      state: { type: String },
      postalCode: { type: String },
      country: { type: String },
    },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
        sku: { type: String, required: true },
        title: { type: String, required: true },
        slug: { type: String, required: true },
        size: { type: String, required: true },
        colorName: { type: String, required: true },
        colorHex: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPricePaise: { type: Number, required: true },
        lineTotalPaise: { type: Number, required: true },
        image: { type: String, required: true },
      },
    ],
    subtotalPaise: { type: Number, required: true },
    discountPaise: { type: Number, default: 0 },
    discountCode: { type: String },
    shippingPaise: { type: Number, default: 0 },
    taxPaise: { type: Number, default: 0 },
    totalPaise: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    orderStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'captured', 'failed', 'refunded', 'partially_refunded'],
      default: 'pending',
      index: true,
    },
    fulfilmentStatus: {
      type: String,
      enum: ['unfulfilled', 'partially_shipped', 'shipped', 'delivered'],
      default: 'unfulfilled',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['simulator', 'razorpay', 'cod'],
      default: 'simulator',
      index: true,
    },
    reservationReference: { type: String },
    notes: { type: String },
    internalNotes: { type: String },
    estimatedDeliveryDate: { type: Date },
    estimatedDeliveryRange: { type: String },
    cancelledAt: { type: Date },
    cancellationReason: { type: String },
    shippedAt: { type: Date },
    deliveredAt: { type: Date },
    trackingNumber: { type: String, index: true },
    trackingUrl: { type: String },
    courierName: { type: String, index: true },
    isDemoData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

// Indexes for performance and reporting
OrderSchema.index({ customerId: 1, createdAt: -1 });
OrderSchema.index({ orderStatus: 1, createdAt: -1 });
OrderSchema.index({ paymentStatus: 1, createdAt: -1 });
OrderSchema.index({ fulfilmentStatus: 1, deliveredAt: -1 });
OrderSchema.index({ customerPhone: 1 });
OrderSchema.index({ 'shippingAddress.city': 1, 'shippingAddress.state': 1 });
OrderSchema.index({ createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', OrderSchema);

export interface IPaymentAttempt extends Document {
  attemptReference: string;
  orderReference: string;
  provider: 'simulator' | 'razorpay' | 'cod';
  providerOrderId?: string;
  providerPaymentId?: string;
  providerSignature?: string;
  amountPaise: number;
  currency: string;
  status: 'initiated' | 'success' | 'failed' | 'cancelled';
  rawPayload?: any;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentAttemptSchema = new Schema<IPaymentAttempt>(
  {
    attemptReference: { type: String, required: true, unique: true, index: true },
    orderReference: { type: String, required: true, index: true },
    provider: { type: String, enum: ['simulator', 'razorpay', 'cod'], required: true },
    providerOrderId: { type: String, index: true },
    providerPaymentId: { type: String, sparse: true, index: true },
    providerSignature: { type: String },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['initiated', 'success', 'failed', 'cancelled'], default: 'initiated', index: true },
    rawPayload: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const PaymentAttempt = mongoose.model<IPaymentAttempt>('PaymentAttempt', PaymentAttemptSchema);

export interface IPayment extends Document {
  orderReference: string;
  paymentAttemptId: Types.ObjectId;
  amountPaise: number;
  currency: string;
  provider: string;
  providerPaymentId: string;
  capturedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    orderReference: { type: String, required: true, index: true },
    paymentAttemptId: { type: Schema.Types.ObjectId, ref: 'PaymentAttempt', required: true },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    provider: { type: String, required: true },
    providerPaymentId: { type: String, required: true, unique: true, index: true },
    capturedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);

export interface IRefund extends Document {
  orderReference: string;
  amountPaise: number;
  currency: string;
  reason: string;
  status: 'pending' | 'succeeded' | 'failed';
  provider: string;
  providerRefundId?: string;
  processedAt?: Date;
  createdAt: Date;
}

const RefundSchema = new Schema<IRefund>(
  {
    orderReference: { type: String, required: true, index: true },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    reason: { type: String, required: true },
    status: { type: String, enum: ['pending', 'succeeded', 'failed'], default: 'pending', index: true },
    provider: { type: String, required: true },
    providerRefundId: { type: String, sparse: true },
    processedAt: { type: Date },
  },
  { timestamps: true }
);

export const Refund = mongoose.model<IRefund>('Refund', RefundSchema);

export interface IShipment extends Document {
  orderReference: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl?: string;
  items: {
    sku: string;
    quantity: number;
  }[];
  status: 'label_created' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered';
  shippedAt: Date;
  deliveredAt?: Date;
  createdAt: Date;
}

const ShipmentSchema = new Schema<IShipment>(
  {
    orderReference: { type: String, required: true, index: true },
    courierName: { type: String, required: true },
    trackingNumber: { type: String, required: true, index: true },
    trackingUrl: { type: String },
    items: [
      {
        sku: { type: String, required: true },
        quantity: { type: Number, required: true },
      },
    ],
    status: {
      type: String,
      enum: ['label_created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'],
      default: 'label_created',
      index: true,
    },
    shippedAt: { type: Date, default: Date.now },
    deliveredAt: { type: Date },
  },
  { timestamps: true }
);

export const Shipment = mongoose.model<IShipment>('Shipment', ShipmentSchema);

export interface IOrderEvent extends Document {
  orderReference: string;
  eventType: string;
  actorRole: string; // 'CUSTOMER' | 'OWNER' | 'SYSTEM'
  actorId?: Types.ObjectId;
  description: string;
  metadata?: any;
  createdAt: Date;
}

const OrderEventSchema = new Schema<IOrderEvent>(
  {
    orderReference: { type: String, required: true, index: true },
    eventType: { type: String, required: true },
    actorRole: { type: String, default: 'SYSTEM' },
    actorId: { type: Schema.Types.ObjectId, ref: 'User' },
    description: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const OrderEvent = mongoose.model<IOrderEvent>('OrderEvent', OrderEventSchema);

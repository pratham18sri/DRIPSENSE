import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IReturnItem {
  variantId: Types.ObjectId;
  sku: string;
  title: string;
  size: string;
  colorName: string;
  quantity: number;
  reason: string;
  photos?: string[];
}

export interface IReturnRequest extends Document {
  orderId: Types.ObjectId;
  orderReference: string;
  customerId?: Types.ObjectId;
  customerEmail: string;
  items: IReturnItem[];
  reasonCategory: 'size_fit' | 'damaged' | 'defective' | 'not_as_pictured' | 'other';
  customerNotes?: string;
  status: 'requested' | 'approved' | 'rejected' | 'received' | 'inspected' | 'refunded' | 'exchanged' | 'closed';
  type: 'refund' | 'exchange';
  exchangeVariantId?: Types.ObjectId;
  replacementOrderId?: Types.ObjectId;
  replacementOrderReference?: string;
  refundAmountPaise?: number;
  refundId?: Types.ObjectId;
  inspectionNotes?: string;
  restocked: boolean;
  reviewedAt?: Date;
  receivedAt?: Date;
  inspectedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReturnRequestSchema = new Schema<IReturnRequest>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    orderReference: { type: String, required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    items: [
      {
        variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
        sku: { type: String, required: true },
        title: { type: String, required: true },
        size: { type: String, required: true },
        colorName: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        reason: { type: String, required: true },
        photos: [{ type: String }],
      },
    ],
    reasonCategory: {
      type: String,
      enum: ['size_fit', 'damaged', 'defective', 'not_as_pictured', 'other'],
      required: true,
    },
    customerNotes: { type: String },
    status: {
      type: String,
      enum: ['requested', 'approved', 'rejected', 'received', 'inspected', 'refunded', 'exchanged', 'closed'],
      default: 'requested',
      index: true,
    },
    type: {
      type: String,
      enum: ['refund', 'exchange'],
      default: 'refund',
    },
    exchangeVariantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant' },
    replacementOrderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    replacementOrderReference: { type: String },
    refundAmountPaise: { type: Number },
    refundId: { type: Schema.Types.ObjectId, ref: 'Refund' },
    inspectionNotes: { type: String },
    restocked: { type: Boolean, default: false },
    reviewedAt: { type: Date },
    receivedAt: { type: Date },
    inspectedAt: { type: Date },
  },
  { timestamps: true }
);

ReturnRequestSchema.index({ status: 1, createdAt: -1 });

export const ReturnRequest = mongoose.model<IReturnRequest>('ReturnRequest', ReturnRequestSchema);

export interface IReplacementOrderLink extends Document {
  originalOrderReference: string;
  replacementOrderReference: string;
  returnRequestId: Types.ObjectId;
  createdAt: Date;
}

const ReplacementOrderLinkSchema = new Schema<IReplacementOrderLink>(
  {
    originalOrderReference: { type: String, required: true, index: true },
    replacementOrderReference: { type: String, required: true, unique: true, index: true },
    returnRequestId: { type: Schema.Types.ObjectId, ref: 'ReturnRequest', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ReplacementOrderLink = mongoose.model<IReplacementOrderLink>('ReplacementOrderLink', ReplacementOrderLinkSchema);

export interface ICustomerRequest extends Document {
  orderReference?: string;
  orderId?: Types.ObjectId;
  customerId?: Types.ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  requestType: 'order_query' | 'address_change' | 'cancellation' | 'size_exchange' | 'return_refund' | 'product_availability';
  description: string;
  attachments?: string[];
  proposedAddress?: {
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
  };
  status: 'open' | 'in_progress' | 'awaiting_customer' | 'resolved' | 'closed';
  internalNotes?: string;
  customerResponse?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerRequestSchema = new Schema<ICustomerRequest>(
  {
    orderReference: { type: String, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    customerPhone: { type: String, trim: true },
    requestType: {
      type: String,
      enum: ['order_query', 'address_change', 'cancellation', 'size_exchange', 'return_refund', 'product_availability'],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    attachments: [{ type: String }],
    proposedAddress: {
      fullName: { type: String },
      phone: { type: String },
      addressLine1: { type: String },
      addressLine2: { type: String },
      city: { type: String },
      state: { type: String },
      postalCode: { type: String },
      country: { type: String, default: 'India' },
      landmark: { type: String },
      instructions: { type: String },
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'awaiting_customer', 'resolved', 'closed'],
      default: 'open',
      index: true,
    },
    internalNotes: { type: String },
    customerResponse: { type: String },
  },
  { timestamps: true }
);

CustomerRequestSchema.index({ status: 1, createdAt: -1 });

export const CustomerRequest = mongoose.model<ICustomerRequest>('CustomerRequest', CustomerRequestSchema);

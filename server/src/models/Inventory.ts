import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInventoryBalance extends Document {
  variant: Types.ObjectId;
  product: Types.ObjectId;
  sku: string;
  onHand: number;
  reserved: number;
  committed: number;
  unavailable: number;
  lowStockThreshold: number;
  createdAt: Date;
  updatedAt: Date;
}

const InventoryBalanceSchema = new Schema<IInventoryBalance>(
  {
    variant: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true, unique: true, index: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    sku: { type: String, required: true, unique: true, uppercase: true, index: true },
    onHand: { type: Number, default: 0, min: 0 },
    reserved: { type: Number, default: 0, min: 0 },
    committed: { type: Number, default: 0, min: 0 },
    unavailable: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5 },
  },
  { timestamps: true }
);

export const InventoryBalance = mongoose.model<IInventoryBalance>('InventoryBalance', InventoryBalanceSchema);

export interface IInventoryReservationItem {
  variant: Types.ObjectId;
  sku: string;
  quantity: number;
}

export type ReservationStatus = 'active' | 'completed' | 'expired' | 'released';

export interface IInventoryReservation extends Document {
  reservationReference: string;
  orderReference?: string;
  cartId?: string;
  customerId?: Types.ObjectId;
  items: IInventoryReservationItem[];
  status: ReservationStatus;
  expiresAt: Date;
  claimedByWorkerAt?: Date;
  completedAt?: Date;
  releasedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InventoryReservationSchema = new Schema<IInventoryReservation>(
  {
    reservationReference: { type: String, required: true, unique: true, index: true },
    orderReference: { type: String, index: true },
    cartId: { type: String, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User' },
    items: [
      {
        variant: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
        sku: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    status: {
      type: String,
      enum: ['active', 'completed', 'expired', 'released'],
      default: 'active',
      index: true,
    },
    expiresAt: { type: Date, required: true, index: true },
    claimedByWorkerAt: { type: Date },
    completedAt: { type: Date },
    releasedAt: { type: Date },
  },
  { timestamps: true }
);

// Compound index for expired reservation background worker
InventoryReservationSchema.index({ status: 1, expiresAt: 1 });

export const InventoryReservation = mongoose.model<IInventoryReservation>('InventoryReservation', InventoryReservationSchema);

export type MovementType =
  | 'INITIAL_LOAD'
  | 'RESTOCK'
  | 'CHECKOUT_RESERVE'
  | 'RESERVATION_RELEASE'
  | 'ORDER_CONFIRM'
  | 'ORDER_DISPATCH'
  | 'ORDER_CANCEL'
  | 'RETURN_RECEIVED'
  | 'RETURN_RESTOCK'
  | 'RETURN_DISCARD'
  | 'MANUAL_ADJUSTMENT';

export interface IInventoryMovement extends Document {
  variant: Types.ObjectId;
  sku: string;
  quantity: number; // positive or negative
  movementType: MovementType;
  orderReference?: string;
  reservationReference?: string;
  actorId?: Types.ObjectId;
  actorRole: string; // 'SYSTEM' | 'OWNER' | 'CUSTOMER'
  reason: string;
  onHandAfter: number;
  reservedAfter: number;
  committedAfter: number;
  unavailableAfter: number;
  createdAt: Date;
}

const InventoryMovementSchema = new Schema<IInventoryMovement>(
  {
    variant: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true, index: true },
    sku: { type: String, required: true, index: true },
    quantity: { type: Number, required: true },
    movementType: { type: String, required: true, index: true },
    orderReference: { type: String, index: true },
    reservationReference: { type: String, index: true },
    actorId: { type: Schema.Types.ObjectId, ref: 'User' },
    actorRole: { type: String, default: 'SYSTEM' },
    reason: { type: String, required: true },
    onHandAfter: { type: Number, required: true },
    reservedAfter: { type: Number, required: true },
    committedAfter: { type: Number, required: true },
    unavailableAfter: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const InventoryMovement = mongoose.model<IInventoryMovement>('InventoryMovement', InventoryMovementSchema);

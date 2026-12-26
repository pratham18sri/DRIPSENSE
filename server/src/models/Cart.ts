import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICartItem {
  variant: Types.ObjectId;
  product: Types.ObjectId;
  quantity: number;
  addedAt: Date;
}

export interface ICart extends Document {
  guestToken?: string;
  user?: Types.ObjectId;
  items: ICartItem[];
  couponCode?: string;
  lastActiveAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CartSchema = new Schema<ICart>(
  {
    guestToken: { type: String, unique: true, sparse: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true, index: true },
    items: [
      {
        variant: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1, max: 10 },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    couponCode: { type: String, uppercase: true, trim: true },
    lastActiveAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const Cart = mongoose.model<ICart>('Cart', CartSchema);

export interface IWishlist extends Document {
  user: Types.ObjectId;
  products: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const WishlistSchema = new Schema<IWishlist>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    products: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

export const Wishlist = mongoose.model<IWishlist>('Wishlist', WishlistSchema);

export interface IBackInStockRequest extends Document {
  variant: Types.ObjectId;
  product: Types.ObjectId;
  email: string;
  notified: boolean;
  notifiedAt?: Date;
  createdAt: Date;
}

const BackInStockRequestSchema = new Schema<IBackInStockRequest>(
  {
    variant: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true, index: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    notified: { type: Boolean, default: false, index: true },
    notifiedAt: { type: Date },
  },
  { timestamps: true }
);

BackInStockRequestSchema.index({ variant: 1, email: 1 }, { unique: true });

export const BackInStockRequest = mongoose.model<IBackInStockRequest>('BackInStockRequest', BackInStockRequestSchema);

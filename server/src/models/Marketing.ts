import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDiscount extends Document {
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  value: number; // e.g. 15 for 15%, or 50000 for ₹500
  minOrderValuePaise: number;
  maxDiscountPaise?: number; // Cap for percentage
  maxUsesTotal?: number;
  usedCount: number;
  maxUsesPerCustomer: number;
  startDate?: Date;
  endDate?: Date;
  applicableProductIds?: Types.ObjectId[];
  applicableCategories?: string[];
  stackable?: boolean;
  isDemoData?: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DiscountSchema = new Schema<IDiscount>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    description: { type: String },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    value: { type: Number, required: true, min: 1 },
    minOrderValuePaise: { type: Number, default: 0 },
    maxDiscountPaise: { type: Number },
    maxUsesTotal: { type: Number },
    usedCount: { type: Number, default: 0 },
    maxUsesPerCustomer: { type: Number, default: 1 },
    startDate: { type: Date },
    endDate: { type: Date },
    applicableProductIds: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    applicableCategories: [{ type: String, lowercase: true, trim: true }],
    stackable: { type: Boolean, default: false },
    isDemoData: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Discount = mongoose.model<IDiscount>('Discount', DiscountSchema);

export interface IDiscountRedemption extends Document {
  discountId: Types.ObjectId;
  code: string;
  orderReference: string;
  customerId?: Types.ObjectId;
  guestEmail?: string;
  amountSavedPaise: number;
  redeemedAt: Date;
}

const DiscountRedemptionSchema = new Schema<IDiscountRedemption>(
  {
    discountId: { type: Schema.Types.ObjectId, ref: 'Discount', required: true, index: true },
    code: { type: String, required: true, uppercase: true },
    orderReference: { type: String, required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    guestEmail: { type: String, lowercase: true, trim: true },
    amountSavedPaise: { type: Number, required: true },
    redeemedAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const DiscountRedemption = mongoose.model<IDiscountRedemption>('DiscountRedemption', DiscountRedemptionSchema);

export interface IHomepageSection extends Document {
  sectionKey: string;
  title: string;
  subtitle?: string;
  content?: string;
  ctaText?: string;
  ctaUrl?: string;
  mediaUrl?: string;
  videoUrl?: string;
  selectedProductIds: Types.ObjectId[];
  selectedCollectionSlug?: string;
  showSoldOut?: boolean;
  itemConfigs?: {
    productId: Types.ObjectId;
    imageUrl?: string;
    colorName?: string;
    order?: number;
  }[];
  isVisible: boolean;
  sortOrder: number;
}

const HomepageSectionSchema = new Schema<IHomepageSection>(
  {
    sectionKey: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subtitle: { type: String },
    content: { type: String },
    ctaText: { type: String },
    ctaUrl: { type: String },
    mediaUrl: { type: String },
    videoUrl: { type: String },
    selectedProductIds: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    selectedCollectionSlug: { type: String },
    showSoldOut: { type: Boolean, default: false },
    itemConfigs: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Product' },
        imageUrl: { type: String },
        colorName: { type: String },
        order: { type: Number, default: 0 },
      },
    ],
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export const HomepageSection = mongoose.model<IHomepageSection>('HomepageSection', HomepageSectionSchema);

export interface IReelItem extends Document {
  caption: string;
  videoUrl?: string;
  embedUrl?: string;
  posterUrl?: string;
  instagramUrl: string;
  sortOrder: number;
  isEnabled: boolean;
  isDemoData?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReelItemSchema = new Schema<IReelItem>(
  {
    caption: { type: String, required: true, trim: true },
    videoUrl: { type: String, trim: true },
    embedUrl: { type: String, trim: true },
    posterUrl: { type: String, trim: true },
    instagramUrl: { type: String, required: true, trim: true },
    sortOrder: { type: Number, default: 0, index: true },
    isEnabled: { type: Boolean, default: true, index: true },
    isDemoData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const ReelItem = mongoose.model<IReelItem>('ReelItem', ReelItemSchema);

export interface INewsletterSubscriber extends Document {
  email: string;
  source?: string;
  isActive: boolean;
  subscribedAt: Date;
  unsubscribedAt?: Date;
}

const NewsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    source: { type: String, default: 'homepage_footer' },
    isActive: { type: Boolean, default: true, index: true },
    subscribedAt: { type: Date, default: Date.now },
    unsubscribedAt: { type: Date },
  },
  { timestamps: true }
);

export const NewsletterSubscriber = mongoose.model<INewsletterSubscriber>('NewsletterSubscriber', NewsletterSubscriberSchema);

export interface ISupportInquiry extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  resolvedAt?: Date;
  resolvedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SupportInquirySchema = new Schema<ISupportInquiry>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open', index: true },
    resolvedAt: { type: Date },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const SupportInquiry = mongoose.model<ISupportInquiry>('SupportInquiry', SupportInquirySchema);

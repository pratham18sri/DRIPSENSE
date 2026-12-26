import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IMediaAsset extends Document {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  url: string;
  altText?: string;
  sourceAsset?: string;
  derivedFrom?: string;
  articleSlug?: string;
  inUseCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    filename: { type: String, required: true, unique: true, index: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    url: { type: String, required: true },
    altText: { type: String, trim: true },
    sourceAsset: { type: String, trim: true },
    derivedFrom: { type: String, trim: true },
    articleSlug: { type: String, trim: true },
    inUseCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const MediaAsset = mongoose.model<IMediaAsset>('MediaAsset', MediaAssetSchema);

export interface ICategory extends Document {
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, trim: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Category = mongoose.model<ICategory>('Category', CategorySchema);

export interface ICollection extends Document {
  title: string;
  slug: string;
  description: string;
  coverImage: string;
  isPublished: boolean;
  sortOrder: number;
}

const CollectionSchema = new Schema<ICollection>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '' },
    coverImage: { type: String, required: true },
    isPublished: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Collection = mongoose.model<ICollection>('Collection', CollectionSchema);

export interface IProductVariant extends Document {
  product: Types.ObjectId;
  sku: string;
  size: string;
  colorName: string;
  colorHex: string;
  pricePaise?: number;
  compareAtPricePaise?: number;
  costPricePaise?: number;
  barcode?: string;
  weightGrams?: number;
  images: string[];
  cutoutImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    size: { type: String, required: true, trim: true },
    colorName: { type: String, required: true, trim: true },
    colorHex: { type: String, required: true, trim: true },
    pricePaise: { type: Number },
    compareAtPricePaise: { type: Number },
    costPricePaise: { type: Number },
    barcode: { type: String, trim: true },
    weightGrams: { type: Number, default: 350 },
    images: [{ type: String }],
    cutoutImage: { type: String },
  },
  { timestamps: true }
);

// Enforce unique product + size + color combination
ProductVariantSchema.index({ product: 1, size: 1, colorName: 1 }, { unique: true });

export const ProductVariant = mongoose.model<IProductVariant>('ProductVariant', ProductVariantSchema);

export interface IProduct extends Document {
  title: string;
  slug: string;
  description: string;
  category: string;
  fit: string;
  fabricDetails: string;
  careInstructions: string;
  modelMeasurements?: string;
  status: 'draft' | 'active' | 'archived';
  basePricePaise: number;
  compareAtPricePaise?: number;
  costPricePaise?: number;
  images: string[];
  coverImage: string;
  cutoutImage?: string;
  tags: string[];
  collections: string[];
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  isDemoData?: boolean;
  wardrobeEligible?: boolean;
  wardrobeExclusionReason?: string;
  hasBuiltInHanger?: boolean;
  missingCommercialFields?: string[];
  focalPoint?: { x: number; y: number; zoom?: number };
  sortOrder: number;
  sizeChartId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    fit: { type: String, default: 'regular' },
    fabricDetails: { type: String, default: '' },
    careInstructions: { type: String, default: '' },
    modelMeasurements: { type: String },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft', index: true },
    basePricePaise: { type: Number, required: true },
    compareAtPricePaise: { type: Number },
    costPricePaise: { type: Number },
    images: [{ type: String }],
    coverImage: { type: String, required: true },
    cutoutImage: { type: String },
    tags: [{ type: String, lowercase: true, trim: true, index: true }],
    collections: [{ type: String, trim: true, index: true }],
    isFeatured: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isBestseller: { type: Boolean, default: false, index: true },
    isDemoData: { type: Boolean, default: false, index: true },
    wardrobeEligible: { type: Boolean, default: false, index: true },
    wardrobeExclusionReason: { type: String },
    hasBuiltInHanger: { type: Boolean, default: false },
    missingCommercialFields: [{ type: String }],
    focalPoint: {
      x: { type: Number, default: 50 },
      y: { type: Number, default: 50 },
      zoom: { type: Number, default: 1 },
    },
    sortOrder: { type: Number, default: 0 },
    sizeChartId: { type: Schema.Types.ObjectId, ref: 'SizeChart' },
  },
  { timestamps: true }
);

// Indexes for storefront discovery
ProductSchema.index({ status: 1, createdAt: -1 });
ProductSchema.index({ status: 1, basePricePaise: 1 });
ProductSchema.index({ status: 1, category: 1 });
ProductSchema.index({ title: 'text', description: 'text', tags: 'text' });

export const Product = mongoose.model<IProduct>('Product', ProductSchema);

export interface ISizeChart extends Document {
  title: string;
  category: string;
  description?: string;
  fitNotes?: string;
  measurements: {
    size: string;
    unit?: 'cm' | 'in';
    chest?: number;
    length?: number;
    shoulder?: number;
    sleeve?: number;
    waist?: number;
    hips?: number;
    inseam?: number;
    chestCm?: number;
    lengthCm?: number;
    shoulderCm?: number;
    sleeveCm?: number;
    waistCm?: number;
    hipCm?: number;
  }[];
  notes?: string;
}

const SizeChartSchema = new Schema<ISizeChart>(
  {
    title: { type: String, required: true },
    category: { type: String, required: true, index: true },
    description: { type: String },
    fitNotes: { type: String },
    measurements: [
      {
        size: { type: String, required: true },
        unit: { type: String, enum: ['cm', 'in'], default: 'cm' },
        chest: { type: Number },
        length: { type: Number },
        shoulder: { type: Number },
        sleeve: { type: Number },
        waist: { type: Number },
        hips: { type: Number },
        inseam: { type: Number },
        chestCm: { type: Number },
        lengthCm: { type: Number },
        shoulderCm: { type: Number },
        sleeveCm: { type: Number },
        waistCm: { type: Number },
        hipCm: { type: Number },
      },
    ],
    notes: { type: String },
  },
  { timestamps: true }
);

export const SizeChart = mongoose.model<ISizeChart>('SizeChart', SizeChartSchema);

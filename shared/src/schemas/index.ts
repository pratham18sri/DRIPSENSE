import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().email('Valid email address is required').toLowerCase().trim(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  confirmPassword: z.string().min(8),
  agreeTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the Terms of Service' }),
  }),
  marketingConsent: z.boolean().optional().default(false),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const LoginSchema = z.object({
  email: z.string().email('Valid email address is required').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const PasswordResetRequestSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
});

export const PasswordResetSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  confirmPassword: z.string().min(8),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const VerifyEmailSchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});

export const MFAEnrollVerifySchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Must be a 6-digit numeric code'),
});

export const MFALoginVerifySchema = z.object({
  tempToken: z.string().min(1),
  code: z.string().regex(/^\d{6}$/, 'Must be a 6-digit numeric code'),
});

export const AddressSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone: z.string().min(7).max(25),
  addressLine1: z.string().min(3).max(200),
  addressLine2: z.string().max(200).optional(),
  landmark: z.string().max(200).optional(),
  instructions: z.string().max(500).optional(),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  postalCode: z.string().min(3).max(20),
  country: z.string().min(2).max(100).default('India'),
  label: z.enum(['home', 'work', 'other']).default('home'),
  isDefault: z.boolean().optional().default(false),
  coordinates: z
    .object({
      lat: z.number(),
      lng: z.number(),
      accuracy: z.number().optional(),
    })
    .optional(),
});

export const ClothingCategoryEnum = z.enum([
  't-shirts',
  'shirts',
  'hoodies',
  'sweatshirts',
  'jackets',
  'jeans',
  'pants',
  'trousers',
  'outerwear',
  'co-ords',
]);

export const ClothingFitEnum = z.enum([
  'oversized',
  'relaxed',
  'regular',
  'slim',
  'boxy',
]);

export const ClothingSizeEnum = z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL']);

export const ProductVariantInputSchema = z.object({
  _id: z.string().optional(),
  sku: z.string().min(3).max(50),
  size: ClothingSizeEnum,
  colorName: z.string().min(1).max(50),
  colorHex: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Must be a valid hex color code'),
  pricePaise: z.number().int().positive().optional(),
  compareAtPricePaise: z.number().int().positive().optional(),
  costPricePaise: z.number().int().nonnegative().optional(),
  barcode: z.string().max(50).optional(),
  weightGrams: z.number().nonnegative().optional(),
  images: z.array(z.string()).default([]),
  cutoutImage: z.string().optional(),
  initialStock: z.number().int().nonnegative().default(10),
});

export const ProductCreateSchema = z.object({
  title: z.string().min(2).max(150),
  slug: z.string().min(2).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric and hyphens'),
  description: z.string().min(5),
  category: ClothingCategoryEnum,
  fit: ClothingFitEnum.default('regular'),
  fabricDetails: z.string().default(''),
  careInstructions: z.string().default(''),
  modelMeasurements: z.string().optional(),
  status: z.enum(['draft', 'active', 'archived']).default('draft'),
  basePricePaise: z.number().int().positive('Price must be greater than 0'),
  compareAtPricePaise: z.number().int().positive().optional(),
  costPricePaise: z.number().int().nonnegative().optional(),
  images: z.array(z.string()).min(1, 'At least one image is required'),
  coverImage: z.string().min(1, 'Cover image is required'),
  cutoutImage: z.string().optional(),
  variants: z.array(ProductVariantInputSchema).min(1, 'At least one variant is required'),
  tags: z.array(z.string()).default([]),
  collections: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export const ProductUpdateSchema = ProductCreateSchema.partial();

export const CartAddSchema = z.object({
  variantId: z.string().min(1, 'Variant ID is required'),
  quantity: z.number().int().min(1).max(10).default(1),
});

export const CartUpdateSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(0).max(10),
});

export const CouponApplySchema = z.object({
  code: z.string().min(1).max(30).toUpperCase().trim(),
});

export const CheckoutInitiateSchema = z.object({
  customerName: z.string().min(2).max(100),
  customerEmail: z.string().email().toLowerCase().trim(),
  customerPhone: z.string().min(7).max(20),
  shippingAddress: AddressSchema,
  billingAddress: AddressSchema.optional(),
  deliveryOption: z.enum(['standard', 'express']).default('standard'),
  couponCode: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const PaymentSimulateSchema = z.object({
  orderReference: z.string().min(1),
  outcome: z.enum(['success', 'failure', 'cancel', 'duplicate']),
});

export const ReturnRequestCreateSchema = z.object({
  orderReference: z.string().min(1),
  customerEmail: z.string().email().optional(),
  type: z.enum(['refund', 'exchange']).default('refund'),
  exchangeVariantId: z.string().optional(),
  reasonCategory: z.enum(['size_fit', 'damaged', 'defective', 'not_as_pictured', 'other']),
  customerNotes: z.string().max(1000).optional(),
  items: z.array(
    z.object({
      variantId: z.string().min(1),
      quantity: z.number().int().positive(),
      reason: z.string().min(2).max(200),
      photos: z.array(z.string()).optional(),
    })
  ).min(1, 'At least one item must be returned'),
});

export const ReturnReviewSchema = z.object({
  status: z.enum(['approved', 'rejected', 'received', 'inspected', 'refunded', 'exchanged', 'closed']),
  inspectionNotes: z.string().optional(),
  restock: z.boolean().default(true),
  refundAmountPaise: z.number().int().nonnegative().optional(),
});

export const StockAdjustmentSchema = z.object({
  variantId: z.string().min(1),
  adjustment: z.number().int(),
  reason: z.string().min(3).max(200),
});

export const ShipmentCreateSchema = z.object({
  courierName: z.string().min(2).max(100),
  trackingNumber: z.string().min(3).max(100),
  notifyCustomer: z.boolean().default(true),
});

export const SupportInquirySchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().toLowerCase().trim(),
  subject: z.string().min(3).max(150),
  message: z.string().min(10).max(3000),
});

export const NewsletterSubscribeSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
});

export const CategoryCreateSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(500).optional(),
  sortOrder: z.number().int().default(0),
});

export const CategoryUpdateSchema = CategoryCreateSchema.partial();

export const CollectionCreateSchema = z.object({
  title: z.string().min(2).max(150),
  slug: z.string().min(2).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(1000).default(''),
  coverImage: z.string().min(1),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const CollectionUpdateSchema = CollectionCreateSchema.partial();

export const SizeChartCreateSchema = z.object({
  title: z.string().min(2).max(150),
  category: z.string().min(2).max(100),
  measurements: z.array(
    z.object({
      size: z.string().min(1),
      chestCm: z.number().positive(),
      lengthCm: z.number().positive(),
      shoulderCm: z.number().positive().optional(),
      sleeveCm: z.number().positive().optional(),
      waistCm: z.number().positive().optional(),
      hipCm: z.number().positive().optional(),
    })
  ).min(1),
  notes: z.string().max(500).optional(),
});

export const CustomerRequestCreateSchema = z.object({
  orderReference: z.string().optional(),
  customerName: z.string().min(2).max(100),
  customerEmail: z.string().email().toLowerCase().trim(),
  customerPhone: z.string().optional(),
  requestType: z.enum([
    'order_query',
    'address_change',
    'cancellation',
    'size_exchange',
    'return_refund',
    'product_availability',
  ]),
  description: z.string().min(5).max(3000),
  attachments: z.array(z.string()).optional(),
  proposedAddress: AddressSchema.optional(),
});

export const CustomerRequestUpdateSchema = z.object({
  status: z.enum(['open', 'in_progress', 'awaiting_customer', 'resolved', 'closed']).optional(),
  internalNotes: z.string().max(2000).optional(),
  customerResponse: z.string().max(2000).optional(),
});

export const OrderDeliveryEstimateSchema = z.object({
  estimatedDeliveryDate: z.string().datetime().optional(),
  estimatedDeliveryRange: z.string().max(100).optional(),
  internalNotes: z.string().max(1000).optional(),
});

export const ReverseGeocodeSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const WhatsAppDraftSchema = z.object({
  deliveryEstimate: z.string().min(1, 'Delivery estimate is required before generating delivery WhatsApp message').optional(),
  customMessage: z.string().max(2000).optional(),
});

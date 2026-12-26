"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewsletterSubscribeSchema = exports.SupportInquirySchema = exports.ShipmentCreateSchema = exports.StockAdjustmentSchema = exports.ReturnReviewSchema = exports.ReturnRequestCreateSchema = exports.PaymentSimulateSchema = exports.CheckoutInitiateSchema = exports.CouponApplySchema = exports.CartUpdateSchema = exports.CartAddSchema = exports.ProductUpdateSchema = exports.ProductCreateSchema = exports.ProductVariantInputSchema = exports.ClothingSizeEnum = exports.ClothingFitEnum = exports.ClothingCategoryEnum = exports.AddressSchema = exports.MFALoginVerifySchema = exports.MFAEnrollVerifySchema = exports.VerifyEmailSchema = exports.PasswordResetSchema = exports.PasswordResetRequestSchema = exports.LoginSchema = exports.RegisterSchema = void 0;
const zod_1 = require("zod");
exports.RegisterSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters').max(80),
    email: zod_1.z.string().email('Valid email address is required').toLowerCase().trim(),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters').max(100),
    confirmPassword: zod_1.z.string().min(8),
    agreeTerms: zod_1.z.literal(true, {
        errorMap: () => ({ message: 'You must agree to the Terms of Service' }),
    }),
    marketingConsent: zod_1.z.boolean().optional().default(false),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
exports.LoginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Valid email address is required').toLowerCase().trim(),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.PasswordResetRequestSchema = zod_1.z.object({
    email: zod_1.z.string().email().toLowerCase().trim(),
});
exports.PasswordResetSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Token is required'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters').max(100),
    confirmPassword: zod_1.z.string().min(8),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
exports.VerifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Verification token is required'),
});
exports.MFAEnrollVerifySchema = zod_1.z.object({
    code: zod_1.z.string().regex(/^\d{6}$/, 'Must be a 6-digit numeric code'),
});
exports.MFALoginVerifySchema = zod_1.z.object({
    tempToken: zod_1.z.string().min(1),
    code: zod_1.z.string().regex(/^\d{6}$/, 'Must be a 6-digit numeric code'),
});
exports.AddressSchema = zod_1.z.object({
    fullName: zod_1.z.string().min(2).max(100),
    phone: zod_1.z.string().min(7).max(20),
    addressLine1: zod_1.z.string().min(3).max(200),
    addressLine2: zod_1.z.string().max(200).optional(),
    city: zod_1.z.string().min(2).max(100),
    state: zod_1.z.string().min(2).max(100),
    postalCode: zod_1.z.string().min(3).max(20),
    country: zod_1.z.string().min(2).max(100).default('India'),
    isDefault: zod_1.z.boolean().optional().default(false),
});
exports.ClothingCategoryEnum = zod_1.z.enum([
    't-shirts',
    'shirts',
    'hoodies',
    'sweatshirts',
    'trousers',
    'outerwear',
]);
exports.ClothingFitEnum = zod_1.z.enum([
    'oversized',
    'relaxed',
    'regular',
    'slim',
    'boxy',
]);
exports.ClothingSizeEnum = zod_1.z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL']);
exports.ProductVariantInputSchema = zod_1.z.object({
    _id: zod_1.z.string().optional(),
    sku: zod_1.z.string().min(3).max(50),
    size: exports.ClothingSizeEnum,
    colorName: zod_1.z.string().min(1).max(50),
    colorHex: zod_1.z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Must be a valid hex color code'),
    pricePaise: zod_1.z.number().int().positive().optional(),
    compareAtPricePaise: zod_1.z.number().int().positive().optional(),
    costPricePaise: zod_1.z.number().int().nonnegative().optional(),
    barcode: zod_1.z.string().max(50).optional(),
    weightGrams: zod_1.z.number().nonnegative().optional(),
    images: zod_1.z.array(zod_1.z.string()).default([]),
    cutoutImage: zod_1.z.string().optional(),
    initialStock: zod_1.z.number().int().nonnegative().default(10),
});
exports.ProductCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(2).max(150),
    slug: zod_1.z.string().min(2).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric and hyphens'),
    description: zod_1.z.string().min(5),
    category: exports.ClothingCategoryEnum,
    fit: exports.ClothingFitEnum.default('regular'),
    fabricDetails: zod_1.z.string().default('100% Heavyweight Cotton'),
    careInstructions: zod_1.z.string().default('Machine wash cold, lay flat to dry'),
    modelMeasurements: zod_1.z.string().optional(),
    status: zod_1.z.enum(['draft', 'active', 'archived']).default('draft'),
    basePricePaise: zod_1.z.number().int().positive('Price must be greater than 0'),
    compareAtPricePaise: zod_1.z.number().int().positive().optional(),
    costPricePaise: zod_1.z.number().int().nonnegative().optional(),
    images: zod_1.z.array(zod_1.z.string()).min(1, 'At least one image is required'),
    coverImage: zod_1.z.string().min(1, 'Cover image is required'),
    cutoutImage: zod_1.z.string().optional(),
    variants: zod_1.z.array(exports.ProductVariantInputSchema).min(1, 'At least one variant is required'),
    tags: zod_1.z.array(zod_1.z.string()).default([]),
    collections: zod_1.z.array(zod_1.z.string()).default([]),
    isFeatured: zod_1.z.boolean().default(false),
    isNewArrival: zod_1.z.boolean().default(false),
    isBestseller: zod_1.z.boolean().default(false),
    sortOrder: zod_1.z.number().int().default(0),
});
exports.ProductUpdateSchema = exports.ProductCreateSchema.partial();
exports.CartAddSchema = zod_1.z.object({
    variantId: zod_1.z.string().min(1, 'Variant ID is required'),
    quantity: zod_1.z.number().int().min(1).max(10).default(1),
});
exports.CartUpdateSchema = zod_1.z.object({
    variantId: zod_1.z.string().min(1),
    quantity: zod_1.z.number().int().min(0).max(10),
});
exports.CouponApplySchema = zod_1.z.object({
    code: zod_1.z.string().min(1).max(30).toUpperCase().trim(),
});
exports.CheckoutInitiateSchema = zod_1.z.object({
    customerName: zod_1.z.string().min(2).max(100),
    customerEmail: zod_1.z.string().email().toLowerCase().trim(),
    customerPhone: zod_1.z.string().min(7).max(20),
    shippingAddress: exports.AddressSchema,
    billingAddress: exports.AddressSchema.optional(),
    deliveryOption: zod_1.z.enum(['standard', 'express']).default('standard'),
    couponCode: zod_1.z.string().optional(),
    notes: zod_1.z.string().max(500).optional(),
});
exports.PaymentSimulateSchema = zod_1.z.object({
    orderReference: zod_1.z.string().min(1),
    outcome: zod_1.z.enum(['success', 'failure', 'cancel', 'duplicate']),
});
exports.ReturnRequestCreateSchema = zod_1.z.object({
    orderReference: zod_1.z.string().min(1),
    type: zod_1.z.enum(['refund', 'exchange']).default('refund'),
    exchangeVariantId: zod_1.z.string().optional(),
    reasonCategory: zod_1.z.enum(['size_fit', 'damaged', 'defective', 'not_as_pictured', 'other']),
    customerNotes: zod_1.z.string().max(1000).optional(),
    items: zod_1.z.array(zod_1.z.object({
        variantId: zod_1.z.string().min(1),
        quantity: zod_1.z.number().int().positive(),
        reason: zod_1.z.string().min(2).max(200),
        photos: zod_1.z.array(zod_1.z.string()).optional(),
    })).min(1, 'At least one item must be returned'),
});
exports.ReturnReviewSchema = zod_1.z.object({
    status: zod_1.z.enum(['approved', 'rejected', 'received', 'inspected', 'refunded', 'exchanged', 'closed']),
    inspectionNotes: zod_1.z.string().optional(),
    restock: zod_1.z.boolean().default(true),
    refundAmountPaise: zod_1.z.number().int().nonnegative().optional(),
});
exports.StockAdjustmentSchema = zod_1.z.object({
    variantId: zod_1.z.string().min(1),
    adjustment: zod_1.z.number().int(),
    reason: zod_1.z.string().min(3).max(200),
});
exports.ShipmentCreateSchema = zod_1.z.object({
    courierName: zod_1.z.string().min(2).max(100),
    trackingNumber: zod_1.z.string().min(3).max(100),
    notifyCustomer: zod_1.z.boolean().default(true),
});
exports.SupportInquirySchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100),
    email: zod_1.z.string().email().toLowerCase().trim(),
    subject: zod_1.z.string().min(3).max(150),
    message: zod_1.z.string().min(10).max(3000),
});
exports.NewsletterSubscribeSchema = zod_1.z.object({
    email: zod_1.z.string().email().toLowerCase().trim(),
});

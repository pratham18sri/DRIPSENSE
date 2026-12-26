export type UserRole = 'CUSTOMER' | 'OWNER';

export interface UserDTO {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  mfaEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressDTO {
  _id?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface MediaAssetDTO {
  _id: string;
  filename: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  altText?: string;
  createdAt: string;
}

export type ProductStatus = 'draft' | 'active' | 'archived';
export type ClothingCategory = 't-shirts' | 'shirts' | 'hoodies' | 'sweatshirts' | 'trousers' | 'outerwear';
export type ClothingFit = 'oversized' | 'relaxed' | 'regular' | 'slim' | 'boxy';
export type ClothingSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductVariantDTO {
  _id: string;
  sku: string;
  size: ClothingSize;
  colorName: string;
  colorHex: string;
  pricePaise?: number; // Override if different
  compareAtPricePaise?: number;
  costPricePaise?: number;
  barcode?: string;
  weightGrams?: number;
  images: string[]; // URLs or media IDs
  cutoutImage?: string; // Transparent PNG cutout for rail/floating view
  inventory?: {
    onHand: number;
    reserved: number;
    committed: number;
    unavailable: number;
    available: number;
  };
}

export interface ProductDTO {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: ClothingCategory;
  fit: ClothingFit;
  fabricDetails: string;
  careInstructions: string;
  modelMeasurements?: string;
  status: ProductStatus;
  basePricePaise: number;
  compareAtPricePaise?: number;
  costPricePaise?: number;
  images: string[];
  coverImage: string;
  cutoutImage?: string; // 2D transparent garment cutout
  variants: ProductVariantDTO[];
  tags: string[];
  collections: string[]; // collection IDs or slugs
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  sortOrder: number;
  sizeChartId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionDTO {
  _id: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string;
  isPublished: boolean;
  sortOrder: number;
  productCount?: number;
}

export interface CartItemDTO {
  variantId: string;
  productId: string;
  quantity: number;
  title: string;
  slug: string;
  size: ClothingSize;
  colorName: string;
  colorHex: string;
  unitPricePaise: number;
  image: string;
  cutoutImage?: string;
  availableStock: number;
}

export interface CartDTO {
  _id: string;
  items: CartItemDTO[];
  couponCode?: string;
  discountPaise: number;
  subtotalPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  itemCount: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'captured' | 'failed' | 'refunded' | 'partially_refunded';
export type FulfilmentStatus = 'unfulfilled' | 'partially_shipped' | 'shipped' | 'delivered';
export type PaymentMethod = 'simulator' | 'razorpay' | 'cod';

export interface OrderItemSnapshotDTO {
  productId: string;
  variantId: string;
  sku: string;
  title: string;
  slug: string;
  size: ClothingSize;
  colorName: string;
  colorHex: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  image: string;
}

export interface OrderDTO {
  _id: string;
  orderReference: string;
  customerId?: string;
  isGuest: boolean;
  guestEmail?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: AddressDTO;
  billingAddress?: AddressDTO;
  items: OrderItemSnapshotDTO[];
  subtotalPaise: number;
  discountPaise: number;
  discountCode?: string;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  currency: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  fulfilmentStatus: FulfilmentStatus;
  paymentMethod: PaymentMethod;
  notes?: string;
  trackingNumber?: string;
  courierName?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type ReturnStatus = 'requested' | 'approved' | 'rejected' | 'received' | 'inspected' | 'refunded' | 'exchanged' | 'closed';

export interface ReturnRequestDTO {
  _id: string;
  orderId: string;
  orderReference: string;
  customerId?: string;
  customerEmail: string;
  items: {
    variantId: string;
    sku: string;
    title: string;
    size: ClothingSize;
    colorName: string;
    quantity: number;
    reason: string;
    photos?: string[];
  }[];
  reasonCategory: 'size_fit' | 'damaged' | 'defective' | 'not_as_pictured' | 'other';
  customerNotes?: string;
  status: ReturnStatus;
  type: 'refund' | 'exchange';
  exchangeVariantId?: string; // For same-price exchange
  replacementOrderId?: string;
  refundAmountPaise?: number;
  refundId?: string;
  inspectionNotes?: string;
  restocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettingsDTO {
  _id: string;
  brandName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  currency: string;
  displayTimezone: string;
  accentColor: string;
  logoUrl?: string;
  faviconUrl?: string;
  announcementBar: {
    enabled: boolean;
    text: string;
    linkUrl?: string;
    bgColor?: string;
    textColor?: string;
  };
  shippingRules: {
    standardRatePaise: number;
    freeShippingThresholdPaise: number;
    expressRatePaise: number;
    codAvailable: boolean;
    codFeePaise: number;
  };
  returnsPolicy: {
    returnWindowDays: number;
    allowExchanges: boolean;
    requireReceiptPhoto: boolean;
  };
  socialLinks: {
    instagram?: string;
    twitter?: string;
    pinterest?: string;
    spotify?: string;
  };
  integrations: {
    razorpayConfigured: boolean;
    emailConfigured: boolean;
    simulatorEnabled: boolean;
  };
}

export interface HomepageSectionDTO {
  _id: string;
  sectionKey: 'hero' | 'clothing_rail' | 'new_arrivals' | 'collection_curation' | 'floating_showcase' | 'featured_grid' | 'shop_the_look' | 'brand_story' | 'newsletter';
  title: string;
  subtitle?: string;
  content?: string;
  ctaText?: string;
  ctaUrl?: string;
  mediaUrl?: string;
  videoUrl?: string;
  selectedProductIds?: string[];
  selectedCollectionSlug?: string;
  isVisible: boolean;
  sortOrder: number;
}

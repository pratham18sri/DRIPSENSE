import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStoreSettings extends Document {
  brandName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  currency: string;
  displayTimezone: string;
  accentColor: string;
  logoUrl?: string;
  faviconUrl?: string;
  owners?: {
    name: string;
    phone: string;
    roleLabel?: string;
  }[];
  operatingLocations?: string[];
  locationSummary?: string;
  whatsappTemplates?: {
    orderConfirmation?: string;
    dispatch?: string;
    tracking?: string;
    estimatedDelivery?: string;
    deliveryFollowUp?: string;
  };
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
  taxRules: {
    taxRatePercent: number; // e.g. 12% GST
    includedInPrice: boolean;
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
  backgroundTexture?: {
    enabled: boolean;
    textureUrl: string;
    overlayOpacity: number;
  };
  sloganStrip?: {
    enabled: boolean;
    speedPxPerSec: number;
    items: {
      text: string;
      linkUrl?: string;
    }[];
  };
  campaignVideo?: {
    enabled: boolean;
    videoUrl: string;
    posterUrl: string;
    heading: string;
    supportingText: string;
    focalPoint: string;
    autoplayMuted: boolean;
    loop: boolean;
    hasAudio?: boolean;
  };
  campaignHero?: {
    displayMode: 'campaign_background';
    imageUrl: string;
    focalPoint: string;
    eyebrow: string;
    headingPrefix: string;
    headingHighlight: string;
    supportingText: string;
  };
  brandStory?: {
    title: string;
    label: string;
    introStatement: string;
    storyContent: string;
    galleryImages: { url: string; caption?: string }[];
    draftIntro: string;
    draftStory: string;
    draftGalleryImages: { url: string; caption?: string }[];
    isPublished: boolean;
    publishedAt?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const StoreSettingsSchema = new Schema<IStoreSettings>(
  {
    brandName: { type: String, default: 'Drip sense' },
    tagline: { type: String, default: 'Streetwear & Drip Culture' },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '+91 70177 89326' },
    currency: { type: String, default: 'INR' },
    displayTimezone: { type: String, default: 'Asia/Kolkata' },
    accentColor: { type: String, default: '#FF1717' },
    logoUrl: { type: String, default: '/logo/drip-sense-logo.png' },
    faviconUrl: { type: String, default: '/favicon.png' },
    owners: {
      type: [
        {
          name: { type: String, required: true },
          phone: { type: String, required: true },
          roleLabel: { type: String },
        },
      ],
      default: [
        { name: 'Pratham', phone: '+91 70177 89326', roleLabel: 'Co-Founder' },
        { name: 'Priyanshu', phone: '+91 94859 04720', roleLabel: 'Co-Founder' },
        { name: 'Sachin', phone: '+91 98709 04536', roleLabel: 'Co-Founder' },
      ],
    },
    operatingLocations: {
      type: [String],
      default: ['Hisar, Haryana', 'Agra, Uttar Pradesh'],
    },
    locationSummary: {
      type: String,
      default: 'Operating from Hisar, Haryana & Agra, Uttar Pradesh.',
    },
    whatsappTemplates: {
      orderConfirmation: {
        type: String,
        default: 'Hi {{customerName}}, thank you for ordering from Drip sense! Order {{orderReference}} is confirmed.',
      },
      dispatch: {
        type: String,
        default: 'Hi {{customerName}}, your Drip sense order {{orderReference}} has been dispatched via {{courierName}}.',
      },
      tracking: {
        type: String,
        default: 'Hi {{customerName}}, track your Drip sense order {{orderReference}} ({{courierName}} - {{trackingNumber}}).',
      },
      estimatedDelivery: {
        type: String,
        default: 'Hi {{customerName}}, expected delivery for your Drip sense order {{orderReference}} is {{deliveryEstimate}}.',
      },
      deliveryFollowUp: {
        type: String,
        default: 'Hi {{customerName}}, your Drip sense order {{orderReference}} has been delivered. Reach out if you need anything!',
      },
    },
    announcementBar: {
      enabled: { type: Boolean, default: false },
      text: { type: String, default: 'New Drip sense articles available in Shop All.' },
      linkUrl: { type: String, default: '/shop' },
      bgColor: { type: String, default: '#101010' },
      textColor: { type: String, default: '#F0EFDA' },
    },
    shippingRules: {
      standardRatePaise: { type: Number, default: 15000 }, // ₹150
      freeShippingThresholdPaise: { type: Number, default: 200000 }, // ₹2,000
      expressRatePaise: { type: Number, default: 35000 }, // ₹350
      codAvailable: { type: Boolean, default: true },
      codFeePaise: { type: Number, default: 5000 }, // ₹50
    },
    taxRules: {
      taxRatePercent: { type: Number, default: 12 },
      includedInPrice: { type: Boolean, default: true },
    },
    returnsPolicy: {
      returnWindowDays: { type: Number, default: 14 },
      allowExchanges: { type: Boolean, default: true },
      requireReceiptPhoto: { type: Boolean, default: false },
    },
    socialLinks: {
      instagram: { type: String, default: '' },
      twitter: { type: String, default: '' },
      pinterest: { type: String, default: '' },
      spotify: { type: String, default: '' },
    },
    integrations: {
      razorpayConfigured: { type: Boolean, default: false },
      emailConfigured: { type: Boolean, default: false },
      simulatorEnabled: { type: Boolean, default: true },
    },
    backgroundTexture: {
      enabled: { type: Boolean, default: true },
      textureUrl: { type: String, default: '/textures/charcoal-texture.webp' },
      overlayOpacity: { type: Number, default: 0.42 },
    },
    sloganStrip: {
      enabled: { type: Boolean, default: true },
      speedPxPerSec: { type: Number, default: 44 },
      items: {
        type: [
          {
            text: { type: String, required: true },
            linkUrl: { type: String },
          },
        ],
        default: [
          { text: 'DRIP SENSE', linkUrl: '/' },
          { text: 'WEAR YOUR OWN SIGNAL', linkUrl: '/drops' },
          { text: 'EXPLORE THE WARDROBE', linkUrl: '#wardrobe' },
          { text: 'YOUR NEXT ROTATION', linkUrl: '/new' },
          { text: 'MAKE IT YOURS', linkUrl: '/shop' },
        ],
      },
    },
    campaignVideo: {
      enabled: { type: Boolean, default: true },
      videoUrl: { type: String, default: '/uploads/brand/drip-sense-campaign-film.mp4' },
      posterUrl: { type: String, default: '/uploads/brand/drip-sense-campaign-poster.webp' },
      heading: { type: String, default: 'DRIP IN MOTION' },
      supportingText: { type: String, default: 'See the collection in movement.' },
      focalPoint: { type: String, default: '50% 25%' },
      autoplayMuted: { type: Boolean, default: true },
      loop: { type: Boolean, default: true },
      hasAudio: { type: Boolean, default: true },
    },
    campaignHero: {
      displayMode: { type: String, default: 'campaign_background' },
      imageUrl: { type: String, default: '/uploads/brand/drip-sense-hero-campaign-1344.webp' },
      focalPoint: { type: String, default: '50% 20%' },
      eyebrow: { type: String, default: 'DRESS THE UNCONVENTIONAL' },
      headingPrefix: { type: String, default: 'WEAR THE STREETWEAR' },
      headingHighlight: { type: String, default: '"DRIP SENSE"' },
      supportingText: {
        type: String,
        default: 'Graphic tees, panelled jerseys, zip hoodies, and wide-leg lowers crafted under the Drip sense identity.',
      },
    },
    brandStory: {
      title: { type: String, default: 'OUR STORY' },
      label: { type: String, default: 'DRIP SENSE' },
      introStatement: { type: String, default: '' },
      storyContent: { type: String, default: '' },
      galleryImages: {
        type: [{ url: { type: String, required: true }, caption: { type: String } }],
        default: [],
      },
      draftIntro: { type: String, default: '' },
      draftStory: { type: String, default: '' },
      draftGalleryImages: {
        type: [{ url: { type: String, required: true }, caption: { type: String } }],
        default: [],
      },
      isPublished: { type: Boolean, default: false },
      publishedAt: { type: Date },
    },
  },
  { timestamps: true }
);

export const StoreSettings = mongoose.model<IStoreSettings>('StoreSettings', StoreSettingsSchema);

export interface IAuditLog extends Document {
  action: string;
  actorId?: Types.ObjectId;
  actorEmail?: string;
  actorRole: string; // 'OWNER' | 'SYSTEM'
  ipAddress?: string;
  userAgent?: string;
  resourceType: string;
  resourceId?: string;
  details?: any;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true, index: true },
    actorId: { type: Schema.Types.ObjectId, ref: 'User' },
    actorEmail: { type: String, index: true },
    actorRole: { type: String, default: 'OWNER', index: true },
    ipAddress: { type: String },
    userAgent: { type: String },
    resourceType: { type: String, required: true, index: true },
    resourceId: { type: String, index: true },
    details: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AuditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);

export interface IWebhookEvent extends Document {
  provider: string; // 'razorpay' | 'simulator'
  eventId: string;
  eventType: string;
  rawPayload: any;
  processed: boolean;
  processedAt?: Date;
  error?: string;
  createdAt: Date;
}

const WebhookEventSchema = new Schema<IWebhookEvent>(
  {
    provider: { type: String, required: true },
    eventId: { type: String, required: true, index: true },
    eventType: { type: String, required: true, index: true },
    rawPayload: { type: Schema.Types.Mixed, required: true },
    processed: { type: Boolean, default: false, index: true },
    processedAt: { type: Date },
    error: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Unique provider event ID to prevent duplicate webhook execution
WebhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });

export const WebhookEvent = mongoose.model<IWebhookEvent>('WebhookEvent', WebhookEventSchema);

export interface IOutboxJob extends Document {
  jobType: string; // 'SEND_EMAIL' | 'CLEAN_EXPIRED_RESERVATIONS' | 'PAYMENT_RECONCILE'
  payload: any;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  attempts: number;
  maxAttempts: number;
  nextRunAt: Date;
  lockedAt?: Date;
  lastError?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OutboxJobSchema = new Schema<IOutboxJob>(
  {
    jobType: { type: String, required: true, index: true },
    payload: { type: Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
      index: true,
    },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },
    nextRunAt: { type: Date, default: Date.now, index: true },
    lockedAt: { type: Date },
    lastError: { type: String },
  },
  { timestamps: true }
);

OutboxJobSchema.index({ status: 1, nextRunAt: 1 });

export const OutboxJob = mongoose.model<IOutboxJob>('OutboxJob', OutboxJobSchema);

export interface ISchemaMigration extends Document {
  version: number;
  name: string;
  executedAt: Date;
}

const SchemaMigrationSchema = new Schema<ISchemaMigration>(
  {
    version: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true },
    executedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const SchemaMigration = mongoose.model<ISchemaMigration>('SchemaMigration', SchemaMigrationSchema);

export interface ICommunicationLog extends Document {
  orderReference: string;
  channel: 'whatsapp' | 'email' | 'sms';
  recipientPhone?: string;
  recipientEmail?: string;
  templateName?: string;
  messageBody: string;
  status: 'drafted' | 'opened' | 'marked_sent' | 'queued' | 'sent' | 'delivered' | 'failed';
  provider: string; // 'manual_wa_me' | 'business_api' | 'nodemailer'
  providerMessageId?: string;
  actorId?: Types.ObjectId;
  actorEmail?: string;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

const CommunicationLogSchema = new Schema<ICommunicationLog>(
  {
    orderReference: { type: String, required: true, index: true },
    channel: { type: String, enum: ['whatsapp', 'email', 'sms'], required: true, index: true },
    recipientPhone: { type: String, trim: true },
    recipientEmail: { type: String, trim: true },
    templateName: { type: String },
    messageBody: { type: String, required: true },
    status: {
      type: String,
      enum: ['drafted', 'opened', 'marked_sent', 'queued', 'sent', 'delivered', 'failed'],
      default: 'drafted',
      index: true,
    },
    provider: { type: String, default: 'manual_wa_me' },
    providerMessageId: { type: String },
    actorId: { type: Schema.Types.ObjectId, ref: 'User' },
    actorEmail: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

CommunicationLogSchema.index({ orderReference: 1, createdAt: -1 });

export const CommunicationLog = mongoose.model<ICommunicationLog>('CommunicationLog', CommunicationLogSchema);

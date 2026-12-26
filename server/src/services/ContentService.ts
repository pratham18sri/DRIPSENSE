import {
  StoreSettings,
  HomepageSection,
  SupportInquiry,
  NewsletterSubscriber,
  Product,
  ReelItem,
  IStoreSettings,
  IHomepageSection,
} from '../models/index.js';

export class ContentService {
  static async getStoreSettings(): Promise<IStoreSettings> {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({
        brandName: 'Drip sense',
        tagline: 'Streetwear & Drip Culture',
        contactEmail: '',
        contactPhone: '+91 70177 89326',
        currency: 'INR',
        displayTimezone: 'Asia/Kolkata',
        accentColor: '#FF1717',
        logoUrl: '/logo/drip-sense-logo.png',
        faviconUrl: '/favicon.png',
      });
    }
    return settings;
  }

  static async updateStoreSettings(data: any): Promise<IStoreSettings> {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create(data);
    } else {
      Object.assign(settings, data);
      await settings.save();
    }
    return settings;
  }

  static async getHomepageSections(): Promise<any[]> {
    const sections = await HomepageSection.find({ isVisible: true }).sort({ sortOrder: 1 }).lean();
    const allIds = sections.flatMap((s: any) => s.selectedProductIds || []);
    const activeProducts = await Product.find({
      _id: { $in: allIds },
      status: 'active',
      isDemoData: { $ne: true },
    }).lean();
    const prodMap = new Map(activeProducts.map((p: any) => [p._id.toString(), p]));

    return sections.map((s: any) => {
      const validProducts = (s.selectedProductIds || [])
        .map((id: any) => prodMap.get(id.toString()))
        .filter(Boolean);
      return {
        ...s,
        products: validProducts,
      };
    });
  }

  static async getAllHomepageSections(): Promise<any[]> {
    const sections = await HomepageSection.find().sort({ sortOrder: 1 }).lean();
    const allIds = sections.flatMap((s: any) => s.selectedProductIds || []);
    const products = await Product.find({ _id: { $in: allIds } }).lean();
    const prodMap = new Map(products.map((p: any) => [p._id.toString(), p]));

    return sections.map((s: any) => ({
      ...s,
      resolvedProducts: (s.selectedProductIds || []).map((id: any) => {
        const p: any = prodMap.get(id.toString());
        if (!p) return { _id: id.toString(), title: 'Missing Product', isInvalid: true };
        return {
          ...p,
          isInvalid: p.status !== 'active' || !!p.isDemoData,
        };
      }),
    }));
  }

  static async getPublicReels(): Promise<any[]> {
    return ReelItem.find({ isEnabled: true, isDemoData: { $ne: true } }).sort({ sortOrder: 1 }).lean();
  }

  static async updateHomepageSection(id: string, data: any): Promise<IHomepageSection> {
    const section = await HomepageSection.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!section) throw new Error('Section not found.');
    return section;
  }

  static async subscribeNewsletter(email: string): Promise<boolean> {
    await NewsletterSubscriber.updateOne(
      { email: email.toLowerCase().trim() },
      { $setOnInsert: { email: email.toLowerCase().trim(), isActive: true, subscribedAt: new Date() } },
      { upsert: true }
    );
    return true;
  }

  static async createSupportInquiry(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<any> {
    return SupportInquiry.create(data);
  }
}

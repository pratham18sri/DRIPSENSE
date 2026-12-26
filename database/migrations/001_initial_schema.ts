import mongoose from 'mongoose';
import { StoreSettings, HomepageSection, Category, SizeChart } from '../../server/src/models/index.js';

export const version = 1;
export const name = '001_initial_schema_and_defaults';

export async function up(): Promise<void> {
  console.log(`Running migration: ${name}`);

  // Default Store Settings
  const settingsCount = await StoreSettings.countDocuments();
  if (settingsCount === 0) {
    await StoreSettings.create({
      brandName: 'FORME',
      tagline: 'Contemporary Unisex Clothing',
      contactEmail: 'concierge@forme-atelier.com',
      contactPhone: '+91 98765 43210',
      currency: 'INR',
      displayTimezone: 'Asia/Kolkata',
      accentColor: '#B25E3B',
      announcementBar: {
        enabled: true,
        text: 'Complimentary shipping across India on all orders above ₹2,000',
        linkUrl: '/shop',
        bgColor: '#1C1B19',
        textColor: '#FBF9F5',
      },
      shippingRules: {
        standardRatePaise: 15000,
        freeShippingThresholdPaise: 200000,
        expressRatePaise: 35000,
        codAvailable: true,
        codFeePaise: 5000,
      },
      taxRules: {
        taxRatePercent: 12,
        includedInPrice: true,
      },
      returnsPolicy: {
        returnWindowDays: 14,
        allowExchanges: true,
        requireReceiptPhoto: false,
      },
      socialLinks: {
        instagram: 'https://instagram.com/forme.atelier',
        twitter: 'https://twitter.com/forme_atelier',
        pinterest: 'https://pinterest.com/forme_atelier',
      },
      integrations: {
        razorpayConfigured: false,
        emailConfigured: false,
        simulatorEnabled: true,
      },
    });
    console.log('  Created default StoreSettings');
  }

  // Default Categories
  const defaultCategories = [
    { name: 'T-Shirts', slug: 't-shirts', description: 'Heavyweight organic cotton tees with relaxed, structured silhouettes.', sortOrder: 1 },
    { name: 'Shirts', slug: 'shirts', description: 'Boxy poplin and textured cotton overshirts for effortless layering.', sortOrder: 2 },
    { name: 'Hoodies', slug: 'hoodies', description: 'Double-layered dense loopback fleece hoodies built to endure.', sortOrder: 3 },
    { name: 'Sweatshirts', slug: 'sweatshirts', description: 'Minimalist crewnecks cut with drop shoulders and ribbed finishing.', sortOrder: 4 },
    { name: 'Trousers', slug: 'trousers', description: 'Wide-leg pleated trousers and tailored cotton twill bottoms.', sortOrder: 5 },
    { name: 'Outerwear', slug: 'outerwear', description: 'Architectural trench coats, wool jackets, and insulated vests.', sortOrder: 6 },
  ];

  for (const cat of defaultCategories) {
    await Category.updateOne({ slug: cat.slug }, { $setOnInsert: cat }, { upsert: true });
  }
  console.log('  Default categories synchronized');

  // Default Homepage Sections
  const defaultSections = [
    { sectionKey: 'hero', title: 'Architectural Silhouettes for Everyday Wear', subtitle: 'Autumn / Winter Editorial', ctaText: 'Shop New Arrivals', ctaUrl: '/shop', isVisible: true, sortOrder: 1 },
    { sectionKey: 'clothing_rail', title: 'Every Garment, on the Rail', subtitle: 'Interactive Boutique Rail — Drag to explore our signature hanging collection', isVisible: true, sortOrder: 2 },
    { sectionKey: 'new_arrivals', title: 'New Arrivals', subtitle: 'Freshly cut pieces from our studio', isVisible: true, sortOrder: 3 },
    { sectionKey: 'collection_curation', title: 'Autumn Equinox Collection', subtitle: 'Draped Wool & Dense Loopback Cotton', ctaText: 'Explore Collection', ctaUrl: '/collections/autumn-equinox', isVisible: true, sortOrder: 4 },
    { sectionKey: 'floating_showcase', title: 'Sculptural Precision in Motion', subtitle: 'Interactive 3D Garment Showcase — Inspect fabric drapery and shade shifts', isVisible: true, sortOrder: 5 },
    { sectionKey: 'featured_grid', title: 'Core Wardrobe Essentials', subtitle: 'Timeless staples engineered for daily uniform dressing', isVisible: true, sortOrder: 6 },
    { sectionKey: 'shop_the_look', title: 'Shop the Look', subtitle: 'Full head-to-toe styling compositions from our campaign', isVisible: true, sortOrder: 7 },
    { sectionKey: 'brand_story', title: 'The FORME Atelier Philosophy', subtitle: 'Understated elegance, architectural proportions, and zero compromise on fabric integrity.', ctaText: 'Read Our Story', ctaUrl: '/about', isVisible: true, sortOrder: 8 },
    { sectionKey: 'newsletter', title: 'Join the FORME Circle', subtitle: 'Receive seasonal lookbooks, private salon invites, and release notices.', isVisible: true, sortOrder: 9 },
  ];

  for (const sec of defaultSections) {
    await HomepageSection.updateOne({ sectionKey: sec.sectionKey }, { $setOnInsert: sec }, { upsert: true });
  }
  console.log('  Default homepage sections synchronized');

  // Default Size Charts
  const defaultSizeCharts = [
    {
      title: 'T-Shirts & Tops Size Guide',
      category: 't-shirts',
      measurements: [
        { size: 'XS', chestCm: 96, lengthCm: 68, shoulderCm: 48, sleeveCm: 21 },
        { size: 'S', chestCm: 102, lengthCm: 70, shoulderCm: 50, sleeveCm: 22 },
        { size: 'M', chestCm: 108, lengthCm: 72, shoulderCm: 52, sleeveCm: 23 },
        { size: 'L', chestCm: 114, lengthCm: 74, shoulderCm: 54, sleeveCm: 24 },
        { size: 'XL', chestCm: 120, lengthCm: 76, shoulderCm: 56, sleeveCm: 25 },
        { size: 'XXL', chestCm: 126, lengthCm: 78, shoulderCm: 58, sleeveCm: 26 },
      ],
      notes: 'Measurements reflect finished garment dimensions. Fits true to an oversized cut.',
    },
    {
      title: 'Hoodies & Fleece Size Guide',
      category: 'hoodies',
      measurements: [
        { size: 'XS', chestCm: 106, lengthCm: 66, shoulderCm: 52, sleeveCm: 60 },
        { size: 'S', chestCm: 112, lengthCm: 68, shoulderCm: 54, sleeveCm: 61 },
        { size: 'M', chestCm: 118, lengthCm: 70, shoulderCm: 56, sleeveCm: 62 },
        { size: 'L', chestCm: 124, lengthCm: 72, shoulderCm: 58, sleeveCm: 63 },
        { size: 'XL', chestCm: 130, lengthCm: 74, shoulderCm: 60, sleeveCm: 64 },
        { size: 'XXL', chestCm: 136, lengthCm: 76, shoulderCm: 62, sleeveCm: 65 },
      ],
      notes: 'Drop-shoulder boxy fit. Heavy 480 GSM organic cotton loopback fleece.',
    },
    {
      title: 'Trousers Size Guide',
      category: 'trousers',
      measurements: [
        { size: 'XS', chestCm: 0, lengthCm: 102, waistCm: 74, hipCm: 100 },
        { size: 'S', chestCm: 0, lengthCm: 104, waistCm: 78, hipCm: 104 },
        { size: 'M', chestCm: 0, lengthCm: 106, waistCm: 82, hipCm: 108 },
        { size: 'L', chestCm: 0, lengthCm: 108, waistCm: 86, hipCm: 112 },
        { size: 'XL', chestCm: 0, lengthCm: 110, waistCm: 90, hipCm: 116 },
        { size: 'XXL', chestCm: 0, lengthCm: 112, waistCm: 94, hipCm: 120 },
      ],
      notes: 'Relaxed wide-leg drape with front pleats and adjustable side waist cinches.',
    },
  ];

  for (const sc of defaultSizeCharts) {
    await SizeChart.updateOne({ category: sc.category }, { $setOnInsert: sc }, { upsert: true });
  }
  console.log('  Default size charts synchronized');
}

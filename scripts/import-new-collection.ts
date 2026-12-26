import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { connectToDatabase, disconnectDatabase } from '../server/src/utils/db.js';
import {
  Product,
  ProductVariant,
  Category,
  Collection,
  MediaAsset,
  HomepageSection,
  StoreSettings,
  SizeChart,
  Order,
  User,
  AuditLog,
} from '../server/src/models/index.js';

dotenv.config();

interface ManifestArticle {
  group: string;
  archive: string;
  slug: string;
  title: string;
  category: string;
  color?: { name: string; hex: string };
  wardrobeEligible: boolean;
  wardrobeExclusionReason?: string;
  hasBuiltInHanger?: boolean;
  coverImage: string;
  cutoutImage?: string;
  images: string[];
  variants?: {
    colorName: string;
    colorHex: string;
    images: string[];
  }[];
}

async function runImport() {
  await connectToDatabase();
  console.log('=== Drip sense Approved Collection Import & Demo Cleanup ===');

  const manifestPath = path.resolve(process.cwd(), 'storage/uploads/articles/import-manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Import manifest not found at ${manifestPath}. Run scripts/prepare-brand-and-articles.py first.`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const approvedSlugs: string[] = manifest.articles.map((a: ManifestArticle) => a.slug);

  // 1. Drop legacy unique index on SizeChart.category if present so multiple charts per category can exist
  try {
    const indexes = await SizeChart.collection.indexes();
    const uniqCat = indexes.find((ix: any) => ix.name === 'category_1' && ix.unique);
    if (uniqCat) {
      await SizeChart.collection.dropIndex('category_1');
      console.log('✓ Dropped legacy unique category_1 index on sizecharts.');
    }
  } catch (e) {
    // Index may not exist
  }

  // 2. Archive old demo products (do NOT wipe DB or delete historical orders)
  const oldArchiveRes = await Product.updateMany(
    { slug: { $nin: approvedSlugs } },
    {
      $set: {
        status: 'archived',
        isDemoData: true,
        isFeatured: false,
        isNewArrival: false,
        isBestseller: false,
        wardrobeEligible: false,
        collections: [],
      },
    }
  );
  console.log(`✓ Archived ${oldArchiveRes.modifiedCount} old demo products (matched ${oldArchiveRes.matchedCount}).`);

  // Clear old demo collections
  await Collection.updateMany({}, { $set: { isPublished: false } });

  // Tag legacy test orders and test shoppers as isDemoData: true so real metrics exclude them
  const demoOrdersRes = await Order.updateMany(
    {
      $or: [
        { customerEmail: { $regex: /forme-atelier\.com|@example\.com/i } },
        { customerEmail: 'dripsense@gmail.com' },
      ],
    },
    { $set: { isDemoData: true } }
  );
  const demoUsersRes = await User.updateMany(
    {
      role: 'CUSTOMER',
      email: { $regex: /forme-atelier\.com|@example\.com/i },
    },
    { $set: { isDemoData: true } }
  );
  console.log(
    `✓ Tagged ${demoOrdersRes.modifiedCount} legacy test orders and ${demoUsersRes.modifiedCount} test users as isDemoData.`
  );

  // 3. Upsert Categories matching Drip sense catalogue
  const categories = [
    { name: 'T-Shirts', slug: 't-shirts', description: 'Graphic & panelled streetwear tees', sortOrder: 1 },
    { name: 'Hoodies', slug: 'hoodies', description: 'Heavy zip & pullover hoodies', sortOrder: 2 },
    { name: 'Pants', slug: 'pants', description: 'Wide-leg fleece & track lowers', sortOrder: 3 },
    { name: 'Jackets', slug: 'jackets', description: 'Outerwear silhouettes', sortOrder: 4 },
    { name: 'Shirts', slug: 'shirts', description: 'Button-downs & jerseys', sortOrder: 5 },
    { name: 'Jeans', slug: 'jeans', description: 'Denim silhouettes', sortOrder: 6 },
    { name: 'Co-ords', slug: 'co-ords', description: 'Matched sets', sortOrder: 7 },
  ];
  for (const cat of categories) {
    await Category.updateOne({ slug: cat.slug }, { $set: cat }, { upsert: true });
  }
  console.log(`✓ Verified ${categories.length} storefront categories.`);

  // 4. Register MediaAssets for brand logos and all new article media
  const uploadsRoot = path.resolve(process.cwd(), 'storage/uploads');
  const registerMedia = async (urlPath: string, originalName: string, articleSlug?: string, derivedFrom?: string) => {
    const filename = urlPath.replace(/^\/uploads\//, '');
    const fullDiskPath = path.join(uploadsRoot, filename);
    const stat = fs.existsSync(fullDiskPath) ? fs.statSync(fullDiskPath) : null;
    const ext = path.extname(filename).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.webp': 'image/webp',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
    };
    await MediaAsset.updateOne(
      { filename },
      {
        $set: {
          filename,
          originalName,
          mimeType: mimeMap[ext] || 'image/webp',
          size: stat?.size || 0,
          url: urlPath,
          altText: originalName,
          articleSlug,
          derivedFrom,
        },
      },
      { upsert: true }
    );
  };

  for (const logoFile of ['drip-sense-logo.png', 'drip-sense-symbol-maroon.png', 'drip-sense-symbol-black.png']) {
    await registerMedia(`/uploads/brand/${logoFile}`, logoFile, 'brand');
  }

  // 5. Idempotently import the 6 Approved Article Groups as Drafts (no invented price/stock/fabric)
  const importedIds: any[] = [];
  for (let i = 0; i < manifest.articles.length; i++) {
    const art: ManifestArticle = manifest.articles[i];
    const missingFields = ['price', 'sizes/variants', 'stock', 'fabricDetails', 'measurements'];

    const existing = await Product.findOne({ slug: art.slug });
    let productDoc: any;

    if (existing) {
      // Preserve owner-entered commercial info if already edited, otherwise keep honest draft defaults
      const hasValidPrice = existing.basePricePaise && existing.basePricePaise > 0;
      const existingVars = await ProductVariant.find({ product: existing._id }).lean();
      const dynamicMissing = [];
      if (!hasValidPrice) dynamicMissing.push('price');
      if (existingVars.length === 0) dynamicMissing.push('sizes/variants', 'stock');
      if (!existing.fabricDetails) dynamicMissing.push('fabricDetails');
      if (!existing.sizeChartId) dynamicMissing.push('measurements');

      productDoc = await Product.findByIdAndUpdate(
        existing._id,
        {
          $set: {
            title: existing.title || art.title,
            category: art.category,
            images: art.images,
            coverImage: art.coverImage,
            cutoutImage: art.cutoutImage,
            wardrobeEligible: art.wardrobeEligible,
            wardrobeExclusionReason: art.wardrobeExclusionReason,
            hasBuiltInHanger: !!art.hasBuiltInHanger,
            isDemoData: false,
            missingCommercialFields: dynamicMissing,
            status: hasValidPrice && existingVars.length > 0 ? existing.status : 'draft',
          },
        },
        { new: true }
      );
      console.log(`✓ Updated article group ${art.group}: ${art.title} [${productDoc.status}]`);
    } else {
      productDoc = await Product.create({
        title: art.title,
        slug: art.slug,
        description: `Article Group ${art.group} (${art.archive}). Commercial pricing, sizing, stock, and material specs awaiting owner confirmation.`,
        category: art.category,
        fit: 'regular',
        fabricDetails: '',
        careInstructions: '',
        status: 'draft',
        basePricePaise: 0,
        images: art.images,
        coverImage: art.coverImage,
        cutoutImage: art.cutoutImage,
        tags: ['drip-sense', art.category],
        collections: [],
        isFeatured: false,
        isNewArrival: false,
        isBestseller: false,
        isDemoData: false,
        wardrobeEligible: art.wardrobeEligible,
        wardrobeExclusionReason: art.wardrobeExclusionReason,
        hasBuiltInHanger: !!art.hasBuiltInHanger,
        missingCommercialFields: missingFields,
        sortOrder: i + 1,
      });
      console.log(`✓ Created draft article group ${art.group}: ${art.title}`);
    }

    importedIds.push(productDoc._id);

    for (const imgUrl of art.images) {
      await registerMedia(imgUrl, `${art.slug} - ${path.basename(imgUrl)}`, art.slug, art.archive);
    }
    if (art.cutoutImage) {
      await registerMedia(art.cutoutImage, `${art.slug} - wardrobe-cutout.png`, art.slug, art.archive);
    }
  }

  // 6. Reset HomepageSection / Storefront placements so NO old demo product IDs remain
  const sectionSpecs = [
    {
      sectionKey: 'hero',
      title: 'HOMEPAGE HERO',
      subtitle: 'DRESS THE UNCONVENTIONAL',
      content: 'CURATED STREETWEAR SILHOUETTES BY DRIP SENSE.',
      ctaText: 'EXPLORE COLLECTION',
      ctaUrl: '/shop',
      mediaUrl: '/uploads/articles/ds-spine-star-panelled-tee/front-studio.webp',
      selectedProductIds: [],
      isVisible: true,
      sortOrder: 1,
    },
    {
      sectionKey: 'loader',
      title: 'INTRO PHOTO STACK LOADER',
      subtitle: 'OPENING SEQUENCE',
      selectedProductIds: [],
      isVisible: true,
      sortOrder: 2,
    },
    {
      sectionKey: 'featured_cuts',
      title: 'FEATURED CUTS',
      subtitle: 'VERTICAL HERO SHOWCASE',
      ctaText: 'SHOP NOW',
      ctaUrl: '/shop',
      selectedProductIds: [],
      showSoldOut: false,
      isVisible: true,
      sortOrder: 3,
    },
    {
      sectionKey: 'wardrobe',
      title: 'WARDROBE',
      subtitle: 'INTERACTIVE HANGER ARCHIVE',
      ctaText: 'EXPLORE WARDROBE',
      ctaUrl: '#wardrobe',
      selectedProductIds: [],
      showSoldOut: false,
      isVisible: true,
      sortOrder: 4,
    },
    {
      sectionKey: 'drops',
      title: 'LATEST DROPS',
      subtitle: 'FLOATING COLLAGE ARCHIVE',
      selectedProductIds: [],
      showSoldOut: false,
      isVisible: true,
      sortOrder: 5,
    },
    {
      sectionKey: 'new_arrivals',
      title: 'FRESH OFF THE LINE',
      subtitle: 'DRIP SENSE / NEW ARRIVALS',
      content: 'New pieces. Your next rotation.',
      selectedProductIds: [],
      showSoldOut: false,
      isVisible: true,
      sortOrder: 6,
    },
    {
      sectionKey: 'sale',
      title: 'SEASONAL SALE',
      subtitle: 'ACTIVE GENUINE MARKDOWNS',
      selectedProductIds: [],
      isVisible: true,
      sortOrder: 7,
    },
    {
      sectionKey: 'reels',
      title: 'WHY CHOOSE DRIP SENSE',
      subtitle: 'INSTAGRAM REELS STRIP',
      selectedProductIds: [],
      isVisible: true,
      sortOrder: 8,
    },
  ];

  for (const sec of sectionSpecs) {
    await HomepageSection.updateOne(
      { sectionKey: sec.sectionKey },
      { $set: sec },
      { upsert: true }
    );
  }
  console.log(`✓ Cleaned & synchronized ${sectionSpecs.length} Storefront & Collections placements.`);

  // 7. Update StoreSettings with verified Drip sense owner details & transparent logo
  await StoreSettings.updateOne(
    {},
    {
      $set: {
        brandName: 'Drip sense',
        tagline: 'Streetwear & Drip Culture',
        contactEmail: '',
        contactPhone: '+91 70177 89326',
        logoUrl: '/logo/drip-sense-logo.png',
        faviconUrl: '/favicon.png',
        accentColor: '#FF1717',
        owners: [
          { name: 'Pratham', phone: '+91 70177 89326', roleLabel: 'Co-Founder' },
          { name: 'Priyanshu', phone: '+91 94859 04720', roleLabel: 'Co-Founder' },
        ],
        operatingLocations: ['Hisar, Haryana', 'Agra, Uttar Pradesh'],
        locationSummary: 'Operating from Hisar, Haryana & Agra, Uttar Pradesh.',
        'announcementBar.enabled': false,
        'socialLinks.instagram': '',
        'socialLinks.twitter': '',
        'socialLinks.pinterest': '',
        'socialLinks.spotify': '',
      },
    },
    { upsert: true }
  );
  console.log('✓ Updated StoreSettings with Pratham, Priyanshu, Hisar & Agra locations, and transparent logo.');

  await AuditLog.create({
    action: 'APPROVED_COLLECTION_IMPORTED',
    actorEmail: 'system@migration',
    actorRole: 'SYSTEM',
    resourceType: 'Product',
    details: {
      articlesImported: approvedSlugs.length,
      archivedDemoProducts: oldArchiveRes.modifiedCount,
    },
  });

  await disconnectDatabase();
  console.log('=== Import & Migration Complete ===');
}

runImport().catch((err) => {
  console.error('Import failed:', err);
  process.exit(1);
});

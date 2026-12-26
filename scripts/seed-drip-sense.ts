import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { connectToDatabase, disconnectDatabase } from '../server/src/utils/db.js';
import {
  Product,
  ProductVariant,
  Category,
  Collection,
  InventoryBalance,
  InventoryMovement,
  StoreSettings,
} from '../server/src/models/index.js';

interface ManifestItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  price: number;
  image: string;
  cutout: string;
  description: string;
  featured: boolean;
  tag: string;
}

export async function seedDripSense() {
  console.log('====================================================');
  console.log('Seeding DRIP SENSE Official Real Collection...');
  console.log('====================================================');

  await connectToDatabase();

  // 1. Categories
  const categoriesData = [
    { name: 'Jackets', slug: 'jackets', description: 'Architectural leather, workwear canvas, and technical shells.', sortOrder: 1 },
    { name: 'Hoodies', slug: 'hoodies', description: 'Heavyweight French terry hoodies and graphic vintage pullovers.', sortOrder: 2 },
    { name: 'Shirts', slug: 'shirts', description: 'Deconstructed boxy camp shirts, racing button-downs, and overshirts.', sortOrder: 3 },
    { name: 'T-Shirts', slug: 't-shirts', description: 'Heavy 300+ GSM double-layer and graphic streetwear tees.', sortOrder: 4 },
    { name: 'Jeans', slug: 'jeans', description: 'Wide-leg heavy denim with fine-art tapestry and gothic embroideries.', sortOrder: 5 },
    { name: 'Pants', slug: 'pants', description: 'Tactical multi-pocket cargos and wide utilitarian flare trousers.', sortOrder: 6 },
    { name: 'Co-ords', slug: 'co-ords', description: 'Engineered two-piece matching sets.', sortOrder: 7 },
  ];

  for (const cat of categoriesData) {
    await Category.findOneAndUpdate({ slug: cat.slug }, { $set: cat }, { upsert: true, new: true });
  }
  console.log('✓ Categories seeded (7 categories)');

  // 2. Collections
  const collectionsData = [
    {
      title: 'Drop 01: Nightfall Gothic',
      slug: 'drop-01-nightfall-gothic',
      description: 'Heavily embellished leather, apocalyptic renaissance oil paintings, and distressed gothic graphics.',
      coverImage: '/uploads/collection/cloth_10.webp',
      isPublished: true,
      sortOrder: 1,
    },
    {
      title: 'Cyber Tech & Shells',
      slug: 'cyber-tech-shells',
      description: 'Water-resistant tactical fabrics, glowing neon motifs, and alpine modular silhouettes.',
      coverImage: '/uploads/collection/cloth_12.webp',
      isPublished: true,
      sortOrder: 2,
    },
    {
      title: 'Atelier Workwear & Leather',
      slug: 'atelier-workwear-leather',
      description: 'Full-grain leather bombers, duck canvas work jackets, and raw-edge deconstructed shirts.',
      coverImage: '/uploads/collection/cloth_32.webp',
      isPublished: true,
      sortOrder: 3,
    },
    {
      title: 'Vintage Denim Archives',
      slug: 'vintage-denim-archives',
      description: 'Wide-leg 14oz denim with hand-painted soaring eagles, burning skeletons, and metallic star crosses.',
      coverImage: '/uploads/collection/cloth_36.webp',
      isPublished: true,
      sortOrder: 4,
    },
  ];

  for (const col of collectionsData) {
    await Collection.findOneAndUpdate({ slug: col.slug }, { $set: col }, { upsert: true, new: true });
  }
  console.log('✓ Collections seeded (4 collections)');

  // 3. Remove old dummy SVG products
  const oldDummy = await Product.find({
    $or: [
      { coverImage: { $regex: /\.svg$/ } },
      { coverImage: { $regex: /experimental-parka/ } },
      { slug: { $in: ['boxy-heavyweight-tee', 'loopback-hoodie', 'tailored-trousers', 'poplin-overshirt'] } },
    ],
  });

  if (oldDummy.length > 0) {
    console.log(`Cleaning up ${oldDummy.length} old demo SVG products...`);
    const oldIds = oldDummy.map((p) => p._id);
    await ProductVariant.deleteMany({ product: { $in: oldIds } });
    await InventoryBalance.deleteMany({ product: { $in: oldIds } });
    await Product.deleteMany({ _id: { $in: oldIds } });
    console.log('✓ Old demo SVG products removed');
  }

  // 4. Read Manifest and Seed Real Products
  const manifestPath = path.resolve(__dirname, '../storage/collection_manifest.json');
  const manifestRaw = fs.readFileSync(manifestPath, 'utf8');
  const manifestItems: ManifestItem[] = JSON.parse(manifestRaw);

  const sizes = ['S', 'M', 'L', 'XL', 'XXL'];

  for (let idx = 0; idx < manifestItems.length; idx++) {
    const item = manifestItems[idx];
    const catSlug = item.category.toLowerCase().replace(/\s+/g, '-');
    const basePricePaise = item.price * 100;
    const compareAtPricePaise = Math.round(item.price * 1.2) * 100;

    let collectionSlug = 'drop-01-nightfall-gothic';
    if (item.category === 'Jackets') collectionSlug = 'atelier-workwear-leather';
    if (item.category === 'Jeans' || item.category === 'Pants') collectionSlug = 'vintage-denim-archives';
    if (['cloth_03.webp', 'cloth_11.webp', 'cloth_12.webp', 'cloth_14.webp'].some((img) => item.image.includes(img))) {
      collectionSlug = 'cyber-tech-shells';
    }

    const productFields = {
      title: item.title,
      slug: item.slug,
      description: item.description,
      category: catSlug,
      fit: item.category === 'Jeans' || item.category === 'Pants' ? 'wide-leg' : 'boxy-oversized',
      fabricDetails:
        item.category === 'Jackets'
          ? 'Heavyweight Duck Canvas / Full Grain Vegan Leather & Insulated Lining'
          : item.category === 'Hoodies'
          ? '100% Combed Heavy Cotton, 460-480 GSM French Terry'
          : item.category === 'Jeans'
          ? '14oz Premium Non-Stretch Denim'
          : '100% Fine Combed Cotton & Viscose Twill',
      careInstructions: 'Dry clean recommended or machine wash cold gentle, hang dry in shade',
      status: 'active' as const,
      basePricePaise,
      compareAtPricePaise,
      costPricePaise: Math.round(basePricePaise * 0.4),
      coverImage: item.image,
      cutoutImage: item.cutout,
      images: [item.image],
      tags: [item.tag.toLowerCase(), catSlug, 'drip-sense', 'streetwear', item.featured ? 'featured' : 'archive'],
      collections: [collectionSlug],
      isFeatured: item.featured,
      isNewArrival: idx >= 30,
      isBestseller: item.featured,
      sortOrder: idx + 1,
    };

    let product = await Product.findOne({ slug: item.slug });
    if (!product) {
      product = await Product.create(productFields);
      console.log(`  + [${idx + 1}/46] Created: ${product.title}`);
    } else {
      Object.assign(product, productFields);
      await product.save();
    }

    // Variants for sizes S, M, L, XL, XXL
    for (const size of sizes) {
      const skuCode = item.slug
        .split('-')
        .map((s) => s[0]?.toUpperCase())
        .join('')
        .slice(0, 4);
      const sku = `DS-${skuCode}-${String(idx + 1).padStart(2, '0')}-${size}`;

      let variant = await ProductVariant.findOne({ sku });
      if (!variant) {
        variant = await ProductVariant.create({
          product: product._id,
          sku,
          size,
          colorName: 'Original Colorway',
          colorHex: '#121212',
          pricePaise: basePricePaise,
          compareAtPricePaise,
          images: [item.image],
          cutoutImage: item.cutout,
        });
      } else {
        variant.pricePaise = basePricePaise;
        variant.images = [item.image];
        variant.cutoutImage = item.cutout;
        await variant.save();
      }

      // Stock balance
      let onHand = 15;
      if (size === 'S') onHand = 8;
      if (size === 'XXL') onHand = 4;

      let balance = await InventoryBalance.findOne({ variant: variant._id });
      if (!balance) {
        balance = await InventoryBalance.create({
          variant: variant._id,
          product: product._id,
          sku,
          onHand,
          reserved: 0,
          committed: 0,
          unavailable: 0,
          lowStockThreshold: 3,
        });

        await InventoryMovement.create({
          variant: variant._id,
          sku,
          quantity: onHand,
          movementType: 'INITIAL_LOAD',
          actorRole: 'SYSTEM',
          reason: 'DRIP SENSE collection initial load',
          onHandAfter: onHand,
          reservedAfter: 0,
          committedAfter: 0,
          unavailableAfter: 0,
        });
      }
    }
  }

  // 5. Update Store Settings to Drip sense
  await StoreSettings.findOneAndUpdate(
    {},
    {
      $set: {
        storeName: 'Drip sense',
        tagline: 'Architectural Unisex Streetwear & Drip Culture',
        supportEmail: 'support@dripsense.com',
        phone: '+91 98765 43210',
        currency: 'INR',
        logoUrl: '/logo/drip-sense-logo.png',
        faviconUrl: '/favicon.png',
      },
    },
    { upsert: true }
  );

  console.log('✓ StoreSettings updated to DRIP SENSE');
  console.log('====================================================');
  console.log('DRIP SENSE Seeding Completed Successfully! (46/46)');
  console.log('====================================================');
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  seedDripSense()
    .then(() => disconnectDatabase())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

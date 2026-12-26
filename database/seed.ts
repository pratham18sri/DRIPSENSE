import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectToDatabase, disconnectDatabase } from '../server/src/utils/db.js';
import {
  User,
  Product,
  ProductVariant,
  Collection,
  InventoryBalance,
  InventoryMovement,
  Discount,
  StoreSettings,
} from '../server/src/models/index.js';
import { ensureIndexes } from './ensure-indexes.js';
import { runMigrations } from './migrate.js';

export async function seedDatabase(): Promise<void> {
  console.log('====================================================');
  console.log('Seeding FORME Database with Realistic Catalog...');
  console.log('====================================================');

  await connectToDatabase();
  await ensureIndexes();
  await runMigrations();

  // 1. Seed Verified Customer Account
  const customerEmail = 'customer@forme-atelier.com';
  let testCustomer = await User.findOne({ email: customerEmail });
  if (!testCustomer) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('CustomerPass123!', salt);
    testCustomer = await User.create({
      name: 'Aarav Mehta',
      email: customerEmail,
      passwordHash,
      role: 'CUSTOMER',
      isEmailVerified: true,
      mfaEnabled: false,
    });
    console.log('✓ Created demo customer account: customer@forme-atelier.com / CustomerPass123!');
  }

  // 2. Seed Collections
  const collectionsData = [
    {
      title: 'Autumn Equinox',
      slug: 'autumn-equinox',
      description: 'Heavyweight dense loopbacks, textured poplins, and architectural drapery for transition seasons.',
      coverImage: '/uploads/hoodie_clay.svg',
      isPublished: true,
      sortOrder: 1,
    },
    {
      title: 'Architectural Uniforms',
      slug: 'architectural-uniforms',
      description: 'Geometric cuts, wide pleated trousers, and structured overshirts engineered for precision daily wear.',
      coverImage: '/uploads/trouser_charcoal.svg',
      isPublished: true,
      sortOrder: 2,
    },
    {
      title: 'Core Essentials',
      slug: 'core-essentials',
      description: 'The foundational wardrobe. Uncompromised textiles in timeless, restrained color palettes.',
      coverImage: '/uploads/tshirt_sand.svg',
      isPublished: true,
      sortOrder: 3,
    },
  ];

  for (const c of collectionsData) {
    await Collection.updateOne({ slug: c.slug }, { $set: c }, { upsert: true });
  }
  console.log('✓ Collections seeded');

  // 3. Seed Products & Variants
  const productsCatalog = [
    {
      title: 'Boxy Heavyweight Tee',
      slug: 'boxy-heavyweight-tee',
      description: 'Cut from ultra-dense 320 GSM combed organic cotton. Designed with a structured, drop-shoulder silhouette, reinforced high-collar ribbing, and minimal blind stitching.',
      category: 't-shirts',
      fit: 'boxy',
      fabricDetails: '100% Combed Organic Cotton, 320 GSM',
      careInstructions: 'Machine wash cold inside out, lay flat to dry, warm iron if needed',
      modelMeasurements: 'Model is 6\'1" wearing size L',
      status: 'active',
      basePricePaise: 249900, // ₹2,499
      compareAtPricePaise: 299900,
      costPricePaise: 95000,
      coverImage: '/uploads/tshirt_sand.svg',
      cutoutImage: '/uploads/tshirt_sand.svg',
      images: ['/uploads/tshirt_sand.svg', '/uploads/tshirt_charcoal.svg', '/uploads/tshirt_olive.svg'],
      tags: ['organic-cotton', 'heavyweight', 'bestseller', 'essential'],
      collections: ['core-essentials', 'autumn-equinox'],
      isFeatured: true,
      isNewArrival: true,
      isBestseller: true,
      sortOrder: 1,
      garmentType: 'tshirt',
      colors: [
        { name: 'Sand', hex: '#D6CEC2', key: 'sand' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
        { name: 'Olive', hex: '#585C4F', key: 'olive' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Oversized Loopback Hoodie',
      slug: 'oversized-loopback-hoodie',
      description: 'Constructed with double-faced 480 GSM French terry loopback. Features a seamless double-layer hood, hidden seam pockets, wide rib cuffs, and a generous boxy drape.',
      category: 'hoodies',
      fit: 'oversized',
      fabricDetails: '100% GOTS Certified French Terry Cotton, 480 GSM',
      careInstructions: 'Cold delicate wash, do not tumble dry, steam finish',
      modelMeasurements: 'Model is 5\'11" wearing size M',
      status: 'active',
      basePricePaise: 549900, // ₹5,499
      compareAtPricePaise: 649900,
      costPricePaise: 210000,
      coverImage: '/uploads/hoodie_sand.svg',
      cutoutImage: '/uploads/hoodie_sand.svg',
      images: ['/uploads/hoodie_sand.svg', '/uploads/hoodie_clay.svg', '/uploads/hoodie_navy.svg'],
      tags: ['loopback', 'fleece', 'signature', 'heavyweight'],
      collections: ['autumn-equinox', 'core-essentials'],
      isFeatured: true,
      isNewArrival: false,
      isBestseller: true,
      sortOrder: 2,
      garmentType: 'hoodie',
      colors: [
        { name: 'Sand', hex: '#D6CEC2', key: 'sand' },
        { name: 'Clay Terracotta', hex: '#B25E3B', key: 'clay' },
        { name: 'Midnight Navy', hex: '#222938', key: 'navy' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
    },
    {
      title: 'Structured Poplin Overshirt',
      slug: 'structured-poplin-overshirt',
      description: 'Clean architectural overshirt tailored from dense high-twist cotton poplin with natural horn buttons, concealed chest pockets, and a clean straight hem.',
      category: 'shirts',
      fit: 'relaxed',
      fabricDetails: '100% Egyptian Giza Cotton Poplin, 220 GSM',
      careInstructions: 'Dry clean recommended or gentle cold hand wash',
      modelMeasurements: 'Model is 6\'2" wearing size L',
      status: 'active',
      basePricePaise: 429900, // ₹4,299
      costPricePaise: 160000,
      coverImage: '/uploads/shirt_bone.svg',
      cutoutImage: '/uploads/shirt_bone.svg',
      images: ['/uploads/shirt_bone.svg', '/uploads/shirt_charcoal.svg', '/uploads/shirt_olive.svg'],
      tags: ['poplin', 'overshirt', 'layering', 'tailored'],
      collections: ['architectural-uniforms'],
      isFeatured: true,
      isNewArrival: true,
      isBestseller: false,
      sortOrder: 3,
      garmentType: 'shirt',
      colors: [
        { name: 'Bone White', hex: '#EDE8E0', key: 'bone' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
        { name: 'Olive', hex: '#585C4F', key: 'olive' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Wide-Leg Pleated Trousers',
      slug: 'wide-leg-pleated-trousers',
      description: 'Voluminous, flowing drape crafted from Italian wool-cotton blend twill. Double inverted front pleats, hidden side tab adjusters, and deep welt pockets.',
      category: 'trousers',
      fit: 'oversized',
      fabricDetails: '65% Virgin Wool, 35% Long-Staple Cotton Twill',
      careInstructions: 'Dry clean only',
      modelMeasurements: 'Model is 6\'0" wearing size 32 (M)',
      status: 'active',
      basePricePaise: 599900, // ₹5,999
      costPricePaise: 230000,
      coverImage: '/uploads/trouser_charcoal.svg',
      cutoutImage: '/uploads/trouser_charcoal.svg',
      images: ['/uploads/trouser_charcoal.svg', '/uploads/trouser_sand.svg', '/uploads/trouser_olive.svg'],
      tags: ['wool-blend', 'wide-leg', 'pleats', 'tailored'],
      collections: ['architectural-uniforms', 'autumn-equinox'],
      isFeatured: true,
      isNewArrival: true,
      isBestseller: true,
      sortOrder: 4,
      garmentType: 'trouser',
      colors: [
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
        { name: 'Sand Stone', hex: '#D6CEC2', key: 'sand' },
        { name: 'Olive', hex: '#585C4F', key: 'olive' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
    },
    {
      title: 'Architectural Wool Trench Coat',
      slug: 'architectural-wool-trench-coat',
      description: 'Double-breasted outerwear masterpiece made from heavyweight Melton wool. Deep raglan sleeves, storm flaps, and a structured removable belt.',
      category: 'outerwear',
      fit: 'oversized',
      fabricDetails: '80% Recycled Melton Wool, 20% Polyamide, 650 GSM',
      careInstructions: 'Specialist dry clean only',
      modelMeasurements: 'Model is 6\'1" wearing size L',
      status: 'active',
      basePricePaise: 1299900, // ₹12,999
      compareAtPricePaise: 1499900,
      costPricePaise: 520000,
      coverImage: '/uploads/jacket_charcoal.svg',
      cutoutImage: '/uploads/jacket_charcoal.svg',
      images: ['/uploads/jacket_charcoal.svg', '/uploads/jacket_sand.svg', '/uploads/jacket_navy.svg'],
      tags: ['wool', 'trench', 'outerwear', 'luxury'],
      collections: ['autumn-equinox'],
      isFeatured: true,
      isNewArrival: false,
      isBestseller: true,
      sortOrder: 5,
      garmentType: 'jacket',
      colors: [
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
        { name: 'Sand Taupe', hex: '#D6CEC2', key: 'sand' },
        { name: 'Navy', hex: '#222938', key: 'navy' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Minimalist Ribbed Crewneck',
      slug: 'minimalist-ribbed-crewneck',
      description: 'Heavyweight loopback crewneck with seamless drop shoulders, flatlock ergonomic stitching, and elongated cuffs for sculpted stacking.',
      category: 'sweatshirts',
      fit: 'relaxed',
      fabricDetails: '100% Organic Cotton Terry, 400 GSM',
      careInstructions: 'Machine wash cold, gentle cycle, dry flat',
      modelMeasurements: 'Model is 5\'10" wearing size M',
      status: 'active',
      basePricePaise: 399900, // ₹3,999
      costPricePaise: 140000,
      coverImage: '/uploads/hoodie_grey.svg',
      cutoutImage: '/uploads/hoodie_grey.svg',
      images: ['/uploads/hoodie_grey.svg', '/uploads/hoodie_sand.svg', '/uploads/hoodie_crimson.svg'],
      tags: ['crewneck', 'sweatshirt', 'terry', 'minimal'],
      collections: ['core-essentials'],
      isFeatured: false,
      isNewArrival: true,
      isBestseller: true,
      sortOrder: 6,
      garmentType: 'hoodie',
      colors: [
        { name: 'Heather Grey', hex: '#9B9995', key: 'grey' },
        { name: 'Sand', hex: '#D6CEC2', key: 'sand' },
        { name: 'Deep Crimson', hex: '#68222A', key: 'crimson' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Heavyweight Canvas Chore Jacket',
      slug: 'heavyweight-canvas-chore-jacket',
      description: 'Workwear-inspired tailoring cut in dense 14oz brushed cotton canvas. Features antiqued brass buttons, reinforced bar tacks, and three utilitarian patch pockets.',
      category: 'outerwear',
      fit: 'regular',
      fabricDetails: '100% Brushed Cotton Duck Canvas, 420 GSM',
      careInstructions: 'Cold wash, hang dry, will age beautifully with patina',
      modelMeasurements: 'Model is 6\'0" wearing size L',
      status: 'active',
      basePricePaise: 699900, // ₹6,999
      costPricePaise: 270000,
      coverImage: '/uploads/jacket_clay.svg',
      cutoutImage: '/uploads/jacket_clay.svg',
      images: ['/uploads/jacket_clay.svg', '/uploads/jacket_charcoal.svg', '/uploads/jacket_olive.svg'],
      tags: ['chore-jacket', 'canvas', 'outerwear', 'workwear'],
      collections: ['architectural-uniforms', 'autumn-equinox'],
      isFeatured: true,
      isNewArrival: true,
      isBestseller: false,
      sortOrder: 7,
      garmentType: 'jacket',
      colors: [
        { name: 'Washed Clay', hex: '#B25E3B', key: 'clay' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
        { name: 'Olive', hex: '#585C4F', key: 'olive' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Relaxed Tailored Wool Bottoms',
      slug: 'relaxed-tailored-wool-bottoms',
      description: 'Refined contemporary trousers with a mid-rise waist, single front crease, and clean ankle crop designed to pair seamlessly with derby shoes or sneakers.',
      category: 'trousers',
      fit: 'relaxed',
      fabricDetails: '55% Fine Wool, 45% Organic Cotton',
      careInstructions: 'Dry clean only',
      modelMeasurements: 'Model is 5\'11" wearing size M',
      status: 'active',
      basePricePaise: 529900, // ₹5,299
      costPricePaise: 195000,
      coverImage: '/uploads/trouser_sand.svg',
      cutoutImage: '/uploads/trouser_sand.svg',
      images: ['/uploads/trouser_sand.svg', '/uploads/trouser_navy.svg', '/uploads/trouser_charcoal.svg'],
      tags: ['tailored', 'trousers', 'crease', 'smart-casual'],
      collections: ['architectural-uniforms'],
      isFeatured: false,
      isNewArrival: false,
      isBestseller: true,
      sortOrder: 8,
      garmentType: 'trouser',
      colors: [
        { name: 'Sand Taupe', hex: '#D6CEC2', key: 'sand' },
        { name: 'Midnight Navy', hex: '#222938', key: 'navy' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Studio High-Collar Tee',
      slug: 'studio-high-collar-tee',
      description: 'Refined basic featuring a 3.5cm ribbed mock collar, drop shoulders, and an elongated boxy body for elevated everyday styling.',
      category: 't-shirts',
      fit: 'relaxed',
      fabricDetails: '100% Mercerized Cotton Jersey, 280 GSM',
      careInstructions: 'Machine wash delicate cold, reshape while damp',
      modelMeasurements: 'Model is 6\'1" wearing size L',
      status: 'active',
      basePricePaise: 279900, // ₹2,799
      costPricePaise: 105000,
      coverImage: '/uploads/tshirt_bone.svg',
      cutoutImage: '/uploads/tshirt_bone.svg',
      images: ['/uploads/tshirt_bone.svg', '/uploads/tshirt_charcoal.svg', '/uploads/tshirt_clay.svg'],
      tags: ['mockneck', 'mercerized-cotton', 'studio'],
      collections: ['core-essentials'],
      isFeatured: false,
      isNewArrival: true,
      isBestseller: false,
      sortOrder: 9,
      garmentType: 'tshirt',
      colors: [
        { name: 'Bone White', hex: '#EDE8E0', key: 'bone' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
        { name: 'Clay', hex: '#B25E3B', key: 'clay' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Draped Flannel Utility Shirt',
      slug: 'draped-flannel-utility-shirt',
      description: 'Super-soft brushed Japanese cotton flannel with tonal matte horn buttons, double flap pockets, and a relaxed curved hem.',
      category: 'shirts',
      fit: 'oversized',
      fabricDetails: '100% Brushed Cotton Flannel, 260 GSM',
      careInstructions: 'Cold wash, line dry in shade',
      modelMeasurements: 'Model is 6\'0" wearing size L',
      status: 'active',
      basePricePaise: 469900, // ₹4,699
      costPricePaise: 180000,
      coverImage: '/uploads/shirt_clay.svg',
      cutoutImage: '/uploads/shirt_clay.svg',
      images: ['/uploads/shirt_clay.svg', '/uploads/shirt_olive.svg', '/uploads/shirt_charcoal.svg'],
      tags: ['flannel', 'utility', 'overshirt', 'winter'],
      collections: ['autumn-equinox'],
      isFeatured: false,
      isNewArrival: true,
      isBestseller: false,
      sortOrder: 10,
      garmentType: 'shirt',
      colors: [
        { name: 'Clay Terracotta', hex: '#B25E3B', key: 'clay' },
        { name: 'Sage Olive', hex: '#585C4F', key: 'olive' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'French Terry Quarter-Zip Pullover',
      slug: 'french-terry-quarter-zip-pullover',
      description: 'Contemporary athletic silhouette featuring a brushed metal YKK half-zip, structured stand collar, and dense ribbed hem.',
      category: 'sweatshirts',
      fit: 'regular',
      fabricDetails: '100% Organic Loopback Fleece, 420 GSM',
      careInstructions: 'Machine wash cold, zip closed prior to wash',
      modelMeasurements: 'Model is 5\'11" wearing size M',
      status: 'active',
      basePricePaise: 489900, // ₹4,899
      costPricePaise: 190000,
      coverImage: '/uploads/hoodie_navy.svg',
      cutoutImage: '/uploads/hoodie_navy.svg',
      images: ['/uploads/hoodie_navy.svg', '/uploads/hoodie_sand.svg', '/uploads/hoodie_charcoal.svg'],
      tags: ['quarter-zip', 'fleece', 'essential'],
      collections: ['core-essentials'],
      isFeatured: false,
      isNewArrival: false,
      isBestseller: true,
      sortOrder: 11,
      garmentType: 'hoodie',
      colors: [
        { name: 'Midnight Navy', hex: '#222938', key: 'navy' },
        { name: 'Sand', hex: '#D6CEC2', key: 'sand' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Insulated Quilted Overshirt',
      slug: 'insulated-quilted-overshirt',
      description: 'Diamond-quilted technical cotton filled with recycled lightweight insulation. Ideal as a modular outerwear piece for cool climates.',
      category: 'outerwear',
      fit: 'oversized',
      fabricDetails: 'Shell: 100% Technical Cotton; Fill: Recycled EcoDown',
      careInstructions: 'Specialist wet clean or cold machine wash gentle',
      modelMeasurements: 'Model is 6\'2" wearing size L',
      status: 'active',
      basePricePaise: 849900, // ₹8,499
      costPricePaise: 340000,
      coverImage: '/uploads/jacket_olive.svg',
      cutoutImage: '/uploads/jacket_olive.svg',
      images: ['/uploads/jacket_olive.svg', '/uploads/jacket_charcoal.svg', '/uploads/jacket_sand.svg'],
      tags: ['quilted', 'insulated', 'outerwear', 'modular'],
      collections: ['autumn-equinox'],
      isFeatured: true,
      isNewArrival: true,
      isBestseller: false,
      sortOrder: 12,
      garmentType: 'jacket',
      colors: [
        { name: 'Sage Olive', hex: '#585C4F', key: 'olive' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
        { name: 'Sand Taupe', hex: '#D6CEC2', key: 'sand' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      title: 'Atelier Archive Trench (Draft)',
      slug: 'atelier-archive-trench-draft',
      description: 'Experimental unreleased sample outerwear exploring exaggerated storm flaps and heavy waxed cotton construction.',
      category: 'outerwear',
      fit: 'oversized',
      fabricDetails: '100% British Waxed Cotton, 500 GSM',
      careInstructions: 'Sponge clean with cold water only',
      status: 'draft', // Testing draft status isolation!
      basePricePaise: 1699900, // ₹16,999
      costPricePaise: 680000,
      coverImage: '/uploads/jacket_sand.svg',
      cutoutImage: '/uploads/jacket_sand.svg',
      images: ['/uploads/jacket_sand.svg', '/uploads/jacket_charcoal.svg'],
      tags: ['draft', 'sample', 'experimental'],
      collections: [],
      isFeatured: false,
      isNewArrival: false,
      isBestseller: false,
      sortOrder: 13,
      garmentType: 'jacket',
      colors: [
        { name: 'Sand', hex: '#D6CEC2', key: 'sand' },
        { name: 'Charcoal', hex: '#232220', key: 'charcoal' },
      ],
      sizes: ['M', 'L'],
    },
  ];

  for (const pData of productsCatalog) {
    const { colors, sizes, garmentType, ...productFields } = pData;

    let product = await Product.findOne({ slug: productFields.slug });
    if (!product) {
      product = await Product.create(productFields);
      console.log(`  + Created product: ${product.title} (${product.slug})`);
    } else {
      Object.assign(product, productFields);
      await product.save();
    }

    // Create variants and inventory balances
    for (const color of colors) {
      for (const size of sizes) {
        const skuSlug = product.slug.split('-').map(s => s[0]).join('').toUpperCase();
        const colorCode = color.key.substring(0, 3).toUpperCase();
        const sku = `FRM-${skuSlug}-${colorCode}-${size}`;

        const cutoutFile = `/uploads/${garmentType}_${color.key}.svg`;

        let variant = await ProductVariant.findOne({ sku });
        if (!variant) {
          variant = await ProductVariant.create({
            product: product._id,
            sku,
            size,
            colorName: color.name,
            colorHex: color.hex,
            pricePaise: product.basePricePaise,
            images: [cutoutFile],
            cutoutImage: cutoutFile,
          });
        }

        // Inventory balance with varied stock levels
        let onHand = 15;
        if (size === 'XS') onHand = 2; // Low stock demo!
        if (size === 'XXL') onHand = 0; // Out of stock demo!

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
            lowStockThreshold: 5,
          });

          await InventoryMovement.create({
            variant: variant._id,
            sku,
            quantity: onHand,
            movementType: 'INITIAL_LOAD',
            actorRole: 'SYSTEM',
            reason: 'Development catalog initial seed load',
            onHandAfter: onHand,
            reservedAfter: 0,
            committedAfter: 0,
            unavailableAfter: 0,
          });
        }
      }
    }
  }

  // 4. Seed Discounts
  const discounts = [
    {
      code: 'WELCOME10',
      description: '10% off your initial order',
      discountType: 'percentage',
      value: 10,
      minOrderValuePaise: 100000, // ₹1,000 min order
      maxDiscountPaise: 100000, // ₹1,000 cap
      maxUsesTotal: 1000,
      maxUsesPerCustomer: 1,
      isActive: true,
    },
    {
      code: 'FORME500',
      description: 'Flat ₹500 discount on orders above ₹3,000',
      discountType: 'fixed',
      value: 50000, // ₹500
      minOrderValuePaise: 300000, // ₹3,000
      maxUsesTotal: 500,
      maxUsesPerCustomer: 2,
      isActive: true,
    },
  ];

  for (const d of discounts) {
    await Discount.updateOne({ code: d.code }, { $set: d }, { upsert: true });
  }
  console.log('✓ Promotional discounts seeded (WELCOME10, FORME500)');

  console.log('====================================================');
  console.log('Database Seeding Complete!');
  console.log('====================================================');
}

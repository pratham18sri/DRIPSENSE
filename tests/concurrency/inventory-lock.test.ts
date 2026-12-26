import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import { connectToDatabase, disconnectDatabase } from '../../server/src/utils/db.js';
import { InventoryService } from '../../server/src/services/InventoryService.js';
import { Product, ProductVariant, InventoryBalance, Category } from '../../server/src/models/index.js';

describe('Concurrency & ACID Multi-Document Inventory Locking Test', () => {
  let variantId: string;
  let categoryId: string;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectToDatabase();

    // Ensure category exists
    let cat = await Category.findOne();
    if (!cat) {
      cat = await Category.create({ name: 'Limited Drops', slug: 'limited-drops' });
    }
    categoryId = cat._id.toString();

    // Create an exclusive limited-edition garment for testing race conditions
    const product = await Product.create({
      title: 'Ultra-Rare Experimental Parka',
      slug: `experimental-parka-${Date.now()}`,
      description: 'Single piece archive prototype.',
      category: categoryId,
      basePricePaise: 1500000, // ₹15,000
      status: 'active',
      coverImage: '/storage/uploads/cutout-jacket-sand.svg',
      galleryImages: ['/storage/uploads/cutout-jacket-sand.svg'],
    });

    const variant = await ProductVariant.create({
      product: product._id,
      sku: `CONCURRENCY-TEST-${Date.now()}`,
      size: 'M',
      colorName: 'Charcoal',
      colorHex: '#181818',
      pricePaise: 1500000,
      weightGrams: 900,
      status: 'active',
    });

    variantId = variant._id.toString();

    // Set stock balance to EXACTLY 1 unit
    await InventoryBalance.create({
      variant: variant._id,
      sku: variant.sku,
      product: product._id,
      onHand: 1,
      reserved: 0,
      committed: 0,
      unavailable: 0,
      lowStockThreshold: 1,
    });
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('prevents overselling when 2 customers attempt to reserve the last remaining unit concurrently', async () => {
    const reservationA = InventoryService.reserveStock({
      items: [{ variantId, quantity: 1 }],
      referenceId: `CART-USER-A-${Date.now()}`,
      referenceType: 'cart',
      ttlMinutes: 15,
    });

    const reservationB = InventoryService.reserveStock({
      items: [{ variantId, quantity: 1 }],
      referenceId: `CART-USER-B-${Date.now()}`,
      referenceType: 'cart',
      ttlMinutes: 15,
    });

    // Execute concurrently
    const results = await Promise.allSettled([reservationA, reservationB]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    console.log(`Concurrent reservation test result: ${fulfilled.length} succeeded, ${rejected.length} rejected.`);

    // Exactly one must succeed, and exactly one must fail due to stock depletion or write conflict
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);

    const failureReason = (rejected[0] as PromiseRejectedResult).reason;
    expect(failureReason.message).toMatch(/Insufficient available stock|Write conflict/i);

    // Verify database state: onHand = 1, reserved = 1, available = 0
    const balance = await InventoryBalance.findOne({ variant: variantId });
    expect(balance).toBeDefined();
    expect(balance!.onHand).toBe(1);
    expect(balance!.reserved).toBe(1);
    const available = balance!.onHand - balance!.reserved - balance!.committed - balance!.unavailable;
    expect(available).toBe(0);
  });
});

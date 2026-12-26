import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../server/src/index.js';
import { connectToDatabase, disconnectDatabase } from '../../server/src/utils/db.js';
import {
  Product,
  ProductVariant,
  InventoryBalance,
  InventoryMovement,
  Discount,
  DiscountRedemption,
  User,
  Cart,
  Order,
  OrderEvent,
  Payment,
  PaymentAttempt,
  Shipment,
  CommunicationLog,
} from '../../server/src/models/index.js';

describe('Drip Sense API Integration Suite', () => {
  let customerAgent: any;
  let ownerAgent: any;
  let testProductId: any;
  let testDraftProductId: any;
  let testDraftVariantId: string;
  let testVariantId: string;
  let testDiscountId: any;
  let testOrderReference: string;
  let testCartId: string;
  let testCustomerId: string;
  let tempCustomerEmail: string;
  const runStamp = Date.now();
  const testSlug = `vitest-temp-tee-${runStamp}`;
  const testDraftSlug = `vitest-temp-draft-${runStamp}`;
  const testCouponCode = `TESTDS${String(runStamp).slice(-5)}`;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectToDatabase();
    customerAgent = request.agent(app);
    ownerAgent = request.agent(app);
    tempCustomerEmail = `test.shopper.${runStamp}@example.com`;

    // Seed temporary isolated active product (kept out of demo flag so public endpoints see it)
    const activeProd = await Product.create({
      title: `Vitest Integration Tee ${runStamp}`,
      slug: testSlug,
      description: 'Temporary integration test garment',
      category: 't-shirts',
      status: 'active',
      basePricePaise: 199900,
      images: ['/uploads/articles/drip-sense-black-spine-tee/01-front.webp'],
      coverImage: '/uploads/articles/drip-sense-black-spine-tee/01-front.webp',
      isDemoData: false,
      wardrobeEligible: false,
    });
    testProductId = activeProd._id;

    const activeVar = await ProductVariant.create({
      product: activeProd._id,
      sku: `VITEST-ACTIVE-${runStamp}`,
      size: 'M',
      colorName: 'Obsidian Black',
      colorHex: '#101010',
      pricePaise: 199900,
      images: ['/uploads/articles/drip-sense-black-spine-tee/01-front.webp'],
    });
    testVariantId = activeVar._id.toString();

    await InventoryBalance.create({
      variant: activeVar._id,
      product: activeProd._id,
      sku: activeVar.sku,
      onHand: 50,
      reserved: 0,
      committed: 0,
      unavailable: 0,
      lowStockThreshold: 5,
    });

    // Seed a temporary draft product with 0 price to verify draft purchase protection
    const draftProd = await Product.create({
      title: `Vitest Draft Item ${runStamp}`,
      slug: testDraftSlug,
      description: 'Temporary unpublished draft test garment',
      category: 't-shirts',
      status: 'draft',
      basePricePaise: 0,
      images: ['/uploads/articles/drip-sense-black-spine-tee/01-front.webp'],
      coverImage: '/uploads/articles/drip-sense-black-spine-tee/01-front.webp',
      isDemoData: false,
    });
    testDraftProductId = draftProd._id;

    const draftVar = await ProductVariant.create({
      product: draftProd._id,
      sku: `VITEST-DRAFT-${runStamp}`,
      size: 'M',
      colorName: 'Charcoal',
      colorHex: '#222222',
    });
    testDraftVariantId = draftVar._id.toString();

    const disc = await Discount.create({
      code: testCouponCode,
      description: 'Temporary integration coupon',
      discountType: 'percentage',
      value: 10,
      minOrderValuePaise: 50000,
      maxUsesPerCustomer: 2,
      isActive: true,
    });
    testDiscountId = disc._id;
  });

  afterAll(async () => {
    const prodIds = [testProductId, testDraftProductId].filter(Boolean);
    const varIds = [testVariantId, testDraftVariantId].filter(Boolean);

    await Promise.all([
      InventoryBalance.deleteMany({ product: { $in: prodIds } }),
      InventoryMovement.deleteMany({ variant: { $in: varIds } }),
      ProductVariant.deleteMany({ product: { $in: prodIds } }),
      Product.deleteMany({ _id: { $in: prodIds } }),
      Discount.deleteMany({ _id: testDiscountId }),
      DiscountRedemption.deleteMany({ code: testCouponCode }),
      Cart.deleteMany({ $or: [{ _id: testCartId }, { customerId: testCustomerId }] }),
      CommunicationLog.deleteMany({ orderReference: testOrderReference }),
      Shipment.deleteMany({ orderReference: testOrderReference }),
      PaymentAttempt.deleteMany({ orderReference: testOrderReference }),
      Payment.deleteMany({ orderReference: testOrderReference }),
      OrderEvent.deleteMany({ orderReference: testOrderReference }),
      Order.deleteMany({ orderReference: testOrderReference }),
      User.deleteMany({ email: tempCustomerEmail }),
    ]);

    await disconnectDatabase();
  });

  describe('1. Public Catalogue, Categories & Draft/Demo Isolation', () => {
    it('GET /api/categories returns 200 with real categories', async () => {
      const res = await request(app).get('/api/categories');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.categories)).toBe(true);
      expect(res.body.categories.length).toBeGreaterThan(0);
    });

    it('GET /api/products returns active non-demo products and excludes drafts & archived demo data', async () => {
      const res = await request(app).get('/api/products?limit=50');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.products)).toBe(true);

      const slugs = res.body.products.map((p: any) => p.slug);
      expect(slugs).toContain(testSlug);
      expect(slugs).not.toContain(testDraftSlug);
      expect(res.body.products.every((p: any) => p.status === 'active' && !p.isDemoData)).toBe(true);
    });

    it('GET /api/products/:slug blocks unpublished drafts and returns active product details', async () => {
      const draftRes = await request(app).get(`/api/products/${testDraftSlug}`);
      expect(draftRes.status).toBe(404);

      const res = await request(app).get(`/api/products/${testSlug}`);
      expect(res.status).toBe(200);
      expect(res.body.product.title).toContain('Vitest Integration Tee');
      expect(res.body.product.basePricePaise).toBe(199900);
    });
  });

  describe('2. Customer Registration & Authentication', () => {
    it('POST /api/auth/register creates a new customer and sets session cookie', async () => {
      const res = await customerAgent.post('/api/auth/register').send({
        name: 'Kabir Varma',
        email: tempCustomerEmail,
        password: 'SecureCustomerPass123!',
        confirmPassword: 'SecureCustomerPass123!',
        agreeTerms: true,
      });

      expect(res.status).toBe(201);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe(tempCustomerEmail);
      expect(res.body.user.role).toBe('CUSTOMER');
      testCustomerId = res.body.user._id || res.body.user.id;
    });

    it('GET /api/auth/me returns active customer session', async () => {
      const res = await customerAgent.get('/api/auth/me');
      expect(res.status).toBe(200);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe(tempCustomerEmail);
    });
  });

  describe('3. Cart, Draft Rejection & Discount Code Operations', () => {
    it('POST /api/cart/items rejects unpublished draft products', async () => {
      const res = await customerAgent.post('/api/cart/items').send({
        variantId: testDraftVariantId,
        quantity: 1,
      });
      expect(res.status).toBe(400);
    });

    it('POST /api/cart/items adds active garment variant to customer cart', async () => {
      const res = await customerAgent.post('/api/cart/items').send({
        variantId: testVariantId,
        quantity: 1,
      });

      expect(res.status).toBe(200);
      expect(res.body.cart).toBeDefined();
      expect(res.body.cart.items.length).toBeGreaterThan(0);
      expect(res.body.cart.subtotalPaise).toBe(199900);
      testCartId = res.body.cart._id;
    });

    it('POST /api/cart/coupon applies promotional discount and computes total', async () => {
      const res = await customerAgent.post('/api/cart/coupon').send({
        code: testCouponCode,
      });

      expect(res.status).toBe(200);
      expect(res.body.cart.discountCode).toBe(testCouponCode);
      expect(res.body.cart.discountPaise).toBeGreaterThan(0);

      const cartRes = await customerAgent.get('/api/cart');
      expect(cartRes.status).toBe(200);
      expect(cartRes.body.cart.totalPaise).toBe(
        cartRes.body.cart.subtotalPaise - cartRes.body.cart.discountPaise + cartRes.body.cart.shippingPaise
      );
    });
  });

  describe('4. Checkout, Inventory Reservation & Payment Simulation', () => {
    it('POST /api/checkout/initiate reserves stock and creates order with payment intent', async () => {
      const res = await customerAgent.post('/api/checkout/initiate').send({
        customerName: 'Kabir Varma',
        customerEmail: tempCustomerEmail,
        customerPhone: '+919876543210',
        shippingAddress: {
          fullName: 'Kabir Varma',
          phone: '+919876543210',
          addressLine1: 'Flat 402, Sector 14',
          addressLine2: 'Hisar',
          city: 'Hisar',
          state: 'Haryana',
          postalCode: '125001',
          country: 'India',
        },
        deliveryOption: 'standard',
        couponCode: testCouponCode,
      });

      expect(res.status).toBe(201);
      expect(res.body.order).toBeDefined();
      testOrderReference = res.body.order.orderReference;
      expect(testOrderReference).toMatch(/^(FRM|DS)-/);
    });

    it('POST /api/payments/simulate captures simulated payment', async () => {
      const res = await customerAgent.post('/api/payments/simulate').send({
        orderReference: testOrderReference,
        outcome: 'success',
        cartId: testCartId,
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.order.orderStatus).toBe('confirmed');
    });

    it('GET /api/orders/:reference returns confirmed order for customer', async () => {
      const res = await customerAgent.get(`/api/orders/${testOrderReference}?email=${encodeURIComponent(tempCustomerEmail)}`);
      expect(res.status).toBe(200);
      expect(res.body.order.orderReference).toBe(testOrderReference);
      expect(res.body.order.orderStatus).toBe('confirmed');
      expect(res.body.order.paymentStatus).toBe('captured');
    });
  });

  describe('5. Owner Console, Demo Data Isolation & Account Controls', () => {
    it('POST /api/owner/auth/login authenticates Drip sense owner', async () => {
      const res = await ownerAgent.post('/api/owner/auth/login').send({
        email: 'dripsense@gmail.com',
        password: 'PPS123@',
      });

      expect(res.status).toBe(200);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.role).toBe('OWNER');
    });

    it('GET /api/owner/analytics/overview excludes tagged demo orders and reports draft count', async () => {
      const res = await ownerAgent.get('/api/owner/analytics/overview');
      expect(res.status).toBe(200);
      expect(res.body.totalOrders).toBeGreaterThanOrEqual(1);
      expect(res.body.draftProductsCount).toBeGreaterThanOrEqual(1);
      expect(res.body.demoOrdersCount).toBeGreaterThanOrEqual(0);
    });

    it('POST /api/owner/orders/:reference/ship & /deliver update fulfilment status cleanly', async () => {
      const shipRes = await ownerAgent
        .post(`/api/owner/orders/${testOrderReference}/ship`)
        .send({
          courierName: 'BlueDart Express',
          trackingNumber: 'BLUEDART-893019',
          trackingUrl: `https://track.bluedart.com/track?ref=${testOrderReference}`,
        });

      expect(shipRes.status).toBe(200);
      expect(shipRes.body.shipment.trackingNumber).toBe('BLUEDART-893019');

      const waRes = await ownerAgent
        .post(`/api/owner/orders/${testOrderReference}/whatsapp-draft`)
        .send({ templateType: 'tracking' });
      expect(waRes.status).toBe(200);
      expect(waRes.body.waUrl).toContain('https://wa.me/');

      const delivRes = await ownerAgent.post(`/api/owner/orders/${testOrderReference}/deliver`);
      expect(delivRes.status).toBe(200);
      expect(delivRes.body.order.fulfilmentStatus).toBe('delivered');
    });

    it('POST /api/owner/customers/:id/block revokes session and blocks customer actions', async () => {
      const blockRes = await ownerAgent
        .post(`/api/owner/customers/${testCustomerId}/block`)
        .send({ reason: 'Integration test block check' });
      expect(blockRes.status).toBe(200);

      const meRes = await customerAgent.get('/api/auth/me');
      expect(meRes.status).toBe(200);
      expect(meRes.body.user).toBeNull();

      const protectedRes = await customerAgent.get('/api/orders/my-orders');
      expect([401, 403]).toContain(protectedRes.status);

      const loginBlocked = await customerAgent.post('/api/auth/login').send({
        email: tempCustomerEmail,
        password: 'SecureCustomerPass123!',
      });
      expect(loginBlocked.status).toBe(401);
      expect(loginBlocked.body.error).toMatch(/suspended|blocked/i);

      const unblockRes = await ownerAgent.post(`/api/owner/customers/${testCustomerId}/unblock`);
      expect(unblockRes.status).toBe(200);
    });
  });
});

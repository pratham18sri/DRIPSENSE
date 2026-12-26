import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PricingService } from '../../server/src/services/PricingService.js';
import { Discount, StoreSettings } from '../../server/src/models/index.js';

vi.mock('../../server/src/models/index.js', () => ({
  Discount: {
    findOne: vi.fn(),
  },
  StoreSettings: {
    findOne: vi.fn(),
  },
}));

describe('PricingService - Unit Calculations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (StoreSettings.findOne as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        shippingRules: {
          standardRatePaise: 20000, // ₹200
          freeShippingThresholdPaise: 300000, // ₹3,000
          expressRatePaise: 45000, // ₹450
        },
        taxRules: {
          taxRatePercent: 12,
        },
      }),
    });
  });

  it('calculates subtotal correctly in integer paise', async () => {
    (Discount.findOne as any).mockResolvedValue(null);

    const result = await PricingService.calculateCartTotals({
      items: [
        { unitPricePaise: 249000, quantity: 2 }, // 2 x ₹2,490 = ₹4,980
        { unitPricePaise: 499000, quantity: 1 }, // 1 x ₹4,990
      ],
    });

    expect(result.subtotalPaise).toBe(249000 * 2 + 499000); // 997000 paise = ₹9,970
    // Subtotal ₹9,970 exceeds free shipping threshold (₹3,000)
    expect(result.shippingPaise).toBe(0);
    expect(result.discountPaise).toBe(0);
    expect(result.totalPaise).toBe(997000);
  });

  it('charges standard shipping when below threshold', async () => {
    (Discount.findOne as any).mockResolvedValue(null);

    const result = await PricingService.calculateCartTotals({
      items: [
        { unitPricePaise: 189000, quantity: 1 }, // ₹1,890 < ₹3,000 threshold
      ],
      deliveryOption: 'standard',
    });

    expect(result.subtotalPaise).toBe(189000);
    expect(result.shippingPaise).toBe(20000); // ₹200
    expect(result.totalPaise).toBe(189000 + 20000); // ₹2,090
  });

  it('correctly applies percentage coupon with max discount cap', async () => {
    (Discount.findOne as any).mockResolvedValue({
      code: 'WELCOME10',
      discountType: 'percentage',
      value: 10, // 10%
      maxDiscountPaise: 50000, // max ₹500
      minOrderValuePaise: 200000, // min ₹2,000
      isActive: true,
      usedCount: 0,
      maxUsesTotal: 100,
    });

    const result = await PricingService.calculateCartTotals({
      items: [
        { unitPricePaise: 600000, quantity: 1 }, // ₹6,000. 10% = ₹600, capped at ₹500
      ],
      couponCode: 'WELCOME10',
    });

    expect(result.discountCode).toBe('WELCOME10');
    expect(result.discountPaise).toBe(50000); // Capped at ₹500
    expect(result.subtotalPaise).toBe(600000);
    expect(result.totalPaise).toBe(600000 - 50000); // ₹5,500 (complimentary shipping)
  });

  it('correctly applies fixed amount coupon', async () => {
    (Discount.findOne as any).mockResolvedValue({
      code: 'FORME500',
      discountType: 'fixed_amount',
      value: 50000, // ₹500 off
      minOrderValuePaise: 250000, // min ₹2,500
      isActive: true,
      usedCount: 0,
    });

    const result = await PricingService.calculateCartTotals({
      items: [
        { unitPricePaise: 400000, quantity: 1 }, // ₹4,000
      ],
      couponCode: 'FORME500',
    });

    expect(result.discountCode).toBe('FORME500');
    expect(result.discountPaise).toBe(50000);
    expect(result.totalPaise).toBe(350000); // ₹3,500
  });

  it('rejects coupon if minimum order value is not met', async () => {
    (Discount.findOne as any).mockResolvedValue({
      code: 'VIP500',
      discountType: 'fixed_amount',
      value: 50000,
      minOrderValuePaise: 500000, // min ₹5,000 required
      isActive: true,
      usedCount: 0,
    });

    const result = await PricingService.calculateCartTotals({
      items: [{ unitPricePaise: 200000, quantity: 1 }], // ₹2,000 only
      couponCode: 'VIP500',
    });

    expect(result.discountCode).toBeUndefined();
    expect(result.discountPaise).toBe(0);
  });
});

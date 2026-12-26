import { Discount, DiscountRedemption, StoreSettings } from '../models/index.js';

export interface PriceCalculationResult {
  subtotalPaise: number;
  discountPaise: number;
  discountCode?: string;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
}

export class PricingService {
  static async calculateCartTotals(params: {
    items: { unitPricePaise: number; quantity: number; productId?: any; category?: string }[];
    couponCode?: string;
    deliveryOption?: 'standard' | 'express';
    customerId?: string;
    customerEmail?: string;
  }): Promise<PriceCalculationResult> {
    const subtotalPaise = params.items.reduce(
      (sum, item) => sum + item.unitPricePaise * item.quantity,
      0
    );

    let discountPaise = 0;
    let appliedCode: string | undefined = undefined;

    if (params.couponCode && params.couponCode.trim()) {
      const code = params.couponCode.toUpperCase().trim();
      const discount = await Discount.findOne({ code, isActive: true, isDemoData: { $ne: true } });

      if (discount) {
        const now = new Date();
        const isValidDate =
          (!discount.startDate || discount.startDate <= now) &&
          (!discount.endDate || discount.endDate >= now);

        const hasUsesLeft =
          discount.maxUsesTotal === undefined ||
          discount.maxUsesTotal === null ||
          Number(discount.usedCount || 0) < discount.maxUsesTotal;

        let withinCustomerLimit = true;
        if (discount.maxUsesPerCustomer && (params.customerId || params.customerEmail)) {
          const redQuery: any = { discountId: discount._id };
          if (params.customerId) redQuery.customerId = params.customerId;
          else if (params.customerEmail) redQuery.guestEmail = params.customerEmail.toLowerCase().trim();
          const custUses = await DiscountRedemption.countDocuments(redQuery);
          if (custUses >= discount.maxUsesPerCustomer) {
            withinCustomerLimit = false;
          }
        }

        // Determine eligible item subtotal if restricted to specific products or categories
        const hasProdFilter = discount.applicableProductIds && discount.applicableProductIds.length > 0;
        const hasCatFilter = discount.applicableCategories && discount.applicableCategories.length > 0;
        let eligibleSubtotalPaise = subtotalPaise;
        if (hasProdFilter || hasCatFilter) {
          const prodIdSet = new Set((discount.applicableProductIds || []).map((id) => id.toString()));
          const catSet = new Set((discount.applicableCategories || []).map((c) => c.toLowerCase()));
          eligibleSubtotalPaise = params.items.reduce((sum, it) => {
            const matchProd = hasProdFilter && it.productId && prodIdSet.has(it.productId.toString());
            const matchCat = hasCatFilter && it.category && catSet.has(it.category.toLowerCase());
            return matchProd || matchCat ? sum + it.unitPricePaise * it.quantity : sum;
          }, 0);
        }

        const meetsMin = eligibleSubtotalPaise >= (discount.minOrderValuePaise || 0) && eligibleSubtotalPaise > 0;

        if (isValidDate && meetsMin && hasUsesLeft && withinCustomerLimit) {
          appliedCode = discount.code;
          if (discount.discountType === 'percentage') {
            const rawDiscount = Math.round((eligibleSubtotalPaise * discount.value) / 100);
            discountPaise = discount.maxDiscountPaise
              ? Math.min(rawDiscount, discount.maxDiscountPaise)
              : rawDiscount;
          } else {
            discountPaise = Math.min(eligibleSubtotalPaise, discount.value);
          }
          discountPaise = Math.min(subtotalPaise, Math.max(0, discountPaise));
        }
      }
    }

    const settings = await StoreSettings.findOne().lean();
    const rules = settings?.shippingRules || {
      standardRatePaise: 15000,
      freeShippingThresholdPaise: 200000,
      expressRatePaise: 35000,
    };

    let shippingPaise = 0;
    if (params.deliveryOption === 'express') {
      shippingPaise = rules.expressRatePaise || 35000;
    } else {
      // Standard shipping is complimentary on orders meeting threshold
      if (subtotalPaise - discountPaise >= rules.freeShippingThresholdPaise) {
        shippingPaise = 0;
      } else {
        shippingPaise = rules.standardRatePaise;
      }
    }

    const taxPercent = settings?.taxRules?.taxRatePercent || 12;
    // When prices are inclusive of tax (Indian GST standard):
    const taxableAmount = Math.max(0, subtotalPaise - discountPaise);
    const taxPaise = Math.round(taxableAmount * (taxPercent / (100 + taxPercent)));

    const totalPaise = Math.max(0, subtotalPaise - discountPaise + shippingPaise);

    return {
      subtotalPaise,
      discountPaise,
      discountCode: appliedCode,
      shippingPaise,
      taxPaise,
      totalPaise,
    };
  }
}

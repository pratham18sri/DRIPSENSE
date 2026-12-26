import { Types } from 'mongoose';
import {
  Cart,
  ICart,
  Product,
  ProductVariant,
  InventoryBalance,
} from '../models/index.js';
import { PricingService } from './PricingService.js';

export class CartService {
  static async getOrCreateCart(params: {
    guestToken?: string;
    userId?: string;
  }): Promise<{ cart: any; guestToken: string }> {
    let cart: any = null;
    let guestToken = params.guestToken;

    if (params.userId) {
      cart = await Cart.findOne({ user: new Types.ObjectId(params.userId) });
      if (!cart && guestToken) {
        // Check if there is an existing guest cart to adopt
        cart = await Cart.findOne({ guestToken });
        if (cart) {
          cart.user = new Types.ObjectId(params.userId);
          cart.guestToken = undefined;
          await cart.save();
        }
      }
      if (!cart) {
        cart = await Cart.create({
          user: new Types.ObjectId(params.userId),
          items: [],
          lastActiveAt: new Date(),
        });
      }
    } else {
      if (guestToken) {
        cart = await Cart.findOne({ guestToken });
      }
      if (!cart) {
        guestToken = `gst_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
        cart = await Cart.create({
          guestToken,
          items: [],
          lastActiveAt: new Date(),
        });
      }
    }

    const enrichedCart = await this.enrichCart(cart);
    return { cart: enrichedCart, guestToken: guestToken || cart.guestToken };
  }

  static async addItem(params: {
    cartId: string;
    variantId: string;
    quantity: number;
  }): Promise<any> {
    const variant = await ProductVariant.findById(params.variantId);
    if (!variant) throw new Error('Product variant not found.');

    const product = await Product.findById(variant.product);
    if (!product || product.status !== 'active' || product.isDemoData || !product.basePricePaise || product.basePricePaise <= 0) {
      throw new Error('This product is currently unavailable for purchase.');
    }

    const cart = await Cart.findById(params.cartId);
    if (!cart) throw new Error('Cart not found.');

    const existingIndex = cart.items.findIndex(
      (i) => i.variant.toString() === params.variantId
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity = Math.min(
        10,
        cart.items[existingIndex].quantity + params.quantity
      );
    } else {
      cart.items.push({
        variant: variant._id,
        product: variant.product,
        quantity: Math.min(10, params.quantity),
        addedAt: new Date(),
      });
    }

    cart.lastActiveAt = new Date();
    await cart.save();

    return this.enrichCart(cart);
  }

  static async updateQuantity(params: {
    cartId: string;
    variantId: string;
    quantity: number;
  }): Promise<any> {
    const cart = await Cart.findById(params.cartId);
    if (!cart) throw new Error('Cart not found.');

    if (params.quantity <= 0) {
      cart.items = cart.items.filter((i) => i.variant.toString() !== params.variantId);
    } else {
      const item = cart.items.find((i) => i.variant.toString() === params.variantId);
      if (item) {
        item.quantity = Math.min(10, params.quantity);
      }
    }

    cart.lastActiveAt = new Date();
    await cart.save();

    return this.enrichCart(cart);
  }

  static async removeItem(cartId: string, variantId: string): Promise<any> {
    return this.updateQuantity({ cartId, variantId, quantity: 0 });
  }

  static async applyCoupon(cartId: string, couponCode?: string): Promise<any> {
    const cart = await Cart.findById(cartId);
    if (!cart) throw new Error('Cart not found.');

    cart.couponCode = couponCode ? couponCode.toUpperCase().trim() : undefined;
    await cart.save();

    return this.enrichCart(cart);
  }

  static async clearCart(cartId: string): Promise<any> {
    const cart = await Cart.findById(cartId);
    if (!cart) throw new Error('Cart not found.');

    cart.items = [];
    cart.couponCode = undefined;
    await cart.save();

    return this.enrichCart(cart);
  }

  static async mergeGuestCart(guestToken: string, userId: string): Promise<any> {
    const guestCart = await Cart.findOne({ guestToken });
    if (!guestCart || guestCart.items.length === 0) {
      return this.getOrCreateCart({ userId });
    }

    let userCart = await Cart.findOne({ user: new Types.ObjectId(userId) });
    if (!userCart) {
      guestCart.user = new Types.ObjectId(userId);
      guestCart.guestToken = undefined;
      await guestCart.save();
      return this.enrichCart(guestCart);
    }

    // Merge items into userCart
    for (const gItem of guestCart.items) {
      const existing = userCart.items.find(
        (i) => i.variant.toString() === gItem.variant.toString()
      );
      if (existing) {
        existing.quantity = Math.min(10, existing.quantity + gItem.quantity);
      } else {
        userCart.items.push(gItem);
      }
    }

    await Cart.findByIdAndDelete(guestCart._id);
    await userCart.save();

    return this.enrichCart(userCart);
  }

  private static async enrichCart(cartDoc: ICart): Promise<any> {
    const variantIds = cartDoc.items.map((i) => i.variant);
    const [variants, balances, products] = await Promise.all([
      ProductVariant.find({ _id: { $in: variantIds } }).lean(),
      InventoryBalance.find({ variant: { $in: variantIds } }).lean(),
      Product.find({ _id: { $in: cartDoc.items.map((i) => i.product) } }).lean(),
    ]);

    const variantMap = new Map<string, any>(variants.map((v) => [v._id.toString(), v]));
    const productMap = new Map<string, any>(products.map((p) => [p._id.toString(), p]));
    const balanceMap = new Map<string, any>(
      balances.map((b) => [
        b.variant.toString(),
        Math.max(0, b.onHand - b.reserved - b.committed - b.unavailable),
      ])
    );

    const enrichedItems: any[] = [];
    let hasUnavailableItems = false;

    for (const item of cartDoc.items) {
      const v = variantMap.get(item.variant.toString());
      const p = productMap.get(item.product.toString());
      if (!v || !p) {
        hasUnavailableItems = true;
        enrichedItems.push({
          variantId: item.variant.toString(),
          productId: item.product.toString(),
          quantity: item.quantity,
          title: 'Archived Garment',
          slug: '',
          size: '—',
          colorName: '—',
          colorHex: '#101010',
          unitPricePaise: 0,
          image: '',
          availableStock: 0,
          isUnavailable: true,
          unavailableReason: 'This item is no longer available. Please remove it from your bag.',
        });
        continue;
      }

      const isProductActive = p.status === 'active' && !p.isDemoData && p.basePricePaise > 0;
      const unitPricePaise = v.pricePaise || p.basePricePaise;
      const availableStock = balanceMap.get(v._id.toString()) || 0;

      if (!isProductActive) {
        hasUnavailableItems = true;
      }

      enrichedItems.push({
        variantId: v._id.toString(),
        productId: p._id.toString(),
        quantity: item.quantity,
        title: p.title,
        slug: p.slug,
        size: v.size,
        colorName: v.colorName,
        colorHex: v.colorHex,
        unitPricePaise,
        image: v.images?.[0] || p.coverImage,
        cutoutImage: v.cutoutImage || p.cutoutImage,
        availableStock,
        isUnavailable: !isProductActive || availableStock <= 0,
        unavailableReason: !isProductActive
          ? 'This item has been archived and is no longer available. Please remove it.'
          : availableStock <= 0
          ? 'Out of stock. Please remove or adjust quantity.'
          : undefined,
      });
    }

    const purchasableItems = enrichedItems.filter((i) => !i.isUnavailable);
    const totals = await PricingService.calculateCartTotals({
      items: purchasableItems,
      couponCode: cartDoc.couponCode,
      customerId: cartDoc.user?.toString(),
    });

    const itemCount = enrichedItems.reduce((sum, item) => sum + item.quantity, 0);

    return {
      _id: cartDoc._id.toString(),
      items: enrichedItems,
      hasUnavailableItems,
      couponCode: cartDoc.couponCode,
      discountCode: totals.discountCode || cartDoc.couponCode,
      subtotalPaise: totals.subtotalPaise,
      discountPaise: totals.discountPaise,
      shippingPaise: totals.shippingPaise,
      taxPaise: totals.taxPaise,
      totalPaise: totals.totalPaise,
      itemCount,
    };
  }
}

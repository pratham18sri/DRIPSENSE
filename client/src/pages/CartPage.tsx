import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { formatINR } from '../lib/api.js';
import { EditorialSectionTitle } from '../components/EditorialSectionTitle.js';

export const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeItem, applyCoupon, removeCoupon } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const navigate = useNavigate();

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponError('');
    try {
      await applyCoupon(couponInput);
      setCouponInput('');
    } catch (err: any) {
      setCouponError(err.message || 'Invalid promotional code');
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-raw-bg pt-28 pb-20 px-4 text-center max-w-xl mx-auto">
        <div className="border border-raw-border bg-raw-surface p-12 space-y-5">
          <ShoppingBag className="w-12 h-12 text-raw-muted stroke-1 mx-auto" />
          <h2 className="font-display font-black text-2xl uppercase text-raw-cream">
            YOUR BAG IS CURRENTLY EMPTY
          </h2>
          <p className="font-mono text-xs text-raw-muted uppercase tracking-wider">
            Explore our architectural silhouettes and core essentials.
          </p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3.5 bg-raw-accent text-white font-display font-bold text-sm tracking-wider uppercase hover:bg-raw-accentHover transition-colors"
          >
            DISCOVER THE ATELIER
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-raw-bg pt-24 pb-20 px-4 md:px-8 text-raw-cream max-w-7xl mx-auto">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-raw-muted hover:text-raw-accent transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>CONTINUE SHOPPING</span>
      </Link>

      <EditorialSectionTitle italicPrefix="your" title="SHOPPING BAG" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-8">
        {/* Items List (Left Col 8) */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.variantId}
              className="p-4 bg-raw-surface border border-raw-border flex gap-4 md:gap-6 items-center justify-between"
            >
              <div className="w-20 h-20 md:w-24 md:h-24 bg-raw-bg border border-raw-border p-2 flex-shrink-0 flex items-center justify-center">
                <img
                  src={item.cutoutImage || item.image}
                  alt={item.title}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <Link
                  to={`/products/${item.slug}`}
                  className="font-display font-bold text-base md:text-lg uppercase text-raw-cream hover:text-raw-accent transition-colors block truncate"
                >
                  {item.title}
                </Link>
                <div className="font-mono text-xs text-raw-muted">
                  <span>SIZE: {item.size}</span>
                  {item.colorName && <span className="ml-2">· {item.colorName}</span>}
                </div>
                {item.isUnavailable && (
                  <p className="text-xs text-raw-accent font-medium">
                    {item.unavailableReason || 'This item is no longer available. Please remove it.'}
                  </p>
                )}
                <div className="font-mono text-xs text-raw-cream font-bold md:hidden">
                  {formatINR(item.unitPricePaise * item.quantity)}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center border border-raw-border bg-raw-bg">
                  <button
                    onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                    className="p-1.5 text-raw-muted hover:text-raw-accent"
                    aria-label="Decrease"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-xs px-2.5 font-bold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                    className="p-1.5 text-raw-muted hover:text-raw-accent"
                    aria-label="Increase"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="hidden md:block font-mono text-sm font-bold text-raw-accent min-w-[80px] text-right">
                  {formatINR(item.unitPricePaise * item.quantity)}
                </span>

                <button
                  onClick={() => removeItem(item.variantId)}
                  className="p-1 text-raw-muted hover:text-raw-accent transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card (Right Col 4) */}
        <div className="lg:col-span-4 bg-raw-surface border border-raw-border p-6 space-y-6 h-fit">
          <h3 className="font-display font-bold text-xl uppercase tracking-wider text-raw-cream border-b border-raw-border pb-3">
            ORDER SUMMARY
          </h3>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between text-raw-muted">
              <span>ITEMS SUBTOTAL</span>
              <span className="text-raw-cream font-bold">{formatINR(cart.subtotalPaise)}</span>
            </div>

            {cart.discountPaise > 0 && (
              <div className="flex justify-between text-raw-accent">
                <span>PROMO DISCOUNT ({cart.couponCode})</span>
                <span>-{formatINR(cart.discountPaise)}</span>
              </div>
            )}

            <div className="flex justify-between text-raw-muted">
              <span>STANDARD SHIPPING</span>
              <span className="text-raw-cream">
                {cart.shippingPaise === 0 ? 'COMPLIMENTARY' : formatINR(cart.shippingPaise)}
              </span>
            </div>

            <div className="flex justify-between text-raw-muted">
              <span>ESTIMATED GST (INCL.)</span>
              <span className="text-raw-cream">{formatINR(cart.taxPaise)}</span>
            </div>

            <div className="flex justify-between text-sm font-bold border-t border-raw-border pt-4 text-raw-cream">
              <span>TOTAL (INR)</span>
              <span className="text-raw-accent text-base">{formatINR(cart.totalPaise)}</span>
            </div>
          </div>

          {/* Coupon Code Input */}
          <form onSubmit={handleApplyCoupon} className="space-y-2 pt-2 border-t border-raw-border/50">
            <span className="font-mono text-[11px] text-raw-muted uppercase tracking-wider block">
              HAVE A PROMO CODE? (TRY WELCOME10)
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="PROMO CODE"
                className="flex-1 px-3 py-2 bg-raw-bg border border-raw-border font-mono text-xs uppercase text-raw-cream focus:outline-none focus:border-raw-accent"
              />
              <button
                type="submit"
                className="px-4 py-2 border border-raw-cream text-raw-cream font-mono text-xs uppercase tracking-wider hover:bg-raw-cream hover:text-black transition-colors"
              >
                APPLY
              </button>
            </div>
            {cart.couponCode && (
              <div className="flex items-center justify-between font-mono text-[11px] text-green-400">
                <span>Code {cart.couponCode} applied</span>
                <button type="button" onClick={removeCoupon} className="text-raw-accent hover:underline">
                  Remove
                </button>
              </div>
            )}
            {couponError && <p className="font-mono text-[11px] text-raw-accent">{couponError}</p>}
          </form>

          {/* Proceed to Checkout CTA */}
          <button
            disabled={cart.hasUnavailableItems}
            onClick={() => navigate('/checkout')}
            className="w-full py-4 bg-raw-accent hover:bg-raw-accentHover disabled:bg-raw-border disabled:text-raw-muted text-white font-condensed font-bold text-sm tracking-widest uppercase transition-colors shadow-2xl block text-center"
          >
            {cart.hasUnavailableItems ? 'REMOVE UNAVAILABLE ITEMS FIRST' : 'PROCEED TO CHECKOUT'}
          </button>
        </div>
      </div>
    </div>
  );
};

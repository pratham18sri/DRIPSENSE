import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { formatINR } from '../lib/api.js';

export const CartDrawer: React.FC = () => {
  const { cart, isCartOpen, closeCart, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const savedScrollYRef = React.useRef<number>(0);

  useEffect(() => {
    if (!isCartOpen) return;

    savedScrollYRef.current = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollYRef.current}px`;
    document.body.style.width = '100%';

    window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCart();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' as ScrollBehavior });
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <aside className="w-screen max-w-[420px] h-[100dvh] bg-raw-bg border-l border-raw-border flex flex-col justify-between shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 pt-[max(1rem,env(safe-area-inset-top))] border-b border-raw-border">
            <h2 className="font-display font-bold text-base tracking-wider uppercase flex items-center gap-2 text-raw-cream">
              <span>YOUR BAG</span>
              {cart && cart.itemCount > 0 && (
                <span className="text-raw-accent font-mono font-bold">({cart.itemCount})</span>
              )}
            </h2>
            <button
              ref={closeBtnRef}
              onClick={closeCart}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-raw-muted hover:text-raw-accent transition-colors"
              aria-label="Close Shopping Bag"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {!cart || cart.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <ShoppingBag className="w-12 h-12 text-raw-muted stroke-1" />
                <p className="font-mono text-xs uppercase tracking-widest text-raw-muted">
                  Your bag is currently empty.
                </p>
                <Link
                  to="/shop"
                  onClick={closeCart}
                  className="px-6 py-2.5 border border-raw-cream font-mono text-xs uppercase tracking-wider text-raw-cream hover:bg-raw-cream hover:text-black transition-colors"
                >
                  EXPLORE CATALOG
                </Link>
              </div>
            ) : (
              cart.items.map((item, idx) => (
                <div
                  key={`${item.variantId}-${idx}`}
                  className="flex gap-4 pb-6 border-b border-raw-border/40 group"
                >
                  {/* Item Image */}
                  <div className="w-20 h-20 bg-raw-surface border border-raw-border p-2 flex-shrink-0">
                    <img
                      src={item.cutoutImage || item.image}
                      alt={item.title}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Item Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <Link
                          to={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="font-display font-bold text-sm uppercase text-raw-cream hover:text-raw-accent transition-colors line-clamp-1"
                        >
                          {item.title}
                        </Link>
                        <button
                          onClick={() => removeItem(item.variantId)}
                          className="text-raw-muted hover:text-raw-accent transition-colors p-0.5 ml-2"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="font-mono text-xs text-raw-muted mt-0.5">
                        <span>SIZE: {item.size}</span>
                        {item.colorName && <span className="ml-2">· {item.colorName}</span>}
                      </div>
                      {item.isUnavailable && (
                        <p className="text-xs text-raw-accent mt-1">
                          {item.unavailableReason || 'Unavailable. Please remove this item.'}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-raw-border bg-raw-surface">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="px-2 py-1 text-raw-muted hover:text-raw-accent transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono text-xs px-2 text-raw-cream">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="px-2 py-1 text-raw-muted hover:text-raw-accent transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Price */}
                      <span className="font-mono text-xs font-bold text-raw-accent">
                        {formatINR(item.unitPricePaise * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Action */}
          {cart && cart.items.length > 0 && (
            <div className="p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] border-t border-raw-border bg-raw-surface space-y-4">
              <div className="flex justify-between items-baseline font-mono text-xs">
                <span className="text-raw-muted uppercase tracking-wider">SUBTOTAL</span>
                <span className="font-bold text-sm text-raw-accent">
                  {formatINR(cart.subtotalPaise)}
                </span>
              </div>

              {cart.discountPaise > 0 && (
                <div className="flex justify-between items-baseline font-mono text-xs text-raw-accent">
                  <span>DISCOUNT</span>
                  <span>-{formatINR(cart.discountPaise)}</span>
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-2">
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="w-full min-h-[44px] flex items-center justify-center py-2.5 border border-raw-border text-raw-cream font-mono text-xs uppercase tracking-wider hover:border-raw-cream transition-colors"
                >
                  VIEW BAG
                </Link>

                <button
                  disabled={cart.hasUnavailableItems}
                  onClick={() => {
                    closeCart();
                    navigate('/checkout');
                  }}
                  className="w-full min-h-[48px] py-3 bg-raw-accent hover:bg-raw-accentHover disabled:bg-raw-border disabled:text-raw-muted text-white font-condensed font-bold text-sm tracking-wider uppercase transition-colors shadow-lg"
                >
                  {cart.hasUnavailableItems ? 'REMOVE UNAVAILABLE ITEMS FIRST' : 'CHECKOUT'}
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { apiRequest } from '../lib/api.js';

export interface CartItem {
  variantId: string;
  productId: string;
  quantity: number;
  title: string;
  slug: string;
  size: string;
  colorName: string;
  colorHex: string;
  unitPricePaise: number;
  image: string;
  cutoutImage?: string;
  availableStock: number;
  isUnavailable?: boolean;
  unavailableReason?: string;
}

export interface Cart {
  _id: string;
  items: CartItem[];
  hasUnavailableItems?: boolean;
  couponCode?: string;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  itemCount: number;
}

export interface FlyToBagOptions {
  imageUrl?: string;
  sourceEl?: HTMLElement | null;
  productTitle?: string;
  size?: string;
  skipFlyAnimation?: boolean;
}

interface CartContextType {
  cart: Cart | null;
  isLoading: boolean;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  bagPulseKey: number;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (variantId: string, quantity?: number, flyOptions?: FlyToBagOptions) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  refreshCart: () => Promise<void>;
  triggerBagPulse: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function isRectVisibleInViewport(rect: DOMRect): boolean {
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.top < window.innerHeight &&
    rect.right > 0 &&
    rect.left < window.innerWidth
  );
}

function findVisibleBagTarget(): HTMLElement | null {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>('[data-brand-bag-target="true"]')
  );
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (!isRectVisibleInViewport(rect)) continue;
    // Check if an opaque modal covers the visible bag button
    const cx = Math.min(window.innerWidth - 2, Math.max(2, rect.left + rect.width / 2));
    const cy = Math.min(window.innerHeight - 2, Math.max(2, rect.top + rect.height / 2));
    const topEl = document.elementFromPoint(cx, cy);
    if (topEl && (el.contains(topEl) || topEl === el)) {
      return el;
    }
  }
  return null;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [bagPulseKey, setBagPulseKey] = useState(0);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const activeTimelinesRef = useRef<Set<gsap.core.Timeline>>(new Set());
  const pendingPulseOnClearRef = useRef(false);

  const cleanupAnimations = useCallback(() => {
    activeTimelinesRef.current.forEach((tl) => tl.kill());
    activeTimelinesRef.current.clear();
    if (overlayRef.current) {
      overlayRef.current.innerHTML = '';
    }
  }, []);

  // Cancel any in-flight flying animation on route change or viewport orientation/resize change
  useEffect(() => {
    cleanupAnimations();
  }, [location.pathname, cleanupAnimations]);

  useEffect(() => {
    const onResize = () => cleanupAnimations();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      cleanupAnimations();
    };
  }, [cleanupAnimations]);

  const refreshCart = async () => {
    try {
      const data = await apiRequest<{ cart: Cart }>('/cart');
      setCart(data.cart);
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, []);

  const triggerBagPulse = useCallback(() => {
    setBagPulseKey((k) => k + 1);
  }, []);

  // Pulse bag once an obscured modal closes and the bag becomes visible again
  useEffect(() => {
    if (!pendingPulseOnClearRef.current) return;
    const timer = window.setInterval(() => {
      if (findVisibleBagTarget()) {
        pendingPulseOnClearRef.current = false;
        triggerBagPulse();
        window.clearInterval(timer);
      }
    }, 180);
    return () => window.clearInterval(timer);
  }, [bagPulseKey, triggerBagPulse, location.pathname, isCartOpen, isSearchOpen]);

  const runFlyToBag = useCallback(
    (flyOptions?: FlyToBagOptions) => {
      const announcement = flyOptions?.productTitle
        ? `Added ${flyOptions.productTitle}${flyOptions.size ? ` (Size ${flyOptions.size})` : ''} to your Drip sense shopping bag.`
        : 'Item added to your Drip sense shopping bag.';
      setLiveAnnouncement(announcement);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const targetEl = findVisibleBagTarget();
      if (!targetEl) {
        pendingPulseOnClearRef.current = true;
        return;
      }

      if (prefersReduced || !flyOptions?.sourceEl || !flyOptions?.imageUrl || !overlayRef.current) {
        triggerBagPulse();
        return;
      }

      const sourceRect = flyOptions.sourceEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      if (!isRectVisibleInViewport(sourceRect)) {
        triggerBagPulse();
        return;
      }

      // Cap concurrent flight visuals cleanly
      if (activeTimelinesRef.current.size >= 3) {
        triggerBagPulse();
        return;
      }

      const startSize = Math.min(Math.max(sourceRect.width * 0.55, 76), 150);
      const startX = sourceRect.left + sourceRect.width / 2 - startSize / 2;
      const startY = sourceRect.top + sourceRect.height / 2 - startSize / 2;
      const endX = targetRect.left + targetRect.width / 2 - startSize / 2;
      const endY = targetRect.top + targetRect.height / 2 - startSize / 2;

      const flyer = document.createElement('img');
      flyer.src = flyOptions.imageUrl;
      flyer.alt = '';
      flyer.setAttribute('aria-hidden', 'true');
      flyer.style.cssText = [
        'position:fixed',
        `left:${startX}px`,
        `top:${startY}px`,
        `width:${startSize}px`,
        `height:${startSize}px`,
        'object-fit:contain',
        'pointer-events:none',
        'margin:0',
        'z-index:9999',
        'filter:drop-shadow(0 16px 24px rgba(0,0,0,0.65))',
        'will-change:transform,opacity',
      ].join(';');

      overlayRef.current.appendChild(flyer);

      const dx = endX - startX;
      const dy = endY - startY;
      // Gentle curved arc midpoint lifted upward
      const midX = dx * 0.42;
      const midY = Math.min(dy * 0.35, -36) - 24;

      const tl = gsap.timeline({
        onComplete: () => {
          activeTimelinesRef.current.delete(tl);
          flyer.remove();
          triggerBagPulse();
        },
        onInterrupt: () => {
          activeTimelinesRef.current.delete(tl);
          flyer.remove();
        },
      });

      activeTimelinesRef.current.add(tl);

      tl.fromTo(
        flyer,
        { x: 0, y: -14, scale: 1.06, opacity: 0.96, rotation: 0 },
        {
          x: midX,
          y: midY,
          scale: 0.68,
          opacity: 0.95,
          rotation: dx >= 0 ? 6 : -6,
          duration: 0.34,
          ease: 'power2.out',
        }
      ).to(flyer, {
        x: dx,
        y: dy,
        scale: 0.18,
        opacity: 0.08,
        rotation: dx >= 0 ? 12 : -12,
        duration: 0.42,
        ease: 'power2.in',
      });
    },
    [triggerBagPulse]
  );

  const openCart = () => {
    setIsSearchOpen(false);
    setIsCartOpen(true);
  };

  const closeCart = () => setIsCartOpen(false);

  const openSearch = () => {
    setIsCartOpen(false);
    setIsSearchOpen(true);
  };

  const closeSearch = () => setIsSearchOpen(false);

  const addItem = async (
    variantId: string,
    quantity = 1,
    flyOptions?: FlyToBagOptions
  ) => {
    const data = await apiRequest<{ cart: Cart }>('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ variantId, quantity }),
    });
    setCart(data.cart);
    if (!flyOptions?.skipFlyAnimation) {
      runFlyToBag(flyOptions);
    }
  };

  const updateQuantity = async (variantId: string, quantity: number) => {
    const data = await apiRequest<{ cart: Cart }>('/cart/items', {
      method: 'PUT',
      body: JSON.stringify({ variantId, quantity }),
    });
    setCart(data.cart);
  };

  const removeItem = async (variantId: string) => {
    const data = await apiRequest<{ cart: Cart }>(`/cart/items/${variantId}`, {
      method: 'DELETE',
    });
    setCart(data.cart);
  };

  const applyCoupon = async (code: string) => {
    const data = await apiRequest<{ cart: Cart }>('/cart/coupon', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
    setCart(data.cart);
  };

  const removeCoupon = async () => {
    const data = await apiRequest<{ cart: Cart }>('/cart/coupon', {
      method: 'DELETE',
    });
    setCart(data.cart);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isCartOpen,
        isSearchOpen,
        bagPulseKey,
        openCart,
        closeCart,
        openSearch,
        closeSearch,
        addItem,
        updateQuantity,
        removeItem,
        applyCoupon,
        removeCoupon,
        refreshCart,
        triggerBagPulse,
      }}
    >
      {children}
      {/* Accessible Live Region for Bag Additions */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
      {/* Portal Overlay for Fly-to-Bag Garment Trajectory */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={overlayRef}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden"
          />,
          document.body
        )}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

import React, { createContext, useContext, useState, useEffect } from 'react';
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

interface CartContextType {
  cart: Cart | null;
  isLoading: boolean;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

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

  const addItem = async (variantId: string, quantity = 1) => {
    const data = await apiRequest<{ cart: Cart }>('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ variantId, quantity }),
    });
    setCart(data.cart);
    // Successful add opens the cart drawer automatically, as specified in Section 9!
    openCart();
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
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Heart, ShoppingCart, User as UserIcon, Menu, X, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { useWishlist } from '../context/WishlistContext.js';
import { useAuth } from '../context/AuthContext.js';
import { ShopDropdown } from './ShopDropdown.js';

export const FloatingHeader: React.FC = () => {
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const shopButtonRef = useRef<HTMLButtonElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const { cart, openCart, openSearch } = useCart();
  const { wishlistIds } = useWishlist();
  const { user, logout } = useAuth();
  const location = useLocation();

  // Close dropdowns on route changes
  useEffect(() => {
    setIsShopOpen(false);
    setIsAccountOpen(false);
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Click outside to close Account menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(target) &&
        (!accountButtonRef.current || !accountButtonRef.current.contains(target))
      ) {
        setIsAccountOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAccountOpen(false);
      }
    };

    if (isAccountOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAccountOpen]);

  const handleShopToggle = () => {
    setIsAccountOpen(false);
    setIsShopOpen((prev) => !prev);
  };

  const handleAccountToggle = () => {
    setIsShopOpen(false);
    setIsAccountOpen((prev) => !prev);
  };

  const handleOpenSearch = () => {
    setIsShopOpen(false);
    setIsAccountOpen(false);
    openSearch();
  };

  const handleOpenCart = () => {
    setIsShopOpen(false);
    setIsAccountOpen(false);
    openCart();
  };

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-[640px] px-3 sm:px-0 pointer-events-none">
      {/* Floating Centred Bar Matching Reference Screenshot */}
      <div className="pointer-events-auto relative flex items-center justify-between bg-[#101010] border border-[#2C2C2C] px-4 sm:px-5 h-[68px] w-full rounded-none shadow-2xl transition-all">
        {/* 1. Brand Logo: Official Transparent Drip sense Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717] py-1"
          aria-label="Drip sense Home"
        >
          <img
            src="/logo/drip-sense-logo.png"
            alt="Drip sense"
            className="h-[46px] w-auto object-contain transition-transform duration-200 group-hover:scale-105"
          />
        </Link>

        {/* 2. Flexible Spacer */}
        <div className="flex-1" />

        {/* Desktop Navigation Row (SHOP, DROPS, SALE, NEW) */}
        <nav
          className="hidden md:flex items-center space-x-6 mr-5"
          aria-label="Primary navigation"
        >
          {/* 3. SHOP with small downward chevron */}
          <div className="relative">
            <button
              ref={shopButtonRef}
              type="button"
              onClick={handleShopToggle}
              aria-expanded={isShopOpen}
              aria-controls="shop-dropdown"
              aria-haspopup="true"
              className="font-condensed font-bold text-[19px] uppercase tracking-normal text-[#F0EFDA] hover:text-[#FF1717] transition-colors flex items-center gap-1.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
            >
              <span>SHOP</span>
              <ChevronDown
                className={`w-3.5 h-3.5 stroke-[2.5] transition-transform duration-200 ${
                  isShopOpen ? 'rotate-180 text-[#FF1717]' : 'text-[#F0EFDA]'
                }`}
              />
            </button>

            {/* Click-to-open Shop Dropdown */}
            <ShopDropdown
              isOpen={isShopOpen}
              onClose={() => setIsShopOpen(false)}
              anchorRef={shopButtonRef}
            />
          </div>

          {/* 4. DROPS with small crown-like decorative accent */}
          <Link
            to="/drops"
            className="font-condensed font-bold text-[19px] uppercase tracking-normal text-[#F0EFDA] hover:text-[#FF1717] transition-colors relative flex items-center focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
          >
            {/* Small red/cream crown accent perched over 'D' and 'R' */}
            <span
              aria-hidden="true"
              className="absolute -top-3.5 -left-1.5 -rotate-12 pointer-events-none select-none"
            >
              <svg
                width="19"
                height="13"
                viewBox="0 0 19 13"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2 11.5L3.5 3L7.5 7L9.5 1.5L11.5 7L15.5 3L17 11.5H2Z"
                  fill="#FF1717"
                  stroke="#F0EFDA"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span>DROPS</span>
          </Link>

          {/* 5. SALE in bright red */}
          <Link
            to="/sale"
            className="font-condensed font-bold text-[19px] uppercase tracking-normal text-[#FF1717] hover:text-[#FF1717]/80 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
          >
            SALE
          </Link>

          {/* 6. NEW */}
          <Link
            to="/new"
            className="font-condensed font-bold text-[19px] uppercase tracking-normal text-[#F0EFDA] hover:text-[#FF1717] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
          >
            NEW
          </Link>
        </nav>

        {/* Action Icons: Search, Wishlist, Cart, and Login / Create Account */}
        <div className="flex items-center space-x-4">
          {/* 7. Search Icon */}
          <button
            type="button"
            onClick={handleOpenSearch}
            className="text-[#F0EFDA] hover:text-[#FF1717] transition-colors p-1 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
            aria-label="Search Catalog"
          >
            <Search className="w-5 h-5 stroke-[2]" />
          </button>

          {/* 8. Wishlist Heart */}
          <Link
            to="/wishlist"
            className="text-[#F0EFDA] hover:text-[#FF1717] transition-colors p-1 relative focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5 stroke-[2]" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#FF1717] rounded-none" />
            )}
          </Link>

          {/* 9. Cart Shopping Cart Icon with Quantity Count */}
          <button
            type="button"
            onClick={handleOpenCart}
            className="text-[#F0EFDA] hover:text-[#FF1717] transition-colors p-1 relative focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
            aria-label={`Shopping Cart (${cart?.itemCount || 0} items)`}
          >
            <ShoppingCart className="w-5 h-5 stroke-[2]" />
            {cart && cart.itemCount > 0 && (
              <span
                className="absolute -top-1.5 -right-2 text-[11px] font-black font-mono text-[#F0EFDA] leading-none select-none"
                aria-hidden="true"
              >
                {cart.itemCount}
              </span>
            )}
          </button>

          {/* 10. Login / Create Account Option */}
          <div className="relative">
            <button
              ref={accountButtonRef}
              type="button"
              onClick={handleAccountToggle}
              className={`p-1 transition-colors flex items-center focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717] ${
                isAccountOpen || user ? 'text-[#FF1717]' : 'text-[#F0EFDA] hover:text-[#FF1717]'
              }`}
              aria-label={user ? `Signed in as ${user.name}` : 'Login or Create Account'}
              aria-expanded={isAccountOpen}
              aria-haspopup="true"
            >
              <UserIcon className="w-5 h-5 stroke-[2]" />
            </button>

            {/* Account Popover Menu */}
            {isAccountOpen && (
              <div
                ref={accountMenuRef}
                className="absolute top-full right-0 mt-3 w-[230px] bg-[#101010] border-2 border-[#2C2C2C] shadow-2xl p-3 z-50 rounded-none animate-in fade-in duration-150"
              >
                {user ? (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="border-b border-[#2C2C2C] pb-2">
                      <span className="text-[10px] uppercase text-raw-muted block">SIGNED IN AS</span>
                      <span className="font-bold text-[#F0EFDA] truncate block text-[13px]">{user.name}</span>
                      <span className="text-[10px] text-raw-muted truncate block">{user.email}</span>
                    </div>

                    <Link
                      to={user.role === 'OWNER' ? '/owner' : '/account'}
                      onClick={() => setIsAccountOpen(false)}
                      className="block w-full text-center py-2 bg-[#1C1C1C] hover:bg-[#FF1717] hover:text-white text-[#F0EFDA] font-bold text-[11px] uppercase tracking-wider transition-colors"
                    >
                      {user.role === 'OWNER' ? 'OWNER DASHBOARD' : 'MY ORDERS & PROFILE'}
                    </Link>

                    <button
                      type="button"
                      onClick={async () => {
                        setIsAccountOpen(false);
                        await logout();
                      }}
                      className="block w-full text-center py-1.5 text-[10px] uppercase text-raw-muted hover:text-[#FF1717] transition-colors"
                    >
                      SIGN OUT
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5 font-mono text-xs">
                    <div className="border-b border-[#2C2C2C] pb-1.5 flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-raw-muted">
                        CLIENTELE ACCESS
                      </span>
                    </div>

                    <Link
                      to="/login"
                      onClick={() => setIsAccountOpen(false)}
                      className="block w-full text-center py-2.5 bg-[#FF1717] hover:bg-[#DD1010] text-white font-display font-extrabold text-xs uppercase tracking-widest transition-colors shadow-lg"
                    >
                      LOGIN / SIGN IN
                    </Link>

                    <Link
                      to="/register"
                      onClick={() => setIsAccountOpen(false)}
                      className="block w-full text-center py-2 border border-[#F0EFDA] hover:bg-[#F0EFDA] text-[#F0EFDA] hover:text-[#101010] font-mono font-bold text-[11px] uppercase tracking-wider transition-colors"
                    >
                      CREATE ACCOUNT
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-[#F0EFDA] hover:text-[#FF1717] transition-colors p-1 ml-1 focus:outline-none"
            aria-label={isMobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5 stroke-[2]" /> : <Menu className="w-5 h-5 stroke-[2]" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="pointer-events-auto fixed inset-0 top-[88px] bg-[#101010]/98 border-t border-[#2C2C2C] p-6 flex flex-col justify-between z-50 md:hidden animate-in fade-in duration-200">
          <div className="flex flex-col space-y-5 font-display text-2xl tracking-wide uppercase">
            <Link
              to="/shop"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-[#F0EFDA] hover:text-[#FF1717] transition-colors font-black"
            >
              SHOP ALL
            </Link>
            <Link
              to="/drops"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-[#F0EFDA] hover:text-[#FF1717] transition-colors font-black flex items-center justify-between"
            >
              <span>DROPS</span>
              <span className="text-[11px] font-mono px-2 py-0.5 bg-[#FF1717] text-white">LATEST</span>
            </Link>
            <Link
              to="/sale"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-[#FF1717] hover:text-white transition-colors font-black"
            >
              SALE
            </Link>
            <Link
              to="/new"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-[#F0EFDA] hover:text-[#FF1717] transition-colors font-black"
            >
              NEW ARRIVALS
            </Link>

            {/* Mobile Categories Grid */}
            <div className="pt-4 border-t border-[#2C2C2C] grid grid-cols-2 gap-3 font-mono text-xs tracking-wider text-raw-muted">
              <Link to="/shop?category=jackets" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                JACKETS
              </Link>
              <Link to="/shop?category=hoodies" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                HOODIES
              </Link>
              <Link to="/shop?category=shirts" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                SHIRTS
              </Link>
              <Link to="/shop?category=t-shirts" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                T-SHIRTS
              </Link>
              <Link to="/shop?category=jeans" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                JEANS
              </Link>
              <Link to="/shop?category=pants" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                PANTS
              </Link>
              <Link to="/shop?category=co-ords" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                CO-ORDS
              </Link>
            </div>
          </div>

          {/* Mobile Footer / Account Row */}
          <div className="pt-6 border-t border-[#2C2C2C] flex flex-col gap-3 font-mono text-xs text-raw-muted">
            {user ? (
              <div className="flex items-center justify-between">
                <Link
                  to={user.role === 'OWNER' ? '/owner' : '/account'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-[#F0EFDA] hover:text-[#FF1717] font-bold"
                >
                  {user.role === 'OWNER' ? 'OWNER CONSOLE' : `ACCOUNT (${user.name})`}
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setIsMobileMenuOpen(false);
                    await logout();
                  }}
                  className="text-[10px] text-raw-muted hover:text-[#FF1717] uppercase"
                >
                  SIGN OUT
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-center py-2.5 bg-[#FF1717] hover:bg-[#DD1010] text-white font-bold uppercase tracking-wider"
                  >
                    LOGIN
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-center py-2.5 border border-[#F0EFDA] text-[#F0EFDA] hover:bg-[#F0EFDA] hover:text-[#101010] font-bold uppercase tracking-wider"
                  >
                    REGISTER
                  </Link>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-[#2C2C2C]/50 text-xs">
              <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                CONCIERGE &amp; SUPPORT
              </Link>
              <Link to="/policies" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#FF1717]">
                POLICIES
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

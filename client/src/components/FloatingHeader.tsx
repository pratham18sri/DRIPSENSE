import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Search, Heart, User as UserIcon, Menu, X, ChevronDown, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { useWishlist } from '../context/WishlistContext.js';
import { useAuth } from '../context/AuthContext.js';
import { ShopDropdown } from './ShopDropdown.js';
import { BrandShoppingBag } from './BrandShoppingBag.js';

const SHOP_CATEGORIES = [
  { label: 'SHOP ALL', to: '/shop' },
  { label: 'JACKETS', to: '/shop?category=jackets' },
  { label: 'HOODIES', to: '/shop?category=hoodies' },
  { label: 'SHIRTS', to: '/shop?category=shirts' },
  { label: 'T-SHIRTS', to: '/shop?category=t-shirts' },
  { label: 'JEANS', to: '/shop?category=jeans' },
  { label: 'PANTS', to: '/shop?category=pants' },
  { label: 'CO-ORDS', to: '/shop?category=co-ords' },
];

export const FloatingHeader: React.FC = () => {
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileShopExpanded, setIsMobileShopExpanded] = useState(false);

  const shopButtonRef = useRef<HTMLButtonElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const savedScrollYRef = useRef<number>(0);

  const { cart, bagPulseKey, openCart, openSearch } = useCart();
  const { wishlistIds } = useWishlist();
  const { user, logout } = useAuth();
  const location = useLocation();

  // Close menus cleanly on navigation
  useEffect(() => {
    setIsShopOpen(false);
    setIsAccountOpen(false);
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Body scroll lock & exact scroll restoration + Escape handling for Mobile Navigation Drawer
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    savedScrollYRef.current = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollYRef.current}px`;
    document.body.style.width = '100%';

    window.setTimeout(() => mobileCloseRef.current?.focus(), 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsMobileMenuOpen(false);
        window.setTimeout(() => mobileToggleRef.current?.focus(), 40);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' as ScrollBehavior });
    };
  }, [isMobileMenuOpen]);

  // Click outside to close desktop Account menu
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
      if (e.key === 'Escape') setIsAccountOpen(false);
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

  const handleCloseMobileMenu = () => {
    setIsMobileMenuOpen(false);
    window.setTimeout(() => mobileToggleRef.current?.focus(), 40);
  };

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
    setIsMobileMenuOpen(false);
    openSearch();
  };

  const handleOpenCart = () => {
    setIsShopOpen(false);
    setIsAccountOpen(false);
    setIsMobileMenuOpen(false);
    openCart();
  };

  return (
    <>
      <header className="fixed top-1.5 sm:top-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-[730px] px-2 sm:px-0 pointer-events-none">
        {/* Floating Centred Bar */}
        <div className="pointer-events-auto relative flex items-center justify-between bg-[#101010]/90 backdrop-blur-md border border-[#2C2C2C] px-3 sm:px-5 h-[52px] sm:h-[68px] w-full rounded-none shadow-2xl transition-all">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 group shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717] py-1"
            aria-label="Drip sense Home"
          >
            <img
              src="/logo/drip-sense-logo.png"
              alt="Drip sense"
              className="h-[40px] sm:h-[46px] w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </Link>

          <div className="flex-1" />

          {/* Desktop Navigation Row */}
          <nav className="hidden md:flex items-center space-x-5 mr-5" aria-label="Primary navigation">
            <div className="relative">
              <button
                ref={shopButtonRef}
                type="button"
                onClick={handleShopToggle}
                aria-expanded={isShopOpen}
                aria-controls="shop-dropdown"
                aria-haspopup="true"
                className="font-mono font-bold text-[15px] uppercase tracking-[-0.02em] text-[#F0EFDA] hover:text-[#FF1717] transition-colors flex items-center gap-1.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
              >
                <span>SHOP</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 stroke-[2.5] transition-transform duration-200 ${isShopOpen ? 'rotate-180 text-[#FF1717]' : 'text-[#F0EFDA]'
                    }`}
                />
              </button>

              <ShopDropdown
                isOpen={isShopOpen}
                onClose={() => setIsShopOpen(false)}
                anchorRef={shopButtonRef}
              />
            </div>

            <Link
              to="/drops"
              className="font-mono font-bold text-[15px] uppercase tracking-[-0.02em] text-[#F0EFDA] hover:text-[#FF1717] transition-colors relative flex items-center focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
            >
              <span
                aria-hidden="true"
                className="absolute -top-3.5 -left-1.5 -rotate-12 pointer-events-none select-none"
              >
                <svg width="19" height="13" viewBox="0 0 19 13" fill="none" xmlns="http://www.w3.org/2000/svg">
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

            <Link
              to="/sale"
              className="font-mono font-bold text-[15px] uppercase tracking-[-0.02em] text-[#FF1717] hover:text-[#FF1717]/80 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
            >
              SALE
            </Link>

            <Link
              to="/new"
              className="font-mono font-bold text-[15px] uppercase tracking-[-0.02em] text-[#F0EFDA] hover:text-[#FF1717] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
            >
              NEW
            </Link>

            <Link
              to="/about"
              className="font-mono font-bold text-[15px] uppercase tracking-[-0.02em] text-[#F0EFDA] hover:text-[#FF1717] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
            >
              ABOUT
            </Link>
          </nav>

          {/* Action Icons: Search, Wishlist (desktop/wide phones), Branded Hanging Bag, Account, Mobile Menu */}
          <div className="flex items-center gap-0.5 sm:gap-2.5">
            <button
              type="button"
              onClick={handleOpenSearch}
              className="min-w-[40px] min-h-[44px] inline-flex items-center justify-center text-[#F0EFDA] hover:text-[#FF1717] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
              aria-label="Search Catalog"
            >
              <Search className="w-5 h-5 stroke-[2]" />
            </button>

            <Link
              to="/wishlist"
              className="hidden min-[380px]:inline-flex min-w-[40px] min-h-[44px] items-center justify-center text-[#F0EFDA] hover:text-[#FF1717] transition-colors relative focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 stroke-[2]" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-2.5 right-2 w-2 h-2 bg-[#FF1717] rounded-none" />
              )}
            </Link>

            {/* Branded Hanging Shopping Bag (Primary Cart Entry Point) */}
            <BrandShoppingBag
              itemCount={cart?.itemCount || 0}
              pulseKey={bagPulseKey}
              onClick={handleOpenCart}
            />

            {/* Account Popover Trigger */}
            <div className="relative hidden min-[350px]:block">
              <button
                ref={accountButtonRef}
                type="button"
                onClick={handleAccountToggle}
                className={`min-w-[40px] min-h-[44px] inline-flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717] ${isAccountOpen || user ? 'text-[#FF1717]' : 'text-[#F0EFDA] hover:text-[#FF1717]'
                  }`}
                aria-label={user ? `Signed in as ${user.name}` : 'Login or Create Account'}
                aria-expanded={isAccountOpen}
                aria-haspopup="true"
              >
                <UserIcon className="w-5 h-5 stroke-[2]" />
              </button>

              {isAccountOpen && (
                <div
                  ref={accountMenuRef}
                  className="absolute top-full right-0 mt-2.5 w-[230px] bg-[#101010] border-2 border-[#2C2C2C] shadow-2xl p-3 z-50 rounded-none"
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
                        className="block w-full text-center py-2.5 bg-[#1C1C1C] hover:bg-[#FF1717] hover:text-white text-[#F0EFDA] font-bold text-[11px] uppercase tracking-wider transition-colors"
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
                      <div className="border-b border-[#2C2C2C] pb-1.5">
                        <span className="text-[10px] uppercase tracking-widest text-raw-muted">
                          CLIENTELE ACCESS
                        </span>
                      </div>

                      <Link
                        to="/login"
                        onClick={() => setIsAccountOpen(false)}
                        className="block w-full text-center py-2.5 bg-[#FF1717] hover:bg-[#DD1010] text-white font-display font-extrabold text-xs uppercase tracking-widest transition-colors"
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

            {/* Mobile Menu Toggle Button */}
            <button
              ref={mobileToggleRef}
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="md:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#F0EFDA] hover:text-[#FF1717] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
              aria-label={isMobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 stroke-[2]" /> : <Menu className="w-5 h-5 stroke-[2]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Portal Mobile Navigation Drawer (Escapes header transform & handles full 100dvh viewport + safe areas) */}
      {isMobileMenuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            className="fixed inset-0 z-[70] md:hidden flex flex-col bg-[#0C0C0C] text-[#F0EFDA] h-[100dvh] w-full pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          >
            {/* Top Bar inside Drawer */}
            <div className="px-4 py-3.5 border-b border-[#2C2C2C] flex items-center justify-between shrink-0 bg-[#101010]">
              <Link
                to="/"
                onClick={handleCloseMobileMenu}
                className="flex items-center gap-2 focus:outline-none"
                aria-label="Drip sense Home"
              >
                <img
                  src="/logo/drip-sense-logo.png"
                  alt="Drip sense"
                  className="h-10 w-auto object-contain"
                />
                <span className="font-condensed font-semibold text-lg uppercase tracking-wider text-[#F0EFDA]">
                  DRIP SENSE
                </span>
              </Link>

              <button
                ref={mobileCloseRef}
                type="button"
                onClick={handleCloseMobileMenu}
                aria-label="Close Navigation Menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-[#2C2C2C] bg-[#161616] text-[#F0EFDA] hover:text-[#FF1717] hover:border-[#FF1717] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Navigation Links */}
            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
              <nav aria-label="Mobile primary navigation" className="space-y-1">
                {/* Expandable Shop Accordion */}
                <div className="border-b border-[#222222]">
                  <button
                    type="button"
                    onClick={() => setIsMobileShopExpanded((prev) => !prev)}
                    aria-expanded={isMobileShopExpanded}
                    className="w-full min-h-[52px] py-3 flex items-center justify-between font-condensed font-bold text-2xl uppercase tracking-wide text-[#F0EFDA] hover:text-[#FF1717] transition-colors"
                  >
                    <span>SHOP</span>
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${isMobileShopExpanded ? 'rotate-180 text-[#FF1717]' : 'text-[#A6A59A]'
                        }`}
                    />
                  </button>

                  {isMobileShopExpanded && (
                    <div className="pb-4 pl-2 grid grid-cols-2 gap-2.5">
                      {SHOP_CATEGORIES.map((cat) => (
                        <Link
                          key={cat.label}
                          to={cat.to}
                          onClick={handleCloseMobileMenu}
                          className="min-h-[44px] px-3 py-2.5 border border-[#2C2C2C] bg-[#141414] hover:border-[#FF1717] hover:text-[#FF1717] font-mono text-xs uppercase tracking-wider text-[#F0EFDA] flex items-center justify-between transition-colors"
                        >
                          <span>{cat.label}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#FF1717]" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  to="/drops"
                  onClick={handleCloseMobileMenu}
                  className="min-h-[52px] py-3 border-b border-[#222222] flex items-center justify-between font-condensed font-bold text-2xl uppercase tracking-wide text-[#F0EFDA] hover:text-[#FF1717] transition-colors"
                >
                  <span>DROPS</span>
                  <span className="font-mono text-[10px] px-2 py-1 bg-[#FF1717] text-white uppercase tracking-widest">
                    FEATURED
                  </span>
                </Link>

                <Link
                  to="/new"
                  onClick={handleCloseMobileMenu}
                  className="min-h-[52px] py-3 border-b border-[#222222] flex items-center justify-between font-condensed font-bold text-2xl uppercase tracking-wide text-[#F0EFDA] hover:text-[#FF1717] transition-colors"
                >
                  <span>NEW ARRIVALS</span>
                </Link>

                <Link
                  to="/sale"
                  onClick={handleCloseMobileMenu}
                  className="min-h-[52px] py-3 border-b border-[#222222] flex items-center justify-between font-condensed font-bold text-2xl uppercase tracking-wide text-[#FF1717] hover:text-white transition-colors"
                >
                  <span>SALE</span>
                </Link>

                <Link
                  to="/about"
                  onClick={handleCloseMobileMenu}
                  className="min-h-[52px] py-3 border-b border-[#222222] flex items-center justify-between font-condensed font-bold text-2xl uppercase tracking-wide text-[#F0EFDA] hover:text-[#FF1717] transition-colors"
                >
                  <span>ABOUT</span>
                </Link>
              </nav>

              {/* Quick Utilities Row: Search, Wishlist, Shopping Bag */}
              <div className="grid grid-cols-1 gap-2.5 pt-2 font-mono text-xs uppercase tracking-wider">
                <button
                  type="button"
                  onClick={handleOpenSearch}
                  className="min-h-[46px] px-4 border border-[#2C2C2C] bg-[#141414] hover:border-[#FF1717] text-[#F0EFDA] flex items-center justify-between transition-colors"
                >
                  <span>SEARCH CATALOG</span>
                  <Search className="w-4 h-4 text-[#FF1717]" />
                </button>

                <Link
                  to="/wishlist"
                  onClick={handleCloseMobileMenu}
                  className="min-h-[46px] px-4 border border-[#2C2C2C] bg-[#141414] hover:border-[#FF1717] text-[#F0EFDA] flex items-center justify-between transition-colors"
                >
                  <span>WISHLIST ({wishlistIds.length})</span>
                  <Heart className="w-4 h-4 text-[#FF1717]" />
                </Link>

                <button
                  type="button"
                  onClick={handleOpenCart}
                  className="min-h-[46px] px-4 border border-[#2C2C2C] bg-[#141414] hover:border-[#FF1717] text-[#F0EFDA] flex items-center justify-between transition-colors"
                >
                  <span>SHOPPING BAG ({cart?.itemCount || 0})</span>
                  <span className="px-2 py-0.5 bg-[#FF1717] text-white font-bold text-[10px]">
                    VIEW
                  </span>
                </button>
              </div>
            </div>

            {/* Bottom Account & Utility Actions inside Drawer (Zero owner listings) */}
            <div className="px-5 py-4 border-t border-[#2C2C2C] bg-[#101010] shrink-0 space-y-3 font-mono text-xs">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <Link
                    to={user.role === 'OWNER' ? '/owner' : '/account'}
                    onClick={handleCloseMobileMenu}
                    className="flex-1 min-h-[44px] px-4 bg-[#1C1C1C] border border-[#2C2C2C] text-[#F0EFDA] hover:border-[#FF1717] font-bold flex items-center justify-center uppercase tracking-wider truncate"
                  >
                    {user.role === 'OWNER' ? 'OWNER CONSOLE' : `ACCOUNT (${user.name})`}
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      handleCloseMobileMenu();
                      await logout();
                    }}
                    className="min-h-[44px] px-4 border border-[#2C2C2C] text-raw-muted hover:text-[#FF1717] uppercase"
                  >
                    SIGN OUT
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={handleCloseMobileMenu}
                    className="min-h-[44px] flex items-center justify-center bg-[#FF1717] hover:bg-[#DD1010] text-white font-bold uppercase tracking-wider"
                  >
                    SIGN IN
                  </Link>
                  <Link
                    to="/register"
                    onClick={handleCloseMobileMenu}
                    className="min-h-[44px] flex items-center justify-center border border-[#F0EFDA] text-[#F0EFDA] hover:bg-[#F0EFDA] hover:text-[#101010] font-bold uppercase tracking-wider"
                  >
                    REGISTER
                  </Link>
                </div>
              )}
              <div className="flex items-center justify-between pt-1 text-[11px] text-[#A6A59A]">
                <Link to="/contact" onClick={handleCloseMobileMenu} className="hover:text-[#FF1717] py-1">
                  SUPPORT FORM
                </Link>
                <Link to="/policies" onClick={handleCloseMobileMenu} className="hover:text-[#FF1717] py-1">
                  POLICIES
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

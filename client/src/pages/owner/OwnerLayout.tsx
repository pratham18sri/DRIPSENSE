import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Shirt,
  FolderTree,
  Sparkles,
  Ruler,
  Boxes,
  ShoppingBag,
  CreditCard,
  Users,
  RotateCcw,
  MessageSquare,
  Truck,
  Tag,
  Sliders,
  Image,
  Settings,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  ExternalLink,
  Store,
  Menu,
  X,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

export const OwnerLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/owner/login');
  };

  const navItems = [
    { label: 'OVERVIEW', path: '/owner/overview', icon: LayoutDashboard },
    { label: 'PRODUCTS', path: '/owner/products', icon: Shirt },
    { label: 'NEW DROP', path: '/owner/drops', icon: Sparkles },
    { label: 'STOREFRONT & COLLECTIONS', path: '/owner/collections', icon: Sliders },
    { label: 'CATEGORIES', path: '/owner/categories', icon: FolderTree },
    { label: 'SIZE CHARTS', path: '/owner/sizes', icon: Ruler },
    { label: 'INVENTORY', path: '/owner/inventory', icon: Boxes },
    { label: 'ORDERS', path: '/owner/orders', icon: ShoppingBag },
    { label: 'PAYMENTS & REFUNDS', path: '/owner/payments', icon: CreditCard },
    { label: 'CUSTOMER DIRECTORY', path: '/owner/customers', icon: Users },
    { label: 'RETURNS & EXCHANGES', path: '/owner/returns', icon: RotateCcw },
    { label: 'CUSTOMER REQUESTS', path: '/owner/customer-requests', icon: MessageSquare },
    { label: 'DELIVERY & WHATSAPP', path: '/owner/delivery', icon: Truck },
    { label: 'DISCOUNTS', path: '/owner/discounts', icon: Tag },
    { label: 'MEDIA LIBRARY', path: '/owner/media', icon: Image },
    { label: 'STORE SETTINGS', path: '/owner/settings', icon: Settings },
    { label: 'SECURITY', path: '/owner/security', icon: ShieldCheck },
    { label: 'AUDIT LOGS', path: '/owner/audit', icon: ShieldAlert },
  ];

  // Derive current module label for breadcrumb
  const currentItem = navItems.find((item) => location.pathname.startsWith(item.path)) || navItems[0];

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-raw-cream flex">
      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-raw-surface border-r border-raw-border flex flex-col shrink-0 transform transition-transform duration-200 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Lockup */}
        <div className="p-5 border-b border-raw-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo/drip-sense-logo.png"
              alt="Drip sense"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 bg-raw-accent"></span>
                <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-semibold">
                  OWNER CONSOLE
                </span>
              </div>
              <h2 className="font-condensed font-semibold text-xl tracking-tight text-raw-cream uppercase">
                DRIP SENSE
              </h2>
              <p className="font-mono text-xs text-raw-muted mt-0.5 truncate max-w-[150px]">
                {user?.email || 'Store Director'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden text-raw-muted hover:text-raw-cream p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="p-3 space-y-0.5 flex-1 overflow-y-auto font-mono text-[11px] custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 transition-colors ${
                    isActive
                      ? 'bg-raw-accent text-white font-bold'
                      : 'text-raw-muted hover:text-raw-cream hover:bg-raw-bg'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="tracking-wider">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-raw-border space-y-2 font-mono text-xs">
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between w-full px-3 py-2.5 bg-raw-bg hover:bg-raw-border text-raw-muted hover:text-raw-cream transition-colors"
          >
            <span className="flex items-center gap-2">
              <Store className="w-4 h-4" /> Live Storefront
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2.5 text-raw-accent hover:bg-raw-accent/15 transition-colors uppercase tracking-wider"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Operational Bar */}
        <header className="h-16 bg-raw-surface border-b border-raw-border flex items-center justify-between px-3 sm:px-6 shrink-0 font-mono text-xs gap-2">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open owner sidebar navigation"
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center text-raw-muted hover:text-raw-cream border border-raw-border shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 sm:gap-2 text-raw-muted min-w-0 truncate">
              <span className="hidden sm:inline">ATELIER</span>
              <span className="hidden sm:inline">/</span>
              <span className="text-raw-cream font-bold truncate">{currentItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* Quick Filter / Search */}
            <div className="hidden md:flex items-center gap-2 bg-raw-bg border border-raw-border px-3 py-1.5 text-xs text-raw-cream">
              <Search className="w-3.5 h-3.5 text-raw-muted" />
              <input
                type="text"
                placeholder="Global search SKUs, orders..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && globalSearch.trim()) {
                    navigate(`/owner/orders?search=${encodeURIComponent(globalSearch.trim())}`);
                  }
                }}
                className="bg-transparent border-none outline-none text-raw-cream placeholder-raw-muted/50 w-52 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 sm:border-l sm:border-raw-border sm:pl-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              <span className="hidden sm:inline text-emerald-400 font-bold uppercase text-[10px]">
                REPLICA SET CONNECTED
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

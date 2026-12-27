import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { apiRequest, formatINR } from '../lib/api.js';

export const SearchDrawer: React.FC = () => {
  const { isSearchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      setResults([]);
      return;
    }

    const scrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    window.setTimeout(() => inputRef.current?.focus(), 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
    };
  }, [isSearchOpen, closeSearch]);

  // Debounced search query
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiRequest<{ products: any[] }>(`/search?q=${encodeURIComponent(query)}`);
        setResults(data.products || []);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] overflow-hidden" role="dialog" aria-modal="true" aria-label="Search Catalog">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={closeSearch}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <aside className="w-screen max-w-[420px] h-[100dvh] bg-raw-bg border-l border-raw-border flex flex-col justify-between shadow-2xl pb-[env(safe-area-inset-bottom)]">
          {/* Search Header */}
          <div className="p-4 pt-[max(1rem,env(safe-area-inset-top))] border-b border-raw-border flex items-center justify-between gap-3">
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-raw-muted absolute left-3 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SEARCH DRIP SENSE..."
                className="w-full bg-raw-surface border border-raw-border pl-9 pr-4 py-2 text-base md:text-xs font-mono uppercase tracking-wider text-raw-cream placeholder-raw-muted focus:outline-none focus:border-raw-accent transition-colors"
              />
            </div>
            <button
              onClick={closeSearch}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-raw-muted hover:text-raw-accent transition-colors"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Results */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading ? (
              <div className="flex items-center justify-center py-12 text-raw-muted">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
            ) : query.trim() && results.length === 0 ? (
              <div className="text-center py-12 text-raw-muted font-mono text-xs uppercase tracking-wider">
                NO PIECES FOUND FOR &quot;{query}&quot;
              </div>
            ) : (
              results.map((product) => {
                const discount =
                  product.compareAtPricePaise && product.compareAtPricePaise > product.basePricePaise
                    ? Math.round(
                        ((product.compareAtPricePaise - product.basePricePaise) /
                          product.compareAtPricePaise) *
                          100
                      )
                    : null;

                return (
                  <Link
                    key={product._id}
                    to={`/products/${product.slug}`}
                    onClick={closeSearch}
                    className="flex gap-3.5 p-2.5 bg-raw-surface border border-raw-border/60 hover:border-raw-accent transition-colors group"
                  >
                    <div className="w-16 h-16 bg-raw-bg p-1 flex-shrink-0 flex items-center justify-center">
                      <img
                        src={product.cutoutImage || product.coverImage}
                        alt={product.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        {discount && (
                          <span className="bg-raw-accent text-white font-mono text-[9px] font-bold px-1 py-0.5 uppercase tracking-wider inline-block mb-1">
                            {discount}% OFF
                          </span>
                        )}
                        <h4 className="font-display font-bold text-xs uppercase text-raw-cream group-hover:text-raw-accent transition-colors line-clamp-1">
                          {product.title}
                        </h4>
                      </div>
                      <div className="flex items-baseline justify-between font-mono text-xs">
                        <span className="font-bold text-raw-cream">
                          {formatINR(product.basePricePaise)}
                        </span>
                        {product.compareAtPricePaise && (
                          <span className="text-raw-muted line-through text-[10px]">
                            {formatINR(product.compareAtPricePaise)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>

          {/* Quick Categories Bar */}
          <div className="p-4 border-t border-raw-border bg-raw-surface">
            <span className="block font-mono text-[10px] uppercase tracking-widest text-raw-muted mb-2">
              POPULAR CATEGORIES
            </span>
            <div className="flex flex-wrap gap-2">
              {['HOODIES', 'T-SHIRTS', 'PANTS', 'CO-ORDS'].map((cat) => (
                <Link
                  key={cat}
                  to={`/shop?category=${cat.toLowerCase()}`}
                  onClick={closeSearch}
                  className="font-mono text-[10px] tracking-wider px-2 py-1 border border-raw-border bg-raw-bg text-raw-cream hover:border-raw-accent hover:text-raw-accent transition-colors"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

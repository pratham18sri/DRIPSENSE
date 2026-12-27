import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { RawProductCard } from '../components/RawProductCard.js';
import { SlidersHorizontal, X, Loader2 } from 'lucide-react';

interface ShopPageProps {
  forcedSaleOnly?: boolean;
  forcedNewOnly?: boolean;
}

export const ShopPage: React.FC<ShopPageProps> = ({ forcedSaleOnly, forcedNewOnly }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'relevance';
  const saleOnly = forcedSaleOnly || searchParams.get('saleOnly') === 'true';
  const newOnly = forcedNewOnly || searchParams.get('newOnly') === 'true';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const categories = [
    { label: 'ALL PIECES', value: 'all' },
    { label: 'JACKETS', value: 'jackets' },
    { label: 'HOODIES', value: 'hoodies' },
    { label: 'SHIRTS', value: 'shirts' },
    { label: 'T-SHIRTS', value: 't-shirts' },
    { label: 'JEANS', value: 'jeans' },
    { label: 'PANTS', value: 'pants' },
    { label: 'CO-ORDS', value: 'co-ords' },
  ];

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (category && category !== 'all') queryParams.set('category', category);
        if (sort && sort !== 'relevance') queryParams.set('sort', sort);
        if (saleOnly) queryParams.set('saleOnly', 'true');
        if (newOnly) queryParams.set('newOnly', 'true');
        if (minPrice) queryParams.set('minPrice', minPrice);
        if (maxPrice) queryParams.set('maxPrice', maxPrice);
        queryParams.set('limit', '32');

        const data = await apiRequest<{ products: any[]; total: number }>(
          `/products?${queryParams.toString()}`
        );
        setProducts(data.products || []);
        setTotal(data.total || 0);
      } catch (err) {
        console.error('Error fetching catalog:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [category, sort, saleOnly, newOnly, minPrice, maxPrice]);

  const updateFilter = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === '' || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const titleWord = forcedSaleOnly ? 'SALE' : forcedNewOnly ? 'NEW' : 'ALL';

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 md:px-8 text-raw-cream max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-baseline justify-between border-b border-raw-border pb-4 mb-6 gap-4">
        <h1 className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span
            className="font-serif italic font-semibold text-raw-cream lowercase tracking-[-0.03em] leading-none"
            style={{ fontSize: 'var(--text-italic-accent)' }}
          >
            shop
          </span>
          <span
            className="font-display font-bold uppercase text-raw-accent tracking-[-0.04em] leading-[0.96]"
            style={{ fontSize: 'var(--text-section)' }}
          >
            {titleWord}
          </span>
        </h1>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          {/* Toggle Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`min-h-[42px] flex items-center gap-2 px-4 py-2 border font-mono text-xs uppercase tracking-wider transition-colors shrink-0 ${
              showFilters ? 'bg-raw-accent border-raw-accent text-white' : 'border-raw-border bg-raw-surface text-raw-cream hover:border-raw-accent'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{showFilters ? 'HIDE FILTERS' : 'FILTERS'}</span>
          </button>

          {/* Sort Dropdown */}
          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="flex-1 sm:flex-initial min-w-0 max-w-full px-3 py-2 min-h-[42px] bg-raw-surface border border-raw-border font-mono text-base md:text-xs uppercase tracking-wider text-raw-cream focus:outline-none focus:border-raw-accent truncate"
          >
            <option value="relevance">SORT: RELEVANCE</option>
            <option value="newest">SORT: NEWEST</option>
            <option value="price_asc">PRICE: LOW TO HIGH</option>
            <option value="price_desc">PRICE: HIGH TO LOW</option>
          </select>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="mb-8 p-6 bg-raw-surface border border-raw-border space-y-6 animate-in fade-in duration-150">
          {/* Category Chips */}
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-raw-muted block mb-3">
              CATEGORY
            </span>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => updateFilter('category', cat.value)}
                  className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider border transition-colors ${
                    category === cat.value
                      ? 'bg-raw-accent border-raw-accent text-white font-bold'
                      : 'border-raw-border bg-raw-bg text-raw-cream hover:border-raw-accent hover:text-raw-accent'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range & Quick Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-raw-border/50">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-raw-muted block mb-2">
                PRICE FILTER (INR)
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="MIN ₹"
                  value={minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  className="w-24 px-2 py-1.5 bg-raw-bg border border-raw-border font-mono text-xs text-raw-cream focus:outline-none focus:border-raw-accent"
                />
                <span className="text-raw-muted">-</span>
                <input
                  type="number"
                  placeholder="MAX ₹"
                  value={maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  className="w-24 px-2 py-1.5 bg-raw-bg border border-raw-border font-mono text-xs text-raw-cream focus:outline-none focus:border-raw-accent"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer font-mono text-xs uppercase tracking-wider text-raw-cream">
                <input
                  type="checkbox"
                  checked={saleOnly}
                  disabled={forcedSaleOnly}
                  onChange={(e) => updateFilter('saleOnly', e.target.checked ? 'true' : null)}
                  className="accent-raw-accent w-4 h-4"
                />
                <span>ON SALE</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-mono text-xs uppercase tracking-wider text-raw-cream">
                <input
                  type="checkbox"
                  checked={newOnly}
                  disabled={forcedNewOnly}
                  onChange={(e) => updateFilter('newOnly', e.target.checked ? 'true' : null)}
                  className="accent-raw-accent w-4 h-4"
                />
                <span>NEW ARRIVALS</span>
              </label>
            </div>

            <div className="flex justify-end items-center">
              <button
                onClick={clearAllFilters}
                className="font-mono text-xs uppercase tracking-widest text-raw-accent hover:underline flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>CLEAR ALL FILTERS</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results Header Count */}
      <div className="flex items-center justify-between font-mono text-xs text-raw-muted mb-4 uppercase tracking-wider">
        <span>{total} PIECES DISCOVERED</span>
        {category !== 'all' && <span className="text-raw-accent">FILTER: {category}</span>}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="py-24 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-raw-accent animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <div className="py-24 text-center border border-raw-border p-12 bg-raw-surface">
          <p className="font-display font-bold text-2xl uppercase text-raw-cream mb-2">
            NO PIECES MATCH YOUR FILTER CRITERIA
          </p>
          <p className="font-mono text-xs text-raw-muted uppercase tracking-wider mb-6">
            Try adjusting your category, price range, or clearing active filters.
          </p>
          <button
            onClick={clearAllFilters}
            className="px-6 py-2.5 bg-raw-accent text-white font-mono text-xs uppercase tracking-wider hover:bg-raw-accentHover transition-colors"
          >
            RESET ALL FILTERS
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {products.map((product) => (
            <RawProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

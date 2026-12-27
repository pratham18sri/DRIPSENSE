import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowDown, Filter, Loader2 } from 'lucide-react';
import { apiRequest } from '../lib/api.js';
import { HangingProductGallery } from '../components/new-arrivals/HangingProductGallery.js';
import { RawProductCard } from '../components/RawProductCard.js';

export const NewArrivalsPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [loading, setLoading] = useState(true);

  // Fetch New Arrival products strictly (never substitute non-new products)
  useEffect(() => {
    async function loadNewArrivals() {
      setLoading(true);
      try {
        const [prodData, catData, secRes] = await Promise.all([
          apiRequest<{ products: any[] }>('/products?newOnly=true&limit=36'),
          apiRequest<{ categories: any[] }>('/categories'),
          apiRequest<{ sections: any[] }>('/content/sections').catch(() => ({ sections: [] })),
        ]);

        let items = (prodData.products || []).filter(
          (p) => p && p.status === 'active' && !p.isDemoData && Number(p.basePricePaise) > 0
        );

        const newSec = (secRes?.sections || []).find((s) => s.sectionKey === 'new_arrivals');
        if (newSec && Array.isArray(newSec.products) && newSec.products.length > 0) {
          const pinned = newSec.products.filter(
            (p: any) => p && p.status === 'active' && !p.isDemoData && Number(p.basePricePaise) > 0
          );
          if (pinned.length > 0) items = pinned;
        }

        setProducts(items);
        setCategories(catData.categories || []);
      } catch (err) {
        console.error('Error fetching new arrivals:', err);
      } finally {
        setLoading(false);
      }
    }

    loadNewArrivals();
  }, []);

  // Filter & sort remaining collection
  const filteredProducts = products.filter((p) => {
    if (selectedCategory === 'all') return true;
    return (
      (p.category && p.category.toLowerCase() === selectedCategory.toLowerCase()) ||
      (p.categoryName && p.categoryName.toLowerCase() === selectedCategory.toLowerCase())
    );
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') {
      return (a.basePricePaise || 0) - (b.basePricePaise || 0);
    }
    if (sortBy === 'price-high') {
      return (b.basePricePaise || 0) - (a.basePricePaise || 0);
    }
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  return (
    <div className="min-h-screen text-[#F0EFDA] pt-24 pb-24">
      {/* 1. Page Header (Exact Copy & Branding) */}
      <section className="relative px-4 sm:px-6 max-w-7xl mx-auto flex flex-col items-center text-center pt-4 pb-2">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#FF1717]" />
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF1717] font-bold block">
            DRIP SENSE / NEW ARRIVALS
          </span>
        </div>

        <h1 className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 mb-3">
          <span
            className="font-serif italic font-semibold text-[#F0EFDA] lowercase tracking-[-0.03em] leading-none"
            style={{ fontSize: 'var(--text-italic-accent)' }}
          >
            new
          </span>
          <span
            className="font-display font-bold uppercase tracking-[-0.04em] text-[#FF1717] leading-[0.95]"
            style={{ fontSize: 'var(--text-section)' }}
          >
            FRESH OFF THE LINE
          </span>
        </h1>

        <p className="font-sans text-sm sm:text-base text-[#A6A59A] max-w-lg leading-[1.55]">
          New pieces. Your next rotation.
        </p>
      </section>

      {/* 2. Flagship Curved Hanging Photo Gallery */}
      <section className="w-full relative my-4">
        {loading ? (
          <div className="h-[460px] flex items-center justify-center font-mono text-xs uppercase tracking-widest text-[#A6A59A]">
            <Loader2 className="w-6 h-6 text-[#FF1717] animate-spin mr-3" />
            <span>UNROLLING NEW ROTATION...</span>
          </div>
        ) : (
          <HangingProductGallery products={products} />
        )}
      </section>

      {/* 3. "Shop All New Arrivals" Anchor CTA */}
      <div className="flex justify-center my-6">
        <a
          href="#catalog-grid"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#141414] hover:bg-[#FF1717] border border-[#2C2C2C] hover:border-[#FF1717] text-[#F0EFDA] hover:text-white font-mono text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer shadow-lg group"
        >
          <span>SHOP ALL NEW ARRIVALS</span>
          <ArrowDown className="w-3.5 h-3.5 text-[#FF1717] group-hover:text-white group-hover:translate-y-0.5 transition-transform" />
        </a>
      </div>

      {/* 4. Complete New Arrivals Collection Grid */}
      <section id="catalog-grid" className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-12 pt-10 border-t border-[#222222]">
        {/* Filter and Count Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight text-[#F0EFDA]">
              ALL NEW ARRIVALS
            </h2>
            <span className="font-mono text-xs uppercase text-[#A6A59A] mt-1 block">
              SHOWING {sortedProducts.length} ATELIER PIECES
            </span>
          </div>

          {/* Controls: Category Filter & Sort */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full font-mono text-[11px] uppercase">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 border transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#FF1717] border-[#FF1717] text-white font-bold'
                    : 'bg-[#121212] border-[#2C2C2C] text-[#A6A59A] hover:text-white'
                }`}
              >
                ALL
              </button>
              {['jackets', 'hoodies', 'shirts', 't-shirts', 'jeans', 'pants'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 border transition-colors whitespace-nowrap ${
                    selectedCategory.toLowerCase() === cat
                      ? 'bg-[#FF1717] border-[#FF1717] text-white font-bold'
                      : 'bg-[#121212] border-[#2C2C2C] text-[#A6A59A] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="font-mono text-xs">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#121212] border border-[#2C2C2C] text-[#F0EFDA] py-1.5 px-3 uppercase tracking-wider outline-none focus:border-[#FF1717]"
              >
                <option value="newest">LATEST ADDED</option>
                <option value="price-low">PRICE: LOW TO HIGH</option>
                <option value="price-high">PRICE: HIGH TO LOW</option>
              </select>
            </div>
          </div>
        </div>

        {/* Catalog Grid */}
        {sortedProducts.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center font-mono text-xs text-[#A6A59A] uppercase tracking-widest border border-dashed border-[#2C2C2C]">
            <span>NO PIECES FOUND MATCHING CATEGORY</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {sortedProducts.map((product) => (
              <RawProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

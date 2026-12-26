import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext.js';
import { apiRequest } from '../lib/api.js';
import { RawProductCard } from '../components/RawProductCard.js';
import { EditorialSectionTitle } from '../components/EditorialSectionTitle.js';

export const WishlistPage: React.FC = () => {
  const { wishlistIds } = useWishlist();
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWishlistProducts() {
      if (wishlistIds.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      try {
        const data = await apiRequest<{ products: any[] }>('/products?limit=50');
        const filtered = data.products.filter((p: any) => wishlistIds.includes(p._id));
        setProducts(filtered);
      } catch (err) {
        console.error('Failed to load wishlist products:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchWishlistProducts();
  }, [wishlistIds]);

  const displayedProducts = products.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-raw-bg pt-24 pb-20 px-4 md:px-8 text-raw-cream max-w-7xl mx-auto">
      <EditorialSectionTitle italicPrefix="your" title="WISHLIST" />

      {wishlistIds.length > 0 && (
        <div className="mb-8 max-w-md relative flex items-center">
          <Search className="w-4 h-4 text-raw-muted absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved pieces..."
            className="w-full bg-raw-surface border border-raw-border pl-9 pr-4 py-2 font-mono text-xs uppercase tracking-wider text-raw-cream placeholder-raw-muted focus:outline-none focus:border-raw-accent"
          />
        </div>
      )}

      {products.length === 0 ? (
        <div className="py-28 text-center border border-raw-border bg-raw-surface p-12 max-w-2xl mx-auto space-y-5">
          <Heart className="w-12 h-12 text-raw-muted stroke-1 mx-auto" />
          <p className="font-mono text-xs uppercase tracking-widest text-raw-muted">
            NO ITEMS IN YOUR WISHLIST YET! TAP ON HEART TO SAVE ITEMS TO YOUR WISHLIST
          </p>
          <div>
            <Link
              to="/shop"
              className="inline-block px-8 py-3.5 border border-raw-cream text-raw-cream font-mono text-xs uppercase tracking-widest hover:bg-raw-cream hover:text-black transition-colors"
            >
              SHOP COLLECTION
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {displayedProducts.map((product) => (
            <RawProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

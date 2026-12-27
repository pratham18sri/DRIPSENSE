import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { formatINR } from '../lib/api.js';
import { useWishlist } from '../context/WishlistContext.js';

interface RawProductCardProps {
  product: {
    _id: string;
    title: string;
    slug: string;
    basePricePaise: number;
    compareAtPricePaise?: number;
    coverImage: string;
    cutoutImage?: string;
    images: string[];
    category: string;
  };
  className?: string;
}

export const RawProductCard: React.FC<RawProductCardProps> = ({ product, className = '' }) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product._id);
  const [isHovered, setIsHovered] = useState(false);

  const discountPercent =
    product.compareAtPricePaise && product.compareAtPricePaise > product.basePricePaise
      ? Math.round(
          ((product.compareAtPricePaise - product.basePricePaise) / product.compareAtPricePaise) * 100
        )
      : null;

  const displayImage = product.cutoutImage || product.coverImage;

  return (
    <div
      className={`group relative bg-raw-card border border-raw-border flex flex-col justify-between transition-colors hover:border-raw-borderStrong ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top Badges & Actions */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10 pointer-events-none">
        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product._id);
          }}
          className="pointer-events-auto p-1.5 text-raw-muted hover:text-raw-accent transition-colors focus:outline-none"
          aria-label={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart
            className={`w-4 h-4 transition-all ${
              wishlisted ? 'fill-raw-accent text-raw-accent' : 'text-raw-muted group-hover:text-raw-cream'
            }`}
          />
        </button>

        {/* Red Sale Badge */}
        {discountPercent !== null && discountPercent > 0 && (
          <span className="bg-raw-accent text-white font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 tracking-tight uppercase">
            {discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Main Image Container (Consistent 4:5 Card Frame with Padding) */}
      <Link to={`/products/${product.slug}`} className="block relative aspect-[4/5] p-3 overflow-hidden bg-[#121212]">
        <img
          src={displayImage}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-contain object-center transition-transform duration-300 ease-out group-hover:scale-105"
        />
      </Link>

      {/* Product Information */}
      <div className="p-3.5 sm:p-4 flex flex-col justify-between border-t border-raw-border/40 gap-2">
        <Link to={`/products/${product.slug}`} className="block min-w-0">
          <h3 className="font-mono font-semibold text-sm sm:text-[15px] uppercase tracking-[-0.015em] text-raw-cream transition-colors duration-150 group-hover:text-raw-accent line-clamp-2 leading-[1.32]">
            {product.title}
          </h3>
        </Link>

        {/* Pricing Row */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono tabular-nums">
          <span className="font-bold text-sm sm:text-[15px] text-raw-cream">
            {formatINR(product.basePricePaise)}
          </span>
          {product.compareAtPricePaise && product.compareAtPricePaise > product.basePricePaise && (
            <span className="text-raw-muted line-through text-xs sm:text-[13px] font-medium">
              {formatINR(product.compareAtPricePaise)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

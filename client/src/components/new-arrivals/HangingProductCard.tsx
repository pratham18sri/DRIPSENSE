import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BinderClip } from './BinderClip.js';

export interface HangingCardData {
  product: any;
  restingAngle: number;
  hoverAngle: number;
  xPercent: number;
  yPx: number;
}

interface HangingProductCardProps {
  card: HangingCardData;
  isHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
  reducedMotion?: boolean;
}

export const HangingProductCard: React.FC<HangingProductCardProps> = ({
  card,
  isHovered,
  onHover,
  onLeave,
  reducedMotion = false,
}) => {
  const { product, restingAngle, hoverAngle, xPercent, yPx } = card;

  const rawImg = product.cutoutImage || product.coverImage;
  const normalizedImg = rawImg || '/logo/drip-sense-symbol-maroon.png';

  const pricePaise = product.basePricePaise || product.pricePaise || 0;
  const priceFormatted = pricePaise > 0 ? `₹${(pricePaise / 100).toLocaleString('en-IN')}` : 'PRICE PENDING';
  const categoryText = product.categoryName || product.category || 'NEW DROP';

  // Rotation and scale calculations
  const currentRotation = reducedMotion
    ? 0
    : isHovered
    ? hoverAngle
    : restingAngle;

  const currentScale = reducedMotion ? 1 : isHovered ? 1.18 : 1;

  return (
    <div
      className="absolute top-0 pointer-events-none"
      style={{
        left: `${xPercent}%`,
        transform: `translate3d(-50%, ${yPx}px, 0)`,
        zIndex: isHovered ? 50 : 20,
      }}
    >
      {/* 1. Binder Clip: Exactly at the anchor point on the string */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[2px] z-30 pointer-events-none">
        <BinderClip />
      </div>

      {/* 2. Hanging Photo Body: Rotates and enlarges around the top-center clip attachment point */}
      <div
        style={{
          transformOrigin: '50% 0px',
          transform: `rotate(${currentRotation}deg) scale(${currentScale})`,
          transition: reducedMotion
            ? 'none'
            : 'transform 0.45s cubic-bezier(0.2, 0.9, 0.3, 1), box-shadow 0.35s ease',
        }}
        className="pointer-events-auto"
      >
        <Link
          to={`/products/${product.slug}`}
          onMouseEnter={onHover}
          onMouseLeave={onLeave}
          onFocus={onHover}
          onBlur={onLeave}
          tabIndex={0}
          aria-label={`${product.title} - ${priceFormatted}. New arrival. Click to view product details.`}
          className="group block relative w-[170px] sm:w-[200px] md:w-[225px] lg:w-[245px] bg-[#F2EFE5] border border-[#DDD9C5] p-2.5 sm:p-3 pb-6 sm:pb-7 shadow-[0_15px_35px_rgba(0,0,0,0.85)] outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717] cursor-pointer select-none transition-shadow duration-300 group-hover:shadow-[0_25px_50px_rgba(0,0,0,0.95)]"
        >
          {/* Framed Photo Window: Authentic Dark Atelier Backdrop */}
          <div className="w-full aspect-[4/3] sm:aspect-square bg-[#0E0E0E] border border-[#2A2A2A] overflow-hidden flex items-center justify-center p-2 relative">
            <img
              src={normalizedImg}
              alt={product.title}
              loading="eager"
              className="w-full h-full object-contain filter contrast-105 drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:scale-105"
            />

            {/* Subtle "NEW" badge on the photo */}
            <span className="absolute top-2 left-2 font-mono text-[9px] font-bold uppercase tracking-wider text-white bg-[#FF1717] px-1.5 py-0.5 shadow-sm">
              NEW
            </span>
          </div>

          {/* Polaroid Bottom Label: Clean readable utilitarian typography */}
          <div className="mt-2.5 px-1 flex flex-col justify-between gap-1">
            <span className="font-mono text-[11px] sm:text-xs text-[#1B1B1B] uppercase tracking-tight font-semibold truncate block">
              {product.title}
            </span>
            <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
              <span className="text-[10px] text-[#555555] uppercase tracking-wide truncate">
                {categoryText}
              </span>
              <span className="text-xs font-bold text-[#FF1717] shrink-0">
                {priceFormatted}
              </span>
            </div>
          </div>

          {/* Floating Hover Badge on Enlargement */}
          <div
            className={`absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#121212] border border-[#FF1717] px-3 py-1 shadow-2xl flex items-center gap-2 pointer-events-none transition-all duration-200 z-50 ${
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            <span className="font-mono text-[10px] font-bold text-white uppercase tracking-wider">
              VIEW PRODUCT
            </span>
            <span className="font-mono text-xs text-[#FF1717] font-bold">→</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

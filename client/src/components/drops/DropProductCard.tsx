import React, { useRef } from 'react';
import { DropProduct, CollageCardLayout } from './drops.types.js';

interface DropProductCardProps {
  product: DropProduct;
  layout: CollageCardLayout;
  isHovered: boolean;
  isDimmed: boolean;
  onHover: (product: DropProduct) => void;
  onLeave: () => void;
  onClick: (product: DropProduct, originRect: DOMRect) => void;
  reducedMotion?: boolean;
}

export const DropProductCard: React.FC<DropProductCardProps> = ({
  product,
  layout,
  isHovered,
  isDimmed,
  onHover,
  onLeave,
  onClick,
  reducedMotion = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleClick = () => {
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      onClick(product, rect);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const rawPrice = product.basePricePaise ?? product.pricePaise ?? 499900;
  const priceFormatted = `₹${(rawPrice / 100).toLocaleString('en-IN')}`;

  return (
    <div
      ref={cardRef}
      tabIndex={0}
      role="button"
      aria-label={`${product.title} - ${priceFormatted}. Click to quick view and shop.`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover(product)}
      onMouseLeave={onLeave}
      onFocus={() => onHover(product)}
      onBlur={onLeave}
      className={`absolute cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717] will-change-transform ${
        isHovered
          ? 'z-30 scale-105 sm:scale-108'
          : isDimmed
          ? 'opacity-30 grayscale-[50%] scale-95'
          : 'opacity-100'
      }`}
      style={{
        left: `${layout.xPercent}%`,
        top: `${layout.yPercent}%`,
        width: `clamp(140px, ${layout.widthPx * 0.9}px, ${layout.widthPx}px)`,
        height: `clamp(190px, ${layout.heightPx * 0.9}px, ${layout.heightPx}px)`,
        transform: `translate(-50%, -50%) rotate(${isHovered ? 0 : layout.rotationDeg}deg)`,
        zIndex: isHovered ? 40 : layout.zIndex,
        transition: 'transform 0.4s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.35s ease, filter 0.35s ease, box-shadow 0.4s ease',
      }}
    >
      {/* Floating Gentle Motion Wrapper */}
      <div
        className={`w-full h-full ${reducedMotion ? '' : 'animate-subtle-float'}`}
        style={{
          animationDuration: `${layout.floatDuration}s`,
          animationDelay: `${layout.floatDelay}s`,
        }}
      >
        {/* Dark & Red Luxe Card Frame */}
        <div
          className={`w-full h-full bg-[#141414] p-2 sm:p-2.5 pb-3.5 sm:pb-4.5 rounded-none border transition-all duration-300 flex flex-col justify-between ${
            isHovered
              ? 'border-[#FF1717] shadow-[0_20px_45px_rgba(255,23,23,0.3)] bg-[#181818]'
              : 'border-[#2A2A2A] shadow-[0_12px_32px_rgba(0,0,0,0.6)] hover:border-[#444]'
          }`}
        >
          {/* Garment Image Stage */}
          <div className="w-full flex-1 bg-[#0A0A0A] overflow-hidden flex items-center justify-center border border-[#222] relative group">
            <img
              src={product.cutoutImage || product.coverImage}
              alt={product.title}
              className="w-full h-full object-contain p-2.5 filter contrast-110 drop-shadow-lg transition-transform duration-500 ease-out group-hover:scale-105"
              loading="lazy"
            />

            {/* Quick View Pill Badge on Hover */}
            <div
              className={`absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-[#FF1717] text-white font-mono text-[9px] uppercase tracking-wider backdrop-blur-sm pointer-events-none transition-opacity duration-200 border border-white/20 shadow-md ${
                isHovered ? 'opacity-100' : 'opacity-0'
              }`}
            >
              QUICK VIEW
            </div>
          </div>

          {/* Bottom Card Footer */}
          <div className="pt-2 flex items-center justify-between gap-2 font-mono text-[11px] sm:text-xs uppercase tracking-tight tabular-nums">
            <span className="font-semibold truncate max-w-[66%] text-[#F0EFDA]">
              {product.title}
            </span>
            <span className="text-[#FF1717] font-bold shrink-0">
              {priceFormatted}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

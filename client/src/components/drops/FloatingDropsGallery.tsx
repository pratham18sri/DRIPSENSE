import React, { useState, useEffect, useRef } from 'react';
import { DropProduct } from './drops.types.js';
import { COLLAGE_LAYOUTS } from './drops.config.js';
import { DropProductCard } from './DropProductCard.js';

interface FloatingDropsGalleryProps {
  products: DropProduct[];
  onSelectProduct: (product: DropProduct, originRect: DOMRect) => void;
  reducedMotion?: boolean;
}

export const FloatingDropsGallery: React.FC<FloatingDropsGalleryProps> = ({
  products,
  onSelectProduct,
  reducedMotion = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredProduct, setHoveredProduct] = useState<DropProduct | null>(null);
  const [isInView, setIsInView] = useState(true);

  // Map ONLY actual active products to collage slots — never repeat the same product across empty slots
  const cardData = products
    .slice(0, COLLAGE_LAYOUTS.length)
    .map((product, idx) => {
      const matchedLayout = COLLAGE_LAYOUTS.find((l) => l.slug === product.slug) || COLLAGE_LAYOUTS[idx];
      return { product, layout: matchedLayout };
    });

  if (cardData.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6 space-y-4">
        <img src="/logo/drip-sense-symbol-maroon.png" alt="Drip sense" className="w-16 h-16 object-contain opacity-85" />
        <h2 className="font-condensed font-semibold text-3xl uppercase text-[#F0EFDA]">
          NEXT DROP PREPARING FOR RELEASE
        </h2>
        <p className="text-sm text-[#A6A59A] max-w-md">
          No active Drop garments are published yet. Once prices, sizes, and stock are confirmed in the store console, they appear in this interactive floating archive.
        </p>
      </div>
    );
  }

  // Mouse Parallax Effect (direct CSS variable update to avoid React re-rendering on pointermove)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 to 1
    containerRef.current.style.setProperty('--parallax-x', `${nx * 14}px`);
    containerRef.current.style.setProperty('--parallax-y', `${ny * 12}px`);
  };

  const handlePointerLeave = () => {
    setHoveredProduct(null);
    if (containerRef.current) {
      containerRef.current.style.setProperty('--parallax-x', '0px');
      containerRef.current.style.setProperty('--parallax-y', '0px');
    }
  };

  // Pause floating when out of view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries[0].isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-between select-none">
      {/* Floating Canvas Stage */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative w-full max-w-[1400px] flex-1 min-h-[460px] max-h-[calc(100vh-170px)] overflow-hidden my-auto"
        style={{
          perspective: '1200px',
        }}
      >
        {cardData.map(({ product, layout }) => {
          const isHovered = hoveredProduct?._id === product._id;
          const isDimmed = hoveredProduct !== null && !isHovered;

          return (
            <div
              key={product._id}
              style={{
                transform: `translate3d(calc(var(--parallax-x, 0px) * ${layout.depth * 25}), calc(var(--parallax-y, 0px) * ${layout.depth * 25}), 0)`,
                transition: 'transform 0.15s ease-out',
              }}
              className="absolute inset-0 pointer-events-none"
            >
              <div className="pointer-events-auto">
                <DropProductCard
                  product={product}
                  layout={layout}
                  isHovered={isHovered}
                  isDimmed={isDimmed}
                  onHover={(p) => setHoveredProduct(p)}
                  onLeave={() => setHoveredProduct(null)}
                  onClick={onSelectProduct}
                  reducedMotion={reducedMotion || !isInView}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Stable Caption Area (Hover info / Action hint in Dark & Red Theme) */}
      <div className="mb-3 min-h-[54px] w-full max-w-2xl px-4 flex items-center justify-center shrink-0 z-20">
        <div className="w-full py-2.5 px-6 rounded-full bg-[#141414]/90 backdrop-blur-md border border-[#2C2C2C] shadow-[0_8px_30px_rgba(0,0,0,0.8)] flex items-center justify-between font-mono text-xs transition-all duration-200">
          {hoveredProduct ? (
            <>
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="w-2 h-2 rounded-full bg-[#FF1717] animate-pulse shrink-0" />
                <span className="font-bold text-[#F0EFDA] uppercase tracking-wider truncate">
                  {hoveredProduct.title}
                </span>
                <span className="text-[#A6A59A] hidden sm:inline uppercase text-[10px] tracking-wider">
                  [{hoveredProduct.category}]
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-4">
                <span className="text-[#FF1717] font-black tracking-wide">
                  ₹{(((hoveredProduct.basePricePaise ?? hoveredProduct.pricePaise ?? 499900)) / 100).toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] bg-[#FF1717] text-white px-2.5 py-0.5 rounded font-bold uppercase tracking-wider hidden sm:inline shadow-sm">
                  VIEW &amp; SHOP [ENTER]
                </span>
              </div>
            </>
          ) : (
            <div className="w-full text-center text-[#A6A59A] uppercase text-[11px] tracking-widest font-medium">
              HOVER ANY GARMENT TO INSPECT · CLICK FOR INSTANT QUICK VIEW &amp; CHECKOUT
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

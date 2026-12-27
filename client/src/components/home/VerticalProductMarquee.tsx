import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

interface MarqueeProduct {
  _id: string;
  slug: string;
  title: string;
  category?: string;
  categoryName?: string;
  coverImage: string;
  cutoutImage?: string;
  basePricePaise?: number;
  pricePaise?: number;
}

interface VerticalProductMarqueeProps {
  products: any[];
}

export const VerticalProductMarquee: React.FC<VerticalProductMarqueeProps> = ({ products = [] }) => {
  const [featuredConfigIds, setFeaturedConfigIds] = useState<string[] | null>(null);
  const [showSoldOut, setShowSoldOut] = useState<boolean>(false);

  useEffect(() => {
    apiRequest<{ sections: any[] }>('/content/sections')
      .then((res) => {
        const fc = (res.sections || []).find((s) => s.sectionKey === 'featured_cuts');
        if (fc) {
          setShowSoldOut(!!fc.showSoldOut);
          if (Array.isArray(fc.selectedProductIds) && fc.selectedProductIds.length > 0) {
            setFeaturedConfigIds(fc.selectedProductIds.map((id: any) => String(id)));
          }
        }
      })
      .catch(() => {});
  }, []);

  // Only valid published non-demo products with positive prices
  const activeProducts = useMemo(() => {
    const eligible = (products || []).filter(
      (p) =>
        p &&
        p.status === 'active' &&
        !p.isDemoData &&
        Number(p.basePricePaise) > 0 &&
        (showSoldOut || !Array.isArray(p.variants) || p.variants.some((v: any) => (v.inventory?.available ?? 0) > 0))
    );

    if (featuredConfigIds && featuredConfigIds.length > 0) {
      const ordered = featuredConfigIds
        .map((id) => eligible.find((p) => String(p._id) === id))
        .filter(Boolean);
      if (ordered.length > 0) return ordered;
    }

    return eligible;
  }, [products, featuredConfigIds, showSoldOut]);

  const uniqueCount = activeProducts.length;

  // Build repeat sequence only when >= 2 active products exist (1 product displays stationary)
  const baseSequence: MarqueeProduct[] = useMemo(() => {
    if (activeProducts.length <= 1) return activeProducts;
    let items = [...activeProducts];
    while (items.length < 4) {
      items = items.concat(activeProducts);
    }
    return items;
  }, [activeProducts]);

  // Pause states tracked independently
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(false);
  const [isOffscreen, setIsOffscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // References for animation
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<HTMLDivElement>(null);

  const currentYRef = useRef<number>(0);
  const sequenceHeightRef = useRef<number>(0);
  const animFrameIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Speed in pixels per second (25 - 40 px/s configurable)
  const SPEED_PX_PER_SEC = 34;

  // Check reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Measure single sequence height
  const updateSequenceHeight = useCallback(() => {
    if (sequenceRef.current) {
      const height = sequenceRef.current.offsetHeight;
      if (height > 0) {
        sequenceHeightRef.current = height;
        // Keep currentY bounded within [-height, 0]
        if (currentYRef.current < -height || currentYRef.current > 0) {
          currentYRef.current = -height;
        }
      }
    }
  }, []);

  useEffect(() => {
    updateSequenceHeight();
    const ro = new ResizeObserver(() => {
      updateSequenceHeight();
    });
    if (sequenceRef.current) {
      ro.observe(sequenceRef.current);
    }
    return () => ro.disconnect();
  }, [updateSequenceHeight, baseSequence]);

  // Visibility and Intersection Observers
  useEffect(() => {
    const handleVisibility = () => {
      setIsPageHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsOffscreen(!entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      observer.disconnect();
    };
  }, []);

  // Pause check: pauses if ANY reason applies or < 2 active items
  const isPaused =
    activeProducts.length <= 1 ||
    isHovered ||
    isFocused ||
    isManualPaused ||
    isPageHidden ||
    isOffscreen ||
    reducedMotion;

  // Continuous Seamless Downward Animation Loop (Top to Bottom)
  useEffect(() => {
    if (activeProducts.length <= 1) return;
    lastTimeRef.current = null;

    const animate = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const deltaTime = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      const seqHeight = sequenceHeightRef.current;

      if (!isPaused && seqHeight > 0) {
        currentYRef.current += SPEED_PX_PER_SEC * deltaTime;
        if (currentYRef.current >= 0) {
          currentYRef.current -= seqHeight;
        }
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(0, ${currentYRef.current}px, 0)`;
        }
      }

      animFrameIdRef.current = requestAnimationFrame(animate);
    };

    animFrameIdRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameIdRef.current !== null) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [isPaused, activeProducts.length]);

  const renderItem = (p: MarqueeProduct, idx: number, isDuplicate = false) => {
    const normalizedImg = p.cutoutImage || p.coverImage;
    if (!normalizedImg) return null;

    const categoryText = p.categoryName || p.category || 'COLLECTION';
    const priceText = `₹${(Number(p.basePricePaise || 0) / 100).toLocaleString('en-IN')}`;

    return (
      <div
        key={`${p._id}-${idx}-${isDuplicate ? 'clone' : 'main'}`}
        className="w-full py-5 px-4 flex flex-col items-center justify-center shrink-0 group relative"
      >
        <Link
          to={`/products/${p.slug}`}
          tabIndex={isDuplicate ? -1 : 0}
          aria-hidden={isDuplicate}
          aria-label={`${p.title} - ${priceText}. Click to view product details.`}
          className="w-full flex flex-col items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717]"
        >
          <div className="relative w-full h-[240px] sm:h-[260px] md:h-[290px] max-w-[260px] sm:max-w-[280px] flex items-center justify-center p-2 transition-transform duration-300 ease-out group-hover:scale-105">
            <img
              src={normalizedImg}
              alt={p.title}
              loading="eager"
              className="w-full h-full object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.9)]"
            />
          </div>

          <div className="mt-2 text-center max-w-[250px] space-y-0.5">
            <span className="font-mono text-xs text-[#A6A59A] uppercase tracking-wider block">
              {categoryText}
            </span>
            <span className="font-mono font-semibold text-xs sm:text-sm text-[#F0EFDA] uppercase tracking-[-0.015em] block line-clamp-2 leading-snug group-hover:text-[#FF1717] transition-colors">
              {p.title}
            </span>
            <div className="flex items-center justify-center gap-2 font-mono text-xs sm:text-sm tabular-nums mt-0.5">
              <span className="font-bold text-[#FF4D4D]">{priceText}</span>
              <span className="text-[#F0EFDA]/80 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                · VIEW PRODUCT
              </span>
            </div>
          </div>
        </Link>
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="w-full lg:w-[30%] bg-[#0A0A0A] border-t lg:border-t-0 lg:border-l border-[#FF1717]/40 flex flex-col justify-between overflow-hidden relative select-none h-[500px] sm:h-[540px] lg:h-auto lg:min-h-0"
      aria-label="Featured Cuts Continuous Downward Garment Showcase"
    >
      {/* 1. Top Merchandising Bar */}
      <div
        id="featured-cuts-bar"
        className="flex items-center justify-between border-b border-[#2C2C2C] px-5 py-3.5 bg-[#0D0D0D] z-10 shrink-0"
      >
        <span className="font-mono text-xs uppercase tracking-widest text-[#F0EFDA] font-semibold">
          FEATURED CUTS
        </span>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#FF4D4D] font-semibold tabular-nums">
            {String(uniqueCount).padStart(2, '0')} {uniqueCount === 1 ? 'PIECE' : 'PIECES'}
          </span>

          {activeProducts.length > 1 && (
            <button
              type="button"
              onClick={() => setIsManualPaused((prev) => !prev)}
              aria-label={isManualPaused ? 'Resume moving showcase' : 'Pause moving showcase'}
              title={isManualPaused ? 'Resume showcase' : 'Pause showcase'}
              className="p-1.5 rounded-sm border border-[#2C2C2C] text-[#A6A59A] hover:text-[#FF1717] hover:border-[#FF1717] transition-colors focus:outline-none focus:ring-1 focus:ring-[#FF1717]"
            >
              {isManualPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* 2. Continuous Moving Garment Viewport (Top to Bottom) */}
      <div
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={() => setIsFocused(false)}
        className="flex-1 relative overflow-hidden w-full flex items-center justify-center"
      >
        {activeProducts.length === 0 ? (
          <div className="px-6 text-center space-y-3 max-w-xs">
            <img
              src="/logo/drip-sense-symbol-maroon.png"
              alt="Drip sense"
              className="w-16 h-16 object-contain mx-auto opacity-85"
            />
            <p className="font-condensed font-semibold text-xl uppercase text-[#F0EFDA] tracking-wide">
              COLLECTION LAUNCHING SOON
            </p>
            <p className="text-xs sm:text-sm text-[#A6A59A] leading-relaxed">
              New Drip sense garments are uploaded as drafts and await pricing &amp; stock confirmation from the store console.
            </p>
          </div>
        ) : activeProducts.length === 1 ? (
          <div className="w-full flex flex-col items-center justify-center">
            {renderItem(activeProducts[0], 0, false)}
          </div>
        ) : (
          <div
            ref={trackRef}
            className="absolute left-0 right-0 top-0 w-full will-change-transform flex flex-col items-center cursor-pointer"
            style={{ transform: 'translate3d(0, 0, 0)' }}
          >
            <div ref={sequenceRef} className="w-full flex flex-col items-center">
              {baseSequence.map((product, idx) => renderItem(product, idx, false))}
            </div>
            <div aria-hidden="true" className="w-full flex flex-col items-center">
              {baseSequence.map((product, idx) => renderItem(product, idx, true))}
            </div>
            <div aria-hidden="true" className="w-full flex flex-col items-center">
              {baseSequence.map((product, idx) => renderItem(product, idx, true))}
            </div>
          </div>
        )}

        <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-[#0A0A0A] to-transparent pointer-events-none z-10" />
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#0A0A0A] to-transparent pointer-events-none z-10" />
      </div>

      {/* 3. Stationary Bottom Red SHOP NOW CTA Button */}
      <Link
        to="/shop"
        className="w-full py-4 sm:py-4.5 bg-[#FF1717] hover:bg-[#E01414] text-white font-display font-bold text-base sm:text-lg tracking-[0.08em] text-center uppercase transition-colors shadow-2xl block shrink-0 z-20"
      >
        SHOP NOW
      </Link>
    </div>
  );
};

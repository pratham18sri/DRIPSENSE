import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { RackRail } from './RackRail.js';
import { HangingGarment } from './HangingGarment.js';
import { GarmentFocusDialog } from './GarmentFocusDialog.js';
import { useRackAssets } from '../../hooks/useRackAssets.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

interface InteractiveClothingRackProps {
  products?: any[];
  title?: string;
  subtitle?: string;
}

const WARDROBE_INDEX_STORAGE_KEY = 'ds_wardrobe_active_index';

export const InteractiveClothingRack: React.FC<InteractiveClothingRackProps> = ({
  products = [],
  title = 'WARDROBE',
  subtitle,
}) => {
  const { garments } = useRackAssets({ products });
  const prefersReducedMotion = useReducedMotion();

  const [hoveredIndex, setHoveredIndex] = useState<number>(-1);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [mobileIndex, setMobileIndex] = useState<number>(() => {
    try {
      const saved = sessionStorage.getItem(WARDROBE_INDEX_STORAGE_KEY);
      const parsed = saved ? parseInt(saved, 10) : 0;
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const sectionRef = useRef<HTMLElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);

  const total = garments.length;
  const safeMobileIndex = total > 0 ? Math.min(mobileIndex, total - 1) : 0;
  const computedSubtitle =
    subtitle || `OFFICIAL STREETWEAR ARCHIVE · ${total} ${total === 1 ? 'PIECE' : 'PIECES'}`;
  const isFocusOpen = selectedIndex >= 0;

  // Persist last active garment index across navigation
  useEffect(() => {
    if (total === 0) return;
    try {
      const idx = hoveredIndex >= 0 ? hoveredIndex : safeMobileIndex;
      sessionStorage.setItem(WARDROBE_INDEX_STORAGE_KEY, String(idx));
    } catch {
      // ignore storage quota
    }
  }, [hoveredIndex, safeMobileIndex, total]);

  // Update caption width css variable
  useEffect(() => {
    if (captionRef.current) {
      captionRef.current.style.setProperty('--cw', `${captionRef.current.offsetWidth}px`);
    }
  }, [hoveredIndex, garments]);

  // Keyboard navigation when desktop rack is active and dialog is closed
  useEffect(() => {
    if (isFocusOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;

      if (e.key === 'ArrowRight') {
        setHoveredIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowLeft') {
        setHoveredIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
      } else if (e.key === 'Enter' && hoveredIndex >= 0) {
        setSelectedIndex(hoveredIndex);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusOpen, hoveredIndex, total]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleMobileRailTouchEnd = (e: React.TouchEvent) => {
    if (total <= 1) return;
    const dx = touchStartXRef.current - e.changedTouches[0].clientX;
    const dy = touchStartYRef.current - e.changedTouches[0].clientY;
    // Trigger horizontal swipe only when gesture is predominantly horizontal
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx > 0) {
        setMobileIndex((prev) => (prev + 1) % total);
      } else {
        setMobileIndex((prev) => (prev - 1 + total) % total);
      }
    }
  };

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
  };

  const handleOpenGarment = (index: number) => {
    setSelectedIndex(index);
    setHoveredIndex(index);
    setMobileIndex(index);
  };

  const handleCloseGarment = () => {
    setSelectedIndex(-1);
  };

  const activeItem = hoveredIndex >= 0 ? garments[hoveredIndex] : null;
  const focusedItem = selectedIndex >= 0 ? garments[selectedIndex] : null;

  const captionPosition =
    hoveredIndex >= 0
      ? `clamp(calc(var(--cw, 0px) / 2 + 16px), calc((var(--cx) + ${hoveredIndex - (total - 1) / 2} * var(--slot) * var(--ss)) * var(--u)), calc(var(--W) * var(--u) - var(--cw, 0px) / 2 - 16px))`
      : '50%';

  const currentMobileGarment = total > 0 ? garments[safeMobileIndex] : null;
  const prevMobileGarment = total > 1 ? garments[(safeMobileIndex - 1 + total) % total] : null;
  const nextMobileGarment = total > 1 ? garments[(safeMobileIndex + 1) % total] : null;

  return (
    <section
      ref={sectionRef}
      id="wardrobe"
      aria-label="Interactive Wardrobe Rack"
      className="relative w-full min-h-[660px] lg:min-h-[820px] bg-[#0A0A0A]/78 border-b border-[#2C2C2C] overflow-x-clip select-none opacity-100"
    >
      {/* Background vignette & atmospheric lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(25,25,25,0.75)_0%,_rgba(10,10,10,0.96)_75%,_#0A0A0A_100%)] pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] max-w-full h-[320px] bg-[#FF1717]/6 rounded-full blur-3xl pointer-events-none" />

      {/* Top Wardrobe Header with Mixed Italic Editorial Accent */}
      <div className="relative z-10 pt-10 sm:pt-12 px-4 sm:px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#FF4D4D] mb-2 font-semibold tabular-nums block">
          {computedSubtitle}
        </span>
        <h2 className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-1">
          <span
            className="font-serif italic font-semibold text-[#F0EFDA] lowercase tracking-[-0.03em] leading-none"
            style={{ fontSize: 'var(--text-italic-accent)' }}
          >
            inside
          </span>
          <span
            className="font-display font-bold uppercase tracking-[-0.04em] leading-[0.96] text-[#F0EFDA]"
            style={{ fontSize: 'var(--text-section)' }}
          >
            THE {title}
          </span>
        </h2>
        <p className="font-sans text-xs sm:text-sm text-[#A6A59A] mt-2 max-w-md leading-[1.55]">
          Hover or tap any piece on the rail to bring it forward and open sizing &amp; purchase options.
        </p>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE & TABLET RESPONSIVE WARDROBE RAIL (< 1024px)                   */}
      {/* Keeps rail + large hanging garments centered without horizontal leak   */}
      {/* ===================================================================== */}
      <div className="lg:hidden relative z-10 pt-6 pb-12 px-3 sm:px-6">
        {total === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
            <img
              src="/logo/drip-sense-symbol-maroon.png"
              alt="Drip sense"
              className="w-14 h-14 object-contain opacity-80"
            />
            <p className="font-condensed font-semibold text-2xl uppercase text-[#F0EFDA]">
              WARDROBE PIECES PREPARING FOR RELEASE
            </p>
            <Link to="/shop" className="ofc-pill">
              BROWSE SHOP ALL
            </Link>
          </div>
        ) : (
          <div
            className="relative max-w-2xl mx-auto"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleMobileRailTouchEnd}
          >
            {/* Dedicated Horizontal Metallic Rail */}
            <div className="relative mx-2 sm:mx-6 h-3.5 rounded-full bg-gradient-to-b from-[#fafafa] via-[#5d6066] to-[#e6e7e9] shadow-[0_8px_16px_rgba(0,0,0,0.6)]">
              <span className="absolute -left-1.5 -top-1.5 w-3 h-6 rounded-sm bg-gradient-to-r from-[#8d9096] to-[#f3f3f4]" />
              <span className="absolute -right-1.5 -top-1.5 w-3 h-6 rounded-sm bg-gradient-to-r from-[#f3f3f4] to-[#7a7d83]" />
            </div>

            {/* Scoped Horizontal Hanging Stage: 1 Prominent Center + Peeking Neighbors */}
            <div className="relative overflow-hidden -mt-2 pt-1 pb-2 min-h-[380px] sm:min-h-[440px] flex items-start justify-center">
              {/* Left Neighbor Preview (Hidden on ultra-narrow <360px if cramped, subtly peeking otherwise) */}
              {prevMobileGarment && (
                <button
                  type="button"
                  onClick={() => setMobileIndex((safeMobileIndex - 1 + total) % total)}
                  aria-label={`Previous piece: ${prevMobileGarment.name}`}
                  className="hidden min-[350px]:flex shrink-0 w-[26%] sm:w-[28%] h-[290px] sm:h-[360px] items-start justify-center opacity-45 hover:opacity-75 transition-opacity -mr-6 sm:-mr-8 pt-1 focus:outline-none"
                  style={{
                    transform: prefersReducedMotion ? undefined : 'perspective(800px) rotateY(-38deg) scale(0.86)',
                    transformOrigin: '50% 4%',
                  }}
                >
                  <img
                    src={prevMobileGarment.image}
                    alt={prevMobileGarment.name}
                    className="w-full h-full object-contain object-top drop-shadow-[0_14px_20px_rgba(0,0,0,0.7)]"
                  />
                </button>
              )}

              {/* Active Center Garment — Substantially Enlarged & Always Clear */}
              {currentMobileGarment && (
                <Link
                  to={`/products/${currentMobileGarment.slug}`}
                  className="relative z-10 shrink-0 w-[78%] min-[350px]:w-[58%] sm:w-[48%] h-[360px] sm:h-[430px] flex items-start justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717]"
                  style={{
                    filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.8))',
                  }}
                >
                  <img
                    src={currentMobileGarment.image}
                    alt={currentMobileGarment.name}
                    className="w-full h-full object-contain object-top"
                  />
                </Link>
              )}

              {/* Right Neighbor Preview */}
              {nextMobileGarment && (
                <button
                  type="button"
                  onClick={() => setMobileIndex((safeMobileIndex + 1) % total)}
                  aria-label={`Next piece: ${nextMobileGarment.name}`}
                  className="hidden min-[350px]:flex shrink-0 w-[26%] sm:w-[28%] h-[290px] sm:h-[360px] items-start justify-center opacity-45 hover:opacity-75 transition-opacity -ml-6 sm:-ml-8 pt-1 focus:outline-none"
                  style={{
                    transform: prefersReducedMotion ? undefined : 'perspective(800px) rotateY(-38deg) scale(0.86)',
                    transformOrigin: '50% 4%',
                  }}
                >
                  <img
                    src={nextMobileGarment.image}
                    alt={nextMobileGarment.name}
                    className="w-full h-full object-contain object-top drop-shadow-[0_14px_20px_rgba(0,0,0,0.7)]"
                  />
                </button>
              )}
            </div>

            {/* External Controls Row + Active Garment Details (Outside moving layers, zero hover dependency) */}
            {currentMobileGarment && (
              <div className="mt-2 pt-3 border-t border-[#222222] flex flex-col items-center text-center gap-3 px-2">
                {/* Explicit Previous / Index / Next Controls */}
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setMobileIndex((safeMobileIndex - 1 + total) % total)}
                    aria-label="Previous Wardrobe Piece"
                    className="w-11 h-11 border border-[#2C2C2C] bg-[#121212] hover:border-[#FF1717] text-[#F0EFDA] flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="font-mono text-xs tracking-[0.2em] text-[#A6A59A]">
                    {String(safeMobileIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileIndex((safeMobileIndex + 1) % total)}
                    aria-label="Next Wardrobe Piece"
                    className="w-11 h-11 border border-[#2C2C2C] bg-[#121212] hover:border-[#FF1717] text-[#F0EFDA] flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1 max-w-sm">
                  <h3 className="font-condensed font-semibold text-xl sm:text-2xl uppercase text-[#F0EFDA] leading-tight">
                    {currentMobileGarment.name}
                  </h3>
                  <p className="font-mono text-sm font-bold text-[#FF4D4D]">
                    {currentMobileGarment.price}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 w-full">
                  <Link
                    to={`/products/${currentMobileGarment.slug}`}
                    className="min-h-[44px] px-6 py-2.5 bg-[#FF1717] hover:bg-[#DD1010] text-white font-mono text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
                  >
                    <span>VIEW PRODUCT</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/shop"
                    className="min-h-[44px] px-5 py-2.5 border border-[#2C2C2C] bg-[#121212] hover:border-[#F0EFDA] text-[#F0EFDA] font-mono text-xs uppercase tracking-widest inline-flex items-center"
                  >
                    EXPLORE COLLECTION
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* DESKTOP INTERACTIVE 3D RAIL (>= 1024px)                               */}
      {/* Substantially enlarged rack height & garment display dimensions        */}
      {/* ===================================================================== */}
      <div
        className={`hidden lg:block ofc ${isFocusOpen ? 'open' : ''} ${prefersReducedMotion ? 'reduced-motion' : ''}`}
        style={{
          width: '100%',
          height: '720px',
        }}
      >
        <style dangerouslySetInnerHTML={{ __html: RACK_CSS }} />

        <div className="ofc-a">
          <RackRail />

          {total === 0 ? (
            <div className="absolute inset-x-0 top-[260px] flex flex-col items-center justify-center text-center px-6 space-y-4">
              <img
                src="/logo/drip-sense-symbol-maroon.png"
                alt="Drip sense"
                className="w-14 h-14 object-contain opacity-80"
              />
              <p className="font-condensed font-semibold text-2xl uppercase text-[#F0EFDA]">
                WARDROBE PIECES PREPARING FOR RELEASE
              </p>
              <p className="text-sm text-[#A6A59A] max-w-md">
                Wardrobe displays active garments with verified full-garment hanger imagery. New articles are currently in draft review.
              </p>
              <Link to="/shop" className="ofc-pill">
                BROWSE SHOP ALL
              </Link>
            </div>
          ) : (
            <>
              <div
                className="ofc-rack ofc-dim"
                onPointerLeave={() => {
                  if (!isFocusOpen) setHoveredIndex(-1);
                }}
              >
                {garments.map((garment, idx) => (
                  <HangingGarment
                    key={garment.id || idx}
                    item={garment}
                    index={idx}
                    total={total}
                    hoveredIndex={hoveredIndex}
                    isFocused={idx === selectedIndex}
                    onHover={(i) => setHoveredIndex(i)}
                    onLeave={() => setHoveredIndex(-1)}
                    onClick={handleOpenGarment}
                  />
                ))}
              </div>

              <div
                ref={captionRef}
                className={`ofc-cap ofc-dimmer ${hoveredIndex >= 0 && !isFocusOpen ? 'on' : ''}`}
                style={{ left: captionPosition }}
              >
                <b>{activeItem ? activeItem.name : ''}</b>
                <span>{activeItem ? activeItem.price : ''}</span>
              </div>

              <div className="ofc-av ofc-dim ofc-dimmer ofc-act">
                <Link
                  to="/shop"
                  className="ofc-pill hover:bg-[#F0EFDA] hover:text-[#101010] transition-colors"
                >
                  EXPLORE FULL DRIP SENSE COLLECTION
                </Link>
              </div>
            </>
          )}
        </div>

        <GarmentFocusDialog
          isOpen={isFocusOpen}
          item={focusedItem}
          currentIndex={selectedIndex}
          total={total}
          onPrev={handlePrev}
          onNext={handleNext}
          onClose={handleCloseGarment}
        />
      </div>
    </section>
  );
};

// Substantially enlarged desktop rack dimensions & calibrated top hook attachment
const RACK_CSS = `
.ofc {
  container-type: size;
  container-name: ofc;
  position: relative;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  -webkit-font-smoothing: antialiased;
  color: #F0EFDA;
}
:where(.ofc *, .ofc *::before, .ofc *::after) {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
:where(.ofc) button {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  cursor: pointer;
}
.ofc-a {
  --W: 1600;
  --H: 920;
  --cx: 800;
  --slot: 185;
  --open: 160;
  --railL: 70;
  --railW: 1460;
  --railT: 90;
  --gT: 84;
  --capT: 675;
  --avT: 810;
  --bigT: 80;
  --infoT: 680;
  --ss: 1;
  --u: min(calc(100cqw / 1600), calc(100cqh / 920));
  position: absolute;
  left: calc((100cqw - var(--W) * var(--u)) / 2);
  top: calc((100cqh - var(--H) * var(--u)) / 2);
  width: calc(var(--W) * var(--u));
  height: calc(var(--H) * var(--u));
}
.ofc-dim {
  transition: opacity .7s cubic-bezier(.2,.8,.2,1), filter .7s;
}
.ofc.open .ofc-dim {
  opacity: .12;
  filter: blur(calc(2.5 * var(--u)));
}
.ofc.open .ofc-dimmer {
  opacity: 0;
  pointer-events: none;
}
.ofc-rail {
  position: absolute;
  left: calc(var(--railL) * var(--u));
  width: calc(var(--railW) * var(--u));
  top: calc(var(--railT) * var(--u));
  height: calc(16 * var(--u));
  border-radius: calc(8 * var(--u));
  background: linear-gradient(180deg, #fafafa 0%, #b9bcc1 28%, #5d6066 55%, #a9adb3 78%, #e6e7e9 100%);
  box-shadow: 0 calc(10 * var(--u)) calc(18 * var(--u)) rgba(0,0,0,.45);
}
.ofc-rail::before, .ofc-rail::after {
  content: "";
  position: absolute;
  width: calc(20 * var(--u));
  height: calc(34 * var(--u));
  border-radius: calc(5 * var(--u));
  top: calc(-9 * var(--u));
  background: linear-gradient(90deg, #8d9096, #f3f3f4 45%, #7a7d83);
}
.ofc-rail::before { left: calc(-16 * var(--u)); }
.ofc-rail::after { right: calc(-16 * var(--u)); }
.ofc-rack {
  position: absolute;
  inset: 0;
}
.ofc-g {
  position: absolute;
  top: calc((var(--railT) - 6) * var(--u));
  width: calc(470 * var(--u));
  height: calc(540 * var(--u));
  margin-left: calc(-235 * var(--u));
  perspective: calc(1100 * var(--u));
  cursor: pointer;
  transition: left .75s cubic-bezier(.2,.8,.2,1);
  outline: none;
}
.ofc-g-body {
  position: absolute;
  inset: 0;
  transform-origin: 50% 4%;
  transform: rotateY(-48deg);
  filter: brightness(.92) drop-shadow(0 calc(20 * var(--u)) calc(22 * var(--u)) rgba(0,0,0,.6));
  transition: transform .65s cubic-bezier(.22, 1.12, .36, 1), filter .5s;
}
.ofc-g:hover .ofc-g-body, .ofc-g:focus-visible .ofc-g-body, .ofc-g.face .ofc-g-body {
  transform: rotateY(0deg) scale(1.1);
  filter: brightness(1.07) drop-shadow(0 calc(28 * var(--u)) calc(34 * var(--u)) rgba(0,0,0,.72));
}
.ofc-hanger-svg {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: calc(210 * var(--u));
  height: calc(64 * var(--u));
  z-index: 1;
  pointer-events: none;
}
.ofc-garment-img {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  object-fit: contain;
  object-position: 50% top;
  pointer-events: none;
}
.ofc-garment-img.needs-hanger {
  top: calc(40 * var(--u));
  width: calc(430 * var(--u));
  height: calc(470 * var(--u));
  z-index: 2;
}
.ofc-garment-img.builtin-hanger {
  top: calc(-6 * var(--u));
  width: calc(460 * var(--u));
  height: calc(530 * var(--u));
  z-index: 2;
}
.ofc.reduced-motion .ofc-g-body {
  transform: rotateY(-16deg) !important;
  transition: none !important;
}
.ofc.reduced-motion .ofc-g.face .ofc-g-body {
  transform: rotateY(0deg) !important;
}
.ofc-cap {
  position: absolute;
  top: calc(var(--capT) * var(--u));
  transform: translateX(-50%);
  text-align: center;
  font-size: max(12px, calc(14 * var(--u)));
  line-height: 1.35;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: #FF4D4D;
  font-weight: 700;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: left .75s cubic-bezier(.2,.8,.2,1), opacity .35s;
}
.ofc-cap.on { opacity: 1; }
.ofc-cap b {
  display: block;
  color: #F0EFDA;
  font-weight: 700;
  margin-bottom: max(3px, calc(4 * var(--u)));
}
.ofc-act {
  cursor: pointer;
  display: inline-block;
  color: inherit;
  text-decoration: none;
}
.ofc-keys {
  margin-top: max(12px, calc(14 * var(--u)));
  font-size: 11px;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: #8C8A7E;
  line-height: 1.2;
}
@media (hover: none) {
  .ofc-keys { display: none; }
}
.ofc-av {
  position: absolute;
  left: 50%;
  top: calc(var(--avT) * var(--u));
  transform: translateX(-50%);
}
.ofc-pill {
  height: 42px;
  padding: 0 26px;
  border: 1px solid rgba(240, 239, 218, 0.55);
  border-radius: 0px;
  display: inline-grid;
  place-items: center;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
  background: #101010;
  color: #F0EFDA;
  transition: background .25s, color .25s, border-color .25s;
}
.ofc-pill:hover {
  background: #FF1717;
  border-color: #FF1717;
  color: #ffffff;
}
.ofc-det {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.ofc.open .ofc-det {
  pointer-events: auto;
}
.ofc-hit {
  position: absolute;
  inset: 0;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.5);
}
.ofc-ad {
  pointer-events: none;
}
.ofc-big {
  position: absolute;
  left: 50%;
  top: calc(var(--bigT) * var(--u));
  width: calc(540 * var(--u));
  height: calc(570 * var(--u));
  margin-left: calc(-270 * var(--u));
  background-repeat: no-repeat;
  background-size: contain;
  background-position: 50% 0;
  opacity: 0;
  pointer-events: none;
  transform-origin: 50% 4%;
  filter: drop-shadow(0 calc(32 * var(--u)) calc(42 * var(--u)) rgba(0,0,0,.68));
}
.ofc-arr {
  --as: max(44px, calc(48 * var(--u)));
  position: absolute;
  top: calc((var(--bigT) + 275) * var(--u) - var(--as) / 2);
  width: var(--as);
  height: var(--as);
  border-radius: 0px;
  border: 1px solid rgba(240, 239, 218, 0.4);
  background: #101010;
  display: grid;
  place-items: center;
  opacity: 0;
  transition: opacity .4s .25s, background .2s, color .2s, border-color .2s;
}
.ofc-arr:hover {
  background: #FF1717;
  border-color: #FF1717;
  color: #ffffff;
}
.ofc-prev {
  left: calc(50% - 300 * var(--u) - var(--as));
}
.ofc-next {
  left: calc(50% + 300 * var(--u));
}
.ofc-info {
  position: absolute;
  left: 50%;
  top: calc(var(--infoT) * var(--u));
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100cqw - 32px);
  text-align: center;
  opacity: 0;
  transition: opacity .5s .25s;
}
.ofc-num {
  font-size: max(11px, calc(12 * var(--u)));
  letter-spacing: .18em;
  color: #A6A59A;
  line-height: 1.2;
}
.ofc-name {
  font-weight: 900;
  font-size: max(24px, calc(34 * var(--u)));
  line-height: 1.15;
  color: #F0EFDA;
  margin: max(6px, calc(8 * var(--u))) 0 max(4px, calc(6 * var(--u)));
}
.ofc-price {
  font-size: max(14px, calc(15 * var(--u)));
  letter-spacing: .1em;
  color: #FF4D4D;
  font-weight: 700;
  margin-bottom: max(14px, calc(18 * var(--u)));
  line-height: 1.2;
}
.ofc-close {
  position: absolute;
  opacity: 0;
  transition: opacity .4s .25s;
}
.ofc.open .ofc-info, .ofc.open .ofc-arr, .ofc.open .ofc-close {
  opacity: 1;
}
.ofc.open .ofc-big, .ofc.open .ofc-arr, .ofc.open .ofc-info {
  pointer-events: auto;
}
`;

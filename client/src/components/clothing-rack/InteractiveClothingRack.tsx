import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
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

export const InteractiveClothingRack: React.FC<InteractiveClothingRackProps> = ({
  products = [],
  title = 'WARDROBE',
  subtitle,
}) => {
  const { garments } = useRackAssets({ products });
  const prefersReducedMotion = useReducedMotion();

  const [hoveredIndex, setHoveredIndex] = useState<number>(-1);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const sectionRef = useRef<HTMLElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number>(0);

  const total = garments.length;
  const computedSubtitle =
    subtitle || `OFFICIAL STREETWEAR ARCHIVE · ${total} ${total === 1 ? 'PIECE' : 'PIECES'}`;
  const isFocusOpen = selectedIndex >= 0;

  // Update caption width css variable
  useEffect(() => {
    if (captionRef.current) {
      captionRef.current.style.setProperty('--cw', `${captionRef.current.offsetWidth}px`);
    }
  }, [hoveredIndex, garments]);

  // Keyboard navigation when rack is focused and dialog is closed
  useEffect(() => {
    if (isFocusOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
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

  // Touch swipe handling for focused view
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isFocusOpen) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartXRef.current - touchEndX;

    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        // Swiped left -> next
        handleNext();
      } else {
        // Swiped right -> prev
        handlePrev();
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
  };

  const handleCloseGarment = () => {
    setSelectedIndex(-1);
  };

  const activeItem = hoveredIndex >= 0 ? garments[hoveredIndex] : null;
  const focusedItem = selectedIndex >= 0 ? garments[selectedIndex] : null;

  // Caption position clamp calculation
  const captionPosition =
    hoveredIndex >= 0
      ? `clamp(calc(var(--cw, 0px) / 2 + 16px), calc((var(--cx) + ${hoveredIndex - (total - 1) / 2} * var(--slot) * var(--ss)) * var(--u)), calc(var(--W) * var(--u) - var(--cw, 0px) / 2 - 16px))`
      : '50%';

  return (
    <section
      ref={sectionRef}
      id="wardrobe"
      aria-label="Interactive Wardrobe Rack"
      className="relative w-full min-h-[760px] lg:min-h-[880px] bg-[#0A0A0A] border-b border-[#2C2C2C] overflow-hidden select-none opacity-100"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background vignette & atmospheric lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(25,25,25,0.7)_0%,_rgba(10,10,10,0.95)_75%,_#0A0A0A_100%)] pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-[#FF1717]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Wardrobe Header */}
      <div className="relative z-10 pt-10 sm:pt-14 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF4D4D] mb-2 font-semibold block">
          {computedSubtitle}
        </span>
        <h2
          className="font-condensed font-semibold uppercase tracking-tight text-[#F0EFDA]"
          style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)' }}
        >
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-[#A6A59A] mt-2 max-w-md">
          Hover or tap any piece on the rail to bring it forward and open sizing &amp; purchase options.
        </p>
      </div>

      {/* Core Interactive Rack Container */}
      <div
        className={`ofc ${isFocusOpen ? 'open' : ''} ${prefersReducedMotion ? 'reduced-motion' : ''}`}
        style={{
          width: '100%',
          height: '680px',
        }}
      >
        <style dangerouslySetInnerHTML={{ __html: RACK_CSS }} />

        {/* Rack Stage */}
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
              <Link
                to="/shop"
                className="ofc-pill"
              >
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

        {/* Focused Modal / Lifted View */}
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

// Exact responsive CSS variables and 3D transformation styles matching reference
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
  --H: 1000;
  --cx: 800;
  --slot: 120;
  --open: 110;
  --railL: 100;
  --railW: 1400;
  --railT: 210;
  --gT: 194;
  --capT: 600;
  --avT: 790;
  --bigT: 200;
  --infoT: 720;
  --ss: 1;
  --u: min(calc(100cqw / 1600), calc(100cqh / 1000));
  position: absolute;
  left: calc((100cqw - var(--W) * var(--u)) / 2);
  top: calc((100cqh - var(--H) * var(--u)) / 2);
  width: calc(var(--W) * var(--u));
  height: calc(var(--H) * var(--u));
}
@container ofc (max-aspect-ratio: 6/5) {
  .ofc-a {
    --W: 800;
    --H: 1100;
    --cx: 400;
    --slot: 68;
    --open: 100;
    --railL: 30;
    --railW: 740;
    --railT: 320;
    --gT: 304;
    --capT: 660;
    --avT: 840;
    --bigT: 200;
    --infoT: 710;
    --ss: 1;
    --u: min(calc(100cqw / 800), calc(100cqh / 1100));
  }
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
  height: calc(14 * var(--u));
  border-radius: calc(7 * var(--u));
  background: linear-gradient(180deg, #fafafa 0%, #b9bcc1 28%, #5d6066 55%, #a9adb3 78%, #e6e7e9 100%);
  box-shadow: 0 calc(10 * var(--u)) calc(18 * var(--u)) rgba(0,0,0,.45);
}
.ofc-rail::before, .ofc-rail::after {
  content: "";
  position: absolute;
  width: calc(18 * var(--u));
  height: calc(30 * var(--u));
  border-radius: calc(5 * var(--u));
  top: calc(-8 * var(--u));
  background: linear-gradient(90deg, #8d9096, #f3f3f4 45%, #7a7d83);
}
.ofc-rail::before { left: calc(-14 * var(--u)); }
.ofc-rail::after { right: calc(-14 * var(--u)); }
.ofc-rack {
  position: absolute;
  inset: 0;
}
.ofc-g {
  position: absolute;
  top: calc((var(--railT) - 6) * var(--u));
  width: calc(340 * var(--u));
  height: calc(390 * var(--u));
  margin-left: calc(-170 * var(--u));
  perspective: calc(950 * var(--u));
  cursor: pointer;
  transition: left .75s cubic-bezier(.2,.8,.2,1);
  outline: none;
}
.ofc-g-body {
  position: absolute;
  inset: 0;
  transform-origin: 50% 4%;
  transform: rotateY(-56deg);
  filter: brightness(.88) drop-shadow(0 calc(18 * var(--u)) calc(18 * var(--u)) rgba(0,0,0,.55));
  transition: transform .65s cubic-bezier(.22, 1.12, .36, 1), filter .5s;
}
.ofc-g:hover .ofc-g-body, .ofc-g:focus-visible .ofc-g-body, .ofc-g.face .ofc-g-body {
  transform: rotateY(0deg) scale(1.1);
  filter: brightness(1.06) drop-shadow(0 calc(24 * var(--u)) calc(30 * var(--u)) rgba(0,0,0,.65));
}
.ofc-hanger-svg {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: calc(168 * var(--u));
  height: calc(52 * var(--u));
  z-index: 1;
  pointer-events: none;
}
.ofc-garment-img {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  object-fit: contain;
  pointer-events: none;
}
.ofc-garment-img.needs-hanger {
  top: calc(32 * var(--u));
  width: calc(310 * var(--u));
  height: calc(330 * var(--u));
  z-index: 2;
}
.ofc-garment-img.builtin-hanger {
  top: calc(-6 * var(--u));
  width: calc(330 * var(--u));
  height: calc(380 * var(--u));
  z-index: 2;
}
.ofc.reduced-motion .ofc-g-body {
  transform: rotateY(-18deg) !important;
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
  font-size: max(11px, calc(12 * var(--u)));
  line-height: 1.3;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: #A6A59A;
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
  font-size: 10px;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: #6E6D64;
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
  height: 38px;
  padding: 0 24px;
  border: 1px solid rgba(240, 239, 218, 0.5);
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
  background: rgba(0, 0, 0, 0.4);
}
.ofc-ad {
  pointer-events: none;
}
.ofc-big {
  position: absolute;
  left: 50%;
  top: calc(var(--bigT) * var(--u));
  width: calc(473 * var(--u));
  height: calc(492 * var(--u));
  margin-left: calc(-236.5 * var(--u));
  background-repeat: no-repeat;
  background-size: contain;
  background-position: 50% 0;
  opacity: 0;
  pointer-events: none;
  transform-origin: 50% 4%;
  filter: drop-shadow(0 calc(30 * var(--u)) calc(40 * var(--u)) rgba(0,0,0,.6));
}
.ofc-arr {
  --as: max(42px, calc(46 * var(--u)));
  position: absolute;
  top: calc((var(--bigT) + 231) * var(--u) - var(--as) / 2);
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
  left: calc(50% - 254 * var(--u) - var(--as));
}
.ofc-next {
  left: calc(50% + 254 * var(--u));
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
  font-size: max(10px, calc(11 * var(--u)));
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
  font-size: max(13px, calc(14 * var(--u)));
  letter-spacing: .1em;
  color: #FF1717;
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

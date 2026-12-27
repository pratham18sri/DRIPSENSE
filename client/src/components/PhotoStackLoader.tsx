import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface PhotoStackLoaderProps {
  onComplete: () => void;
  heroPosterUrl?: string;
  brandName?: string;
}

// 6 Real Approved Collection Hanger Cutouts (Backgroundless PNG/WebP)
const CARD_ASSETS = [
  { id: 'card-1', src: '/uploads/articles/ds-katana-star-zip-hoodie/hanger-front-v2.webp', alt: 'Drip sense Katana Zip Hoodie', serial: '01 / KATANA ZIP HOODIE', rot: 8.5, x: 55, y: 16 },
  { id: 'card-2', src: '/uploads/articles/ds-california-23-vneck-jersey/hanger-front-v2.webp', alt: 'Drip sense California 23 Jersey', serial: '02 / CALIFORNIA 23 JERSEY', rot: -7.5, x: -50, y: 22 },
  { id: 'card-3', src: '/uploads/articles/ds-axepeak-flame-street-jersey/hanger-front-v2.webp', alt: 'Drip sense Flame-Panelled Jersey', serial: '03 / FLAME STREET JERSEY', rot: 6, x: 38, y: -16 },
  { id: 'card-4', src: '/uploads/articles/ds-grey-wide-leg-fleece-lower/hanger-front-v2.webp', alt: 'Drip sense Wide-Leg Lower', serial: '04 / WIDE-LEG LOWER', rot: -5, x: -28, y: -20 },
  { id: 'card-5', src: '/uploads/articles/ds-raw-seam-eye-star-tee/front-hanger-v2.webp', alt: 'Drip sense Raw-Seam Eye Tee', serial: '05 / RAW-SEAM EYE TEE', rot: 7.5, x: 44, y: 12 },
  { id: 'card-6', src: '/uploads/articles/ds-spine-star-panelled-tee/hanger-front-v2.webp', alt: 'Drip sense Spine Star Tee', serial: '06 / SPINE STAR TEE', rot: 0, x: 0, y: 0 },
];

export const PhotoStackLoader: React.FC<PhotoStackLoaderProps> = ({
  onComplete,
  heroPosterUrl = '/uploads/brand/drip-sense-hero-campaign-1344.webp',
  brandName = 'DRIP SENSE',
}) => {
  const [isRendered, setIsRendered] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    // Reset any previously lingering inline overflow styles
    document.body.style.overflow = '';
    document.body.style.overflowY = '';
    document.documentElement.style.overflow = '';
    document.documentElement.style.overflowY = '';

    // Global dev helper to replay anytime from console
    (window as any).__replayIntro = () => {
      window.location.reload();
    };

    const finishIntro = () => {
      document.body.style.overflow = '';
      document.body.style.overflowY = '';
      document.documentElement.style.overflow = '';
      document.documentElement.style.overflowY = '';
      if (containerRef.current) {
        containerRef.current.style.pointerEvents = 'none';
      }
      setIsRendered(false);
      onCompleteRef.current();
    };

    // Safety fallback: guaranteed unlock after 3.8s regardless of animation state
    const safetyTimer = setTimeout(() => {
      finishIntro();
    }, 3800);

    // Keyboard Escape to skip intro if user chooses
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearTimeout(safetyTimer);
        finishIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Scoped GSAP Context (React StrictMode resilient & leak-free)
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.loader-card');
      if (!cards || cards.length === 0) return;

      // Initial positions
      gsap.set('.loader-brand-logo', { scale: 0.8, opacity: 0, y: 15 });
      gsap.set('.loader-brand-title', { y: 35, opacity: 0 });
      gsap.set('.loader-brand-subtitle', { y: 20, opacity: 0 });

      cards.forEach((card, idx) => {
        const target = CARD_ASSETS[idx];
        gsap.set(card, {
          y: 220,
          x: target.x,
          opacity: 0,
          scale: 0.85,
          rotation: target.rot + (idx % 2 === 0 ? 12 : -12),
        });
      });

      const tl = gsap.timeline({
        onComplete: finishIntro,
      });

      // ----------------------------------------------------
      // PHASE A: DARK BRAND INTRO (0.0s – ~1.0s)
      // ----------------------------------------------------
      tl.to('.loader-brand-logo', {
        scale: 1,
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power3.out',
      });
      tl.to(
        '.loader-brand-title',
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
        },
        '-=0.25'
      );
      tl.to(
        '.loader-brand-subtitle',
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: 'power3.out',
        },
        '-=0.25'
      );
      tl.to(
        '.loader-brand-wrap',
        {
          opacity: 0,
          y: -25,
          duration: 0.32,
          ease: 'power2.in',
        },
        '+=0.25'
      );

      // ----------------------------------------------------
      // PHASE B: PHOTO CARDS STAGGERED FAN / STACK (1.0s – ~2.6s)
      // ----------------------------------------------------
      cards.forEach((card, idx) => {
        const target = CARD_ASSETS[idx];
        tl.to(
          card,
          {
            y: target.y,
            x: target.x,
            opacity: 1,
            scale: 1,
            rotation: target.rot,
            duration: 0.42,
            ease: 'power3.out',
          },
          idx === 0 ? '-=0.15' : '-=0.26' // Staggered placement rhythm
        );
      });

      // ----------------------------------------------------
      // PHASE C: FINAL CARD ISOLATION (2.6s – ~3.3s)
      // ----------------------------------------------------
      // Fade out surrounding cards 0..5, gently dispersing them
      tl.to(
        '.loader-card-surrounding',
        {
          opacity: 0,
          scale: 0.86,
          y: '+=40',
          duration: 0.42,
          ease: 'power2.inOut',
          stagger: 0.03,
        },
        '+=0.15'
      );

      // Center and resolve final lead card rotation to 0deg
      tl.to(
        '.loader-card-final',
        {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1.18,
          duration: 0.5,
          ease: 'power3.inOut',
        },
        '<'
      );

      // Fade out the white photographic frame mat
      tl.to(
        '.loader-card-mat-final',
        {
          backgroundColor: 'transparent',
          boxShadow: 'none',
          padding: 0,
          duration: 0.35,
          ease: 'power2.out',
        },
        '-=0.25'
      );

      // ----------------------------------------------------
      // PHASE D: CONTINUOUS HERO EXPANSION (3.3s – ~4.0s)
      // ----------------------------------------------------
      tl.to(
        '.loader-card-final',
        {
          scale: 1.45,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.inOut',
        },
        '+=0.05'
      );

      tl.to(
        containerRef.current,
        {
          opacity: 0,
          duration: 0.38,
          ease: 'power2.out',
          onStart: () => {
            // Release pointer events & ensure scrolling is totally unrestrained
            if (containerRef.current) {
              containerRef.current.style.pointerEvents = 'none';
            }
            document.body.style.overflow = '';
            document.body.style.overflowY = '';
            document.documentElement.style.overflow = '';
            document.documentElement.style.overflowY = '';
          },
        },
        '-=0.3'
      );
    }, containerRef);

    return () => {
      clearTimeout(safetyTimer);
      ctx.revert();
      document.body.style.overflow = '';
      document.body.style.overflowY = '';
      document.documentElement.style.overflow = '';
      document.documentElement.style.overflowY = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!isRendered) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-[#11110F] flex flex-col items-center justify-center overflow-hidden pointer-events-auto select-none"
      aria-live="polite"
      aria-label="Atelier editorial introduction"
    >
      {/* Keyboard Accessible Skip Intro */}
      <button
        type="button"
        onClick={() => {
          document.body.style.overflow = '';
          document.body.style.overflowY = '';
          document.documentElement.style.overflow = '';
          document.documentElement.style.overflowY = '';
          setIsRendered(false);
          onCompleteRef.current();
        }}
        className="absolute top-6 right-6 font-mono text-[11px] tracking-widest text-[#F0EFDA]/60 hover:text-[#FF1717] uppercase transition-colors z-30 px-3 py-1.5 border border-[#2C2C2C] bg-[#101010]/80 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
      >
        SKIP INTRO [ESC]
      </button>

      {/* PHASE A: Drip Sense Brand Emblem & Text in Center (Transparent Logo) */}
      <div className="loader-brand-wrap absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
        <div className="loader-brand-logo overflow-hidden mb-5 flex items-center justify-center">
          <img
            src="/logo/drip-sense-logo.png"
            alt="Drip sense"
            className="w-40 h-40 sm:w-48 sm:h-48 md:w-56 md:h-56 object-contain drop-shadow-[0_14px_30px_rgba(0,0,0,0.85)]"
          />
        </div>
        <div className="overflow-hidden">
          <h1 className="loader-brand-title font-display font-normal text-3xl sm:text-4xl md:text-5xl tracking-[0.28em] uppercase text-[#F0EFDA]">
            {brandName}
          </h1>
        </div>
        <div className="overflow-hidden mt-2">
          <p className="loader-brand-subtitle font-mono text-xs sm:text-sm uppercase tracking-[0.28em] text-[#A6A59A]">
            STREETWEAR &amp; DRIP CULTURE
          </p>
        </div>
      </div>

      {/* PHASE B & C: Overlapping Portrait Photo Cards Stack */}
      <div className="relative w-[240px] sm:w-[280px] h-[340px] sm:h-[400px] flex items-center justify-center pointer-events-none">
        {CARD_ASSETS.map((card, idx) => {
          const isFinal = idx === CARD_ASSETS.length - 1;
          const imageSrc = isFinal ? heroPosterUrl : card.src;

          return (
            <div
              key={card.id}
              className={`loader-card ${isFinal ? 'loader-card-final' : 'loader-card-surrounding'} absolute inset-0 flex items-center justify-center will-change-transform`}
              style={{ zIndex: 10 + idx }}
            >
              {/* White/Off-White Photographic Border with larger bottom margin */}
              <div
                className={`${isFinal ? 'loader-card-mat-final' : ''} w-full h-full bg-[#FAF9F5] p-3 pb-8 sm:pb-9 shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-black/10 rounded-none flex flex-col justify-between transition-all duration-300`}
              >
                {/* Photo Image Frame */}
                <div className="w-full flex-1 bg-[#121212] overflow-hidden flex items-center justify-center border border-black/15">
                  <img
                    src={imageSrc}
                    alt={card.alt}
                    className={`w-full h-full filter contrast-105 ${
                      isFinal ? 'object-cover object-[50%_20%]' : 'object-contain p-3'
                    }`}
                    loading="eager"
                  />
                </div>

                {/* Subtitle / Serial Metadata on Photo Mat Bottom Margin */}
                <div className="pt-2 text-center overflow-hidden">
                  <span className="font-mono text-[8px] sm:text-[9px] uppercase tracking-widest text-[#666] font-semibold block truncate">
                    {isFinal ? '06 / DRIP SENSE CAMPAIGN' : card.serial}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

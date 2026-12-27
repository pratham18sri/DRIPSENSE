import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStorefront } from '../../context/StorefrontContext.js';
import { VerticalProductMarquee } from './VerticalProductMarquee.js';

interface CampaignHeroProps {
  products?: any[];
  onReplayIntro?: () => void;
}

const DEFAULT_HERO_WEBP = '/uploads/brand/drip-sense-hero-campaign-1344.webp';

export const CampaignHero: React.FC<CampaignHeroProps> = ({ products = [], onReplayIntro }) => {
  const { settings } = useStorefront();
  const heroCfg = settings.campaignHero;

  const imageUrl = heroCfg?.imageUrl?.trim() || DEFAULT_HERO_WEBP;
  const focalPoint = heroCfg?.focalPoint || '50% 20%';
  const eyebrow = heroCfg?.eyebrow?.trim() || 'DRESS THE UNCONVENTIONAL';
  const headingPrefix = heroCfg?.headingPrefix?.trim() || 'WEAR THE STREETWEAR';
  const headingHighlight = heroCfg?.headingHighlight?.trim() || '"DRIP SENSE"';
  const supportingText =
    heroCfg?.supportingText?.trim() ||
    'Graphic tees, panelled jerseys, zip hoodies, and wide-leg lowers crafted under the Drip sense identity.';

  const isBuiltInCampaign = imageUrl === DEFAULT_HERO_WEBP;
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [imageUrl]);

  return (
    <section
      id="hero-section"
      aria-label="Drip sense Campaign Hero"
      className="relative w-full pt-0 bg-[#0B0B0B] flex flex-col lg:flex-row lg:items-stretch border-b border-raw-border overflow-hidden"
    >
      {/* LEFT PANEL (~70% Width Desktop, 100% Width Mobile/Tablet): 4-Model Campaign Visual + Positioned Copy */}
      <div className="relative w-full lg:w-[70%] bg-[#0B0B0B] flex flex-col lg:block overflow-hidden">
        {/* Campaign Photograph Frame — begins at y = 0 behind floating navbar */}
        <div
          id="hero-campaign-visual"
          className="relative w-full aspect-[4/3] sm:aspect-video lg:aspect-auto lg:h-[clamp(500px,44.5vw,645px)] bg-[#0B0B0B] overflow-hidden"
        >
          <picture className="block w-full h-full">
            {isBuiltInCampaign && (
              <>
                <source
                  type="image/avif"
                  srcSet="/uploads/brand/drip-sense-hero-campaign-640.avif 640w, /uploads/brand/drip-sense-hero-campaign-960.avif 960w, /uploads/brand/drip-sense-hero-campaign-1344.avif 1344w"
                  sizes="(min-width: 1024px) 70vw, 100vw"
                />
                <source
                  type="image/webp"
                  srcSet="/uploads/brand/drip-sense-hero-campaign-640.webp 640w, /uploads/brand/drip-sense-hero-campaign-960.webp 960w, /uploads/brand/drip-sense-hero-campaign-1344.webp 1344w"
                  sizes="(min-width: 1024px) 70vw, 100vw"
                />
              </>
            )}
            <img
              id="hero-campaign-image"
              ref={imgRef}
              src={imageUrl}
              alt="Four Drip sense models wearing the Katana Star Zip Hoodie, Spine Star Acid-Wash Tee, Axepeak 23 Jersey with Grey Wide-Leg Lower, and California 23 V-Neck Jersey"
              width={1344}
              height={756}
              loading="eager"
              decoding="async"
              {...({ fetchpriority: 'high' } as Record<string, string>)}
              onLoad={() => setImgLoaded(true)}
              style={{ objectPosition: focalPoint }}
              className={`w-full h-full object-cover transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-90'
                }`}
            />
          </picture>

          {/* Top edge subtle dark gradient scrim so floating navbar remains high-contrast above sky */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#08090C]/70 via-[#08090C]/25 to-transparent pointer-events-none"
          />

          {/* Subtle seam fade at bottom edge of photo on mobile/tablet so image connects smoothly into text below */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B0B0B] to-transparent pointer-events-none"
          />

          {/* Desktop restrained lower-left gradient scrim (preserves all 4 faces & blue-black backdrop clarity) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#08080A]/92 via-[#08080A]/45 to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 left-0 w-[46%] bg-gradient-to-r from-[#08080A]/82 via-[#08080A]/32 to-transparent pointer-events-none"
          />

          {/* Official Black Drip sense Symbol Logo over Marked Bottom-Right Corner (no shadow) */}
          <img
            src="/logo/drip-sense-symbol-black.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[1.2%] bottom-[6.5%] sm:right-[1.8%] sm:bottom-[8%] z-10 w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 xl:w-28 xl:h-28 object-contain"
          />
        </div>

        {/* Hero Typography & Primary Actions: Compact Lower-Left Overlay on Desktop, Below Image on Mobile/Tablet */}
        <div className="relative z-10 lg:absolute lg:inset-0 lg:flex lg:flex-col lg:justify-end lg:pointer-events-none">
          <div className="px-4 sm:px-8 py-5 lg:px-6 lg:pb-4 xl:px-9 xl:pb-7 lg:pt-0 max-w-full lg:max-w-[360px] xl:max-w-[440px] bg-[#0B0B0B] lg:bg-transparent pointer-events-auto space-y-1.5 lg:space-y-1 xl:space-y-2">
            <span className="font-mono font-normal text-[11px] sm:text-xs lg:text-[10px] xl:text-xs uppercase tracking-[0.08em] text-[#F0EFDA]/90 block">
              {eyebrow}
            </span>

            <h1 className="font-display font-bold uppercase text-[#F0EFDA] tracking-[-0.04em] leading-[0.94] text-[26px] sm:text-[34px] lg:text-[24px] xl:text-[33px]">
              {headingPrefix}{' '}
              <br />
              <span className="text-raw-accent">{headingHighlight}</span>
            </h1>

            {supportingText && (
              <p className="font-sans font-normal text-xs sm:text-sm lg:text-[11px] xl:text-[13px] text-[#C8C6BC] max-w-[340px] xl:max-w-[370px] leading-[1.4]">
                {supportingText}
              </p>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-2 sm:gap-2.5">
              <Link
                to="/shop"
                className="min-h-[38px] xl:min-h-[42px] px-3.5 xl:px-4 py-1.5 xl:py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-mono font-bold text-[11px] xl:text-xs tracking-[0.06em] uppercase transition-colors inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                EXPLORE COLLECTION
              </Link>
              <a
                href="#wardrobe"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('wardrobe')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="min-h-[38px] xl:min-h-[42px] px-3 xl:px-3.5 py-1.5 xl:py-2 border border-raw-border bg-[#101010]/90 text-raw-cream hover:border-raw-accent hover:text-raw-accent font-mono font-medium text-[11px] xl:text-xs tracking-[0.04em] uppercase transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <span>EXPLORE WARDROBE ↓</span>
              </a>
              <Link
                to="/drops"
                className="min-h-[36px] px-2 py-1 text-[#F0EFDA]/85 hover:text-raw-accent font-mono font-medium text-[11px] xl:text-xs tracking-[0.04em] uppercase transition-colors inline-flex items-center"
              >
                VIEW DROPS ↗
              </Link>
              {onReplayIntro && (
                <button
                  type="button"
                  onClick={onReplayIntro}
                  title="Replay intro animation"
                  className="min-h-[34px] px-2.5 py-1 border border-raw-border/75 bg-[#101010]/85 text-raw-muted hover:text-[#FF1717] hover:border-[#FF1717] font-mono text-[10px] xl:text-[11px] uppercase tracking-wider transition-colors"
                >
                  ↻ REPLAY INTRO
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL (~30% Width Desktop, 100% Width Mobile/Tablet): Continuous Top-to-Bottom Featured Cuts Showcase */}
      <VerticalProductMarquee products={products} />
    </section>
  );
};

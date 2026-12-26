import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Pause, Play, ExternalLink, VolumeX } from 'lucide-react';
import { apiRequest } from '../../lib/api.js';
import { EditorialSectionTitle } from '../EditorialSectionTitle.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

export interface ReelEntry {
  _id: string;
  caption: string;
  videoUrl?: string;
  embedUrl?: string;
  posterUrl?: string;
  instagramUrl: string;
  sortOrder: number;
  isEnabled: boolean;
}

export const ReelsStrip: React.FC = () => {
  const [reels, setReels] = useState<ReelEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(false);
  const [isOffscreen, setIsOffscreen] = useState(false);
  const reducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef<HTMLDivElement>(null);
  const xRef = useRef<number>(0);
  const seqWidthRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const SPEED_PX_PER_SEC = 42;

  useEffect(() => {
    apiRequest<{ reels: ReelEntry[] }>('/content/reels')
      .then((res) => {
        setReels((res.reels || []).filter((r) => r.isEnabled && r.instagramUrl));
      })
      .catch(() => setReels([]))
      .finally(() => setLoaded(true));
  }, []);

  const baseSequence = useMemo(() => {
    if (reels.length === 0) return [];
    let list = [...reels];
    while (list.length < 6) {
      list = list.concat(reels);
    }
    return list;
  }, [reels]);

  const measureSeq = useCallback(() => {
    if (seqRef.current) {
      const w = seqRef.current.offsetWidth;
      if (w > 0) seqWidthRef.current = w;
    }
  }, []);

  useEffect(() => {
    measureSeq();
    const ro = new ResizeObserver(measureSeq);
    if (seqRef.current) ro.observe(seqRef.current);
    return () => ro.disconnect();
  }, [measureSeq, baseSequence]);

  useEffect(() => {
    const onVis = () => setIsPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const io = new IntersectionObserver(
      ([entry]) => setIsOffscreen(!entry.isIntersecting),
      { threshold: 0.05 }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      io.disconnect();
    };
  }, [reels.length]);

  const isPaused =
    isHovered || isFocused || isManualPaused || isPageHidden || isOffscreen || reducedMotion;

  // Continuous RIGHT-TO-LEFT marquee (negative X translation)
  useEffect(() => {
    if (reels.length === 0) return;
    lastTimeRef.current = null;

    const tick = (ts: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = ts;
      const dt = (ts - lastTimeRef.current) / 1000;
      lastTimeRef.current = ts;

      const seqW = seqWidthRef.current;
      if (!isPaused && seqW > 0) {
        xRef.current -= SPEED_PX_PER_SEC * dt;
        if (xRef.current <= -seqW) {
          xRef.current += seqW;
        }
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${xRef.current}px, 0, 0)`;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPaused, reels.length]);

  // Hide public strip completely when no real reels are configured
  if (!loaded || reels.length === 0) {
    return null;
  }

  const renderCard = (reel: ReelEntry, idx: number, isClone: boolean) => (
    <a
      key={`${reel._id}-${idx}-${isClone ? 'clone' : 'main'}`}
      href={reel.instagramUrl}
      target="_blank"
      rel="noreferrer"
      tabIndex={isClone ? -1 : 0}
      aria-hidden={isClone}
      aria-label={`${reel.caption} — Open on Instagram`}
      className="group relative shrink-0 w-[220px] sm:w-[250px] aspect-[9/16] bg-raw-surface border border-raw-border hover:border-raw-accent overflow-hidden flex flex-col justify-end transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-raw-accent"
    >
      {reel.videoUrl ? (
        <video
          src={reel.videoUrl}
          poster={reel.posterUrl || undefined}
          muted
          loop
          playsInline
          autoPlay={!isOffscreen && !reducedMotion}
          preload="none"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : reel.posterUrl ? (
        <img
          src={reel.posterUrl}
          alt={reel.caption}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-[#141414] flex items-center justify-center p-4 text-center">
          <span className="font-mono text-xs text-raw-muted uppercase">{reel.caption}</span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

      <div className="relative z-10 p-4 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-raw-accent uppercase">
          <span className="inline-flex items-center gap-1">
            {reel.videoUrl && <VolumeX className="w-3 h-3" />} REEL
          </span>
          <ExternalLink className="w-3.5 h-3.5 opacity-80 group-hover:opacity-100" />
        </div>
        <p className="text-sm font-medium text-raw-cream line-clamp-2 leading-snug">
          {reel.caption}
        </p>
      </div>
    </a>
  );

  return (
    <section
      ref={sectionRef}
      className="py-20 px-4 md:px-8 max-w-7xl mx-auto border-b border-raw-border overflow-hidden"
      aria-label="Why Choose Drip sense — Instagram Reels"
    >
      <div className="flex items-end justify-between gap-4 mb-6">
        <EditorialSectionTitle italicPrefix="why choose" title="DRIP SENSE" />
        <button
          type="button"
          onClick={() => setIsManualPaused((p) => !p)}
          aria-label={isManualPaused ? 'Play reels strip' : 'Pause reels strip'}
          className="mb-4 px-3 py-2 border border-raw-border bg-raw-surface hover:border-raw-accent text-raw-cream font-mono text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
        >
          {isManualPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          <span>{isManualPaused ? 'PLAY' : 'PAUSE'}</span>
        </button>
      </div>

      {reducedMotion ? (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {reels.map((r, i) => renderCard(r, i, false))}
        </div>
      ) : (
        <div
          className="relative w-full overflow-hidden"
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={() => setIsFocused(false)}
        >
          <div
            ref={trackRef}
            className="flex w-max will-change-transform"
            style={{ transform: 'translate3d(0, 0, 0)' }}
          >
            <div ref={seqRef} className="flex gap-4 pr-4 shrink-0">
              {baseSequence.map((r, i) => renderCard(r, i, false))}
            </div>
            <div aria-hidden="true" className="flex gap-4 pr-4 shrink-0">
              {baseSequence.map((r, i) => renderCard(r, i, true))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

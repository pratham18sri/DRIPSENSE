import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { useStorefront } from '../../context/StorefrontContext.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

export const RedSloganStrip: React.FC = () => {
  const { settings } = useStorefront();
  const prefersReducedMotion = useReducedMotion();

  const cfg = settings.sloganStrip;
  const items = (cfg?.items || []).filter((i) => i.text?.trim());
  const isEnabled = cfg?.enabled !== false && items.length > 0;
  const speedPxPerSec = Math.min(120, Math.max(15, cfg?.speedPxPerSec ?? 44));

  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<HTMLDivElement>(null);

  const offsetRef = useRef<number>(0);
  const seqWidthRef = useRef<number>(0);
  const [repeatCount, setRepeatCount] = useState<number>(4);
  const [manualPaused, setManualPaused] = useState(false);

  const pauseStateRef = useRef({
    hover: false,
    focus: false,
    manual: false,
    hidden: false,
    offscreen: false,
  });

  useEffect(() => {
    pauseStateRef.current.manual = manualPaused;
  }, [manualPaused]);

  // Measure single sequence width + compute seamless repeat copies
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion) return;

    const measure = () => {
      const container = containerRef.current;
      const seq = sequenceRef.current;
      if (!container || !seq) return;

      const sw = seq.offsetWidth;
      const cw = container.offsetWidth;
      if (sw > 0) {
        seqWidthRef.current = sw;
        offsetRef.current = offsetRef.current % sw;
        const needed = Math.max(4, Math.ceil(cw / sw) + 2);
        setRepeatCount(needed);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    if (sequenceRef.current) ro.observe(sequenceRef.current);
    return () => ro.disconnect();
  }, [isEnabled, items.length, prefersReducedMotion]);

  // Pause offscreen or when tab is hidden
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        pauseStateRef.current.offscreen = !entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVis = () => {
      pauseStateRef.current.hidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [isEnabled, prefersReducedMotion]);

  // Continuous linear right-to-left RAF marquee
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion) {
      if (trackRef.current) trackRef.current.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const p = pauseStateRef.current;
      const paused = p.hover || p.focus || p.manual || p.hidden || p.offscreen;
      const sw = seqWidthRef.current;

      if (!paused && sw > 0 && trackRef.current) {
        offsetRef.current = (offsetRef.current + speedPxPerSec * dt) % sw;
        trackRef.current.style.transform = `translate3d(-${offsetRef.current}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isEnabled, speedPxPerSec, prefersReducedMotion]);

  if (!isEnabled) return null;

  const renderPhrase = (phrase: { text: string; linkUrl?: string }, idx: number, isClone: boolean) => {
    const label = phrase.text.trim();
    const link = phrase.linkUrl?.trim();

    const content = (
      <span className="font-mono font-bold text-xs sm:text-[13px] tracking-[0.14em] uppercase text-[#101010] whitespace-nowrap">
        {label}
      </span>
    );

    return (
      <React.Fragment key={`${idx}-${isClone ? 'c' : 'p'}`}>
        {link && !isClone ? (
          link.startsWith('#') ? (
            <a
              href={link}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(link.slice(1))?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] px-1"
            >
              {content}
            </a>
          ) : (
            <Link
              to={link}
              className="hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] px-1"
            >
              {content}
            </Link>
          )
        ) : (
          <span className="px-1">{content}</span>
        )}
        <span
          aria-hidden="true"
          className="text-[#101010] font-black text-sm px-4 sm:px-6 select-none"
        >
          ★
        </span>
      </React.Fragment>
    );
  };

  return (
    <section
      aria-label="Drip sense Brand Slogan Banner"
      className="relative w-full h-[40px] sm:h-[46px] bg-[#FF1717] border-y border-[#101010]/20 overflow-hidden select-none flex items-center"
    >
      {prefersReducedMotion ? (
        <div className="w-full overflow-x-auto px-4 flex items-center justify-center gap-2 no-scrollbar">
          {items.map((item, i) => renderPhrase(item, i, false))}
        </div>
      ) : (
        <>
          <div
            ref={containerRef}
            className="flex-1 h-full overflow-hidden flex items-center"
            onMouseEnter={() => {
              pauseStateRef.current.hover = true;
            }}
            onMouseLeave={() => {
              pauseStateRef.current.hover = false;
            }}
            onFocusCapture={() => {
              pauseStateRef.current.focus = true;
            }}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                pauseStateRef.current.focus = false;
              }
            }}
          >
            <div ref={trackRef} className="flex items-center will-change-transform">
              {/* Primary Accessible Sequence */}
              <div ref={sequenceRef} className="flex items-center shrink-0">
                {items.map((item, i) => renderPhrase(item, i, false))}
              </div>
              {/* Decorative Seamless Repeats (Hidden from screen readers / tab order) */}
              {Array.from({ length: repeatCount - 1 }).map((_, copyIdx) => (
                <div
                  key={`copy-${copyIdx}`}
                  aria-hidden="true"
                  className="flex items-center shrink-0"
                >
                  {items.map((item, i) => renderPhrase(item, i, true))}
                </div>
              ))}
            </div>
          </div>

          {/* Unobtrusive Pause/Resume Toggle */}
          <button
            type="button"
            onClick={() => setManualPaused((p) => !p)}
            aria-label={manualPaused ? 'Resume slogan strip' : 'Pause slogan strip'}
            className="relative z-10 h-full px-3 bg-[#E01212] hover:bg-[#101010] text-[#101010] hover:text-[#F0EFDA] border-l border-[#101010]/20 flex items-center justify-center transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#101010]"
          >
            {manualPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </>
      )}
    </section>
  );
};

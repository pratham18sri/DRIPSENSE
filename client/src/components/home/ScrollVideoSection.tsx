import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useStorefront } from '../../context/StorefrontContext.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

interface ScrollVideoSectionProps {
  refreshTrigger?: number;
}

interface MediaDimensions {
  width: number;
  height: number;
}

export const ScrollVideoSection: React.FC<ScrollVideoSectionProps> = ({ refreshTrigger = 0 }) => {
  const { settings } = useStorefront();
  const prefersReducedMotion = useReducedMotion();

  const cfg = settings.campaignVideo;
  const isEnabled = cfg?.enabled !== false;
  const videoUrl = cfg?.videoUrl?.trim() || '';
  const posterUrl =
    cfg?.posterUrl?.trim() || '/uploads/brand/drip-sense-campaign-poster.webp';
  const heading = cfg?.heading?.trim() || 'DRIP IN MOTION';
  const supportingText = cfg?.supportingText?.trim() || 'See the collection in movement.';
  const focalPoint = cfg?.focalPoint || '50% 25%';
  const autoplayMuted = cfg?.autoplayMuted ?? true;
  const loop = cfg?.loop ?? true;
  const configHasAudio = cfg?.hasAudio ?? true;

  const isSaveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData);
  const shouldAutoplay = Boolean(videoUrl) && autoplayMuted && !prefersReducedMotion && !isSaveData;

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const diagonalCurtainRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const inViewRef = useRef(false);
  const userPausedRef = useRef(false);
  const attemptPlayRef = useRef<(() => void) | null>(null);

  const [nearViewport, setNearViewport] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [detectedHasAudio, setDetectedHasAudio] = useState<boolean | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [naturalSize, setNaturalSize] = useState<MediaDimensions | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const hasAudioTrack = configHasAudio && detectedHasAudio !== false;
  const isPortrait = Boolean(naturalSize && naturalSize.height > naturalSize.width);
  const aspectRatioValue = naturalSize
    ? `${naturalSize.width} / ${naturalSize.height}`
    : '16 / 9';

  const fullscreenSupported =
    typeof document !== 'undefined' &&
    (Boolean(document.fullscreenEnabled) ||
      typeof HTMLVideoElement !== 'undefined' &&
        'webkitEnterFullscreen' in HTMLVideoElement.prototype);

  // Sync URL updates / clears error cleanly
  useEffect(() => {
    setVideoError(false);
    setAutoplayBlocked(false);
    setDetectedHasAudio(null);
    setUserPaused(false);
    userPausedRef.current = false;
  }, [videoUrl]);

  // Proximity observer: delay loading video metadata/chunks until customer scrolls near the section
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !isEnabled || !videoUrl) return;

    const proxObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          proxObserver.disconnect();
        }
      },
      { rootMargin: '360px 0px' }
    );
    proxObserver.observe(section);
    return () => proxObserver.disconnect();
  }, [isEnabled, videoUrl]);

  // Keep muted state aligned cleanly
  useEffect(() => {
    const v = videoRef.current;
    if (v) v.muted = isMuted;
  }, [isMuted, videoUrl]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Playback lifecycle: muted autoplay in view with hysteresis, pause offscreen & on tab hide, preserve manual pause
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !videoUrl || !isEnabled || videoError) return;

    const attemptPlay = () => {
      if (userPausedRef.current || document.hidden || !shouldAutoplay) return;
      videoEl.muted = true;
      setIsMuted(true);
      const p = videoEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setAutoplayBlocked(false);
        }).catch(() => {
          setAutoplayBlocked(true);
          setIsPlaying(false);
        });
      }
    };
    attemptPlayRef.current = attemptPlay;

    const io = new IntersectionObserver(
      ([entry]) => {
        const ratio = entry.intersectionRatio;
        if (ratio >= 0.35) {
          if (!inViewRef.current) {
            inViewRef.current = true;
            attemptPlay();
          }
        } else if (ratio < 0.15) {
          if (inViewRef.current) {
            inViewRef.current = false;
            if (!videoEl.paused) {
              videoEl.pause();
            }
          }
        }
      },
      { threshold: [0, 0.15, 0.35] }
    );
    io.observe(videoEl);

    const onVisibility = () => {
      if (document.hidden) {
        if (!videoEl.paused) videoEl.pause();
      } else if (inViewRef.current && shouldAutoplay && !userPausedRef.current) {
        attemptPlay();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [videoUrl, isEnabled, shouldAutoplay, videoError, retryCount]);

  // Halden-inspired scroll-driven timeline (Framed -> Expand -> Immersive -> Angled Diagonal Curtain Handoff)
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion) return;
    const section = sectionRef.current;
    const frameWrap = frameWrapRef.current;
    const header = headerRef.current;
    const curtain = diagonalCurtainRef.current;
    if (!section || !frameWrap) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop & Tablet (>= 768px and comfortable viewport height >= 600px): proportional pinned sequence
      mm.add('(min-width: 768px) and (min-height: 600px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=150%',
            scrub: 0.85,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Phase A -> B -> C: Heading rises & fades; framed panel zooms smoothly to full-bleed wide viewport
        if (header) {
          tl.fromTo(
            header,
            { y: 0, opacity: 1 },
            { y: -48, opacity: 0, duration: 0.38, ease: 'none' },
            0
          );
        }

        tl.fromTo(
          frameWrap,
          { scale: 0.62, y: 24, borderRadius: '0px' },
          { scale: 1, y: -20, borderRadius: '0px', duration: 0.62, ease: 'power1.inOut' },
          0
        );

        // Phase D: Angled diagonal charcoal + red accent curtain glides up to reveal upright Categories section
        if (curtain) {
          tl.fromTo(
            curtain,
            { yPercent: 100 },
            { yPercent: 0, duration: 0.42, ease: 'none' },
            0.62
          );
        }
      });

      // Mobile / Compact / Short viewport: non-pinned scroll expansion + clean diagonal reveal (no sticky scroll trap)
      mm.add('(max-width: 767px), (max-height: 599px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            end: 'bottom 25%',
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          frameWrap,
          { scale: 0.84, y: 12 },
          { scale: 1, y: 0, duration: 0.6, ease: 'power1.out' },
          0
        );

        if (curtain) {
          tl.fromTo(
            curtain,
            { yPercent: 60 },
            { yPercent: 0, duration: 0.5, ease: 'none' },
            0.5
          );
        }
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [isEnabled, prefersReducedMotion]);

  // Refresh ScrollTrigger cleanly after section updates or video metadata resolves aspect ratio
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion) return;
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [refreshTrigger, naturalSize, isEnabled, prefersReducedMotion]);

  if (!isEnabled) return null;

  const handleLoadedMetadata = () => {
    const v = videoRef.current as
      | (HTMLVideoElement & { audioTracks?: { length: number }; mozHasAudio?: boolean })
      | null;
    if (!v) return;

    if (v.videoWidth > 0 && v.videoHeight > 0) {
      setNaturalSize((prev) =>
        prev && prev.width === v.videoWidth && prev.height === v.videoHeight
          ? prev
          : { width: v.videoWidth, height: v.videoHeight }
      );
    }

    if (v.audioTracks && typeof v.audioTracks.length === 'number') {
      setDetectedHasAudio(v.audioTracks.length > 0);
    } else if (typeof v.mozHasAudio === 'boolean') {
      setDetectedHasAudio(v.mozHasAudio);
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v || videoError) return;
    if (v.paused) {
      userPausedRef.current = false;
      setUserPaused(false);
      setAutoplayBlocked(false);
      const p = v.play();
      if (p && typeof p.then === 'function') {
        p.catch(() => {
          setAutoplayBlocked(true);
          setIsPlaying(false);
        });
      }
    } else {
      userPausedRef.current = true;
      setUserPaused(true);
      v.pause();
    }
  };

  const toggleMute = () => {
    if (!hasAudioTrack) return;
    const v = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (v) v.muted = nextMuted;
  };

  const toggleFullscreen = async () => {
    const wrap = frameWrapRef.current;
    const v = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (wrap && wrap.requestFullscreen) {
        await wrap.requestFullscreen();
      } else if (v && typeof v.webkitEnterFullscreen === 'function') {
        v.webkitEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen denial cleanly
    }
  };

  const handleRetry = () => {
    setVideoError(false);
    setAutoplayBlocked(false);
    userPausedRef.current = false;
    setUserPaused(false);
    setRetryCount((c) => c + 1);
    const v = videoRef.current;
    if (v) {
      v.load();
      const p = v.play();
      if (p && typeof p.then === 'function') {
        p.catch(() => {});
      }
    }
  };

  const showCenterPlayPrompt =
    Boolean(videoUrl) &&
    !videoError &&
    !isPlaying &&
    (autoplayBlocked || prefersReducedMotion || isSaveData || userPaused);

  return (
    <div className="relative w-full">
      <section
        ref={sectionRef}
        id="campaign-motion"
        aria-label="Drip sense Campaign Showcase"
        className="relative w-full py-12 sm:py-16 md:min-h-[92vh] flex flex-col items-center justify-center overflow-hidden border-t border-raw-border/40"
      >
        {/* Top Restraint Heading Lockup (Phase A Intro) */}
        <div
          ref={headerRef}
          className="relative z-10 text-center px-4 sm:px-6 mb-4 sm:mb-6 max-w-3xl mx-auto"
        >
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#FF4D4D] font-semibold block mb-1.5">
            DRIP SENSE // CAMPAIGN FILM
          </span>
          <h2
            className="font-display font-bold uppercase text-[#F0EFDA] tracking-[-0.04em] leading-[0.95]"
            style={{ fontSize: 'var(--text-section)' }}
          >
            {heading}
          </h2>
          {supportingText && (
            <p className="font-sans text-sm sm:text-base text-[#A6A59A] mt-2 leading-[1.55]">
              {supportingText}
            </p>
          )}
        </div>

        {/* Full-Width Expanding Media Panel (starts framed via GSAP scale, zooms edge-to-edge on scroll) */}
        <div className="relative z-10 w-full flex justify-center">
          <div
            ref={frameWrapRef}
            style={{
              aspectRatio: aspectRatioValue,
              maxWidth: isPortrait ? '430px' : '100%',
            }}
            className="relative w-full max-h-[92dvh] bg-[#0B0B0B] border-y border-[#2C2C2C] overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.85)] will-change-transform"
          >
            {videoUrl && !videoError ? (
              <video
                key={`${videoUrl}-${retryCount}`}
                ref={videoRef}
                src={videoUrl}
                poster={posterUrl}
                muted={isMuted}
                loop={loop}
                playsInline
                preload={nearViewport ? 'metadata' : 'none'}
                onLoadedMetadata={handleLoadedMetadata}
                onCanPlay={() => {
                  if (inViewRef.current && shouldAutoplay && !userPausedRef.current && !document.hidden && videoRef.current?.paused) {
                    attemptPlayRef.current?.();
                  }
                }}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  if (!loop) setIsPlaying(false);
                }}
                onError={() => {
                  setVideoError(true);
                  setIsPlaying(false);
                }}
                style={{ objectPosition: focalPoint }}
                className="w-full h-full object-contain bg-[#0B0B0B]"
              />
            ) : (
              <img
                src={posterUrl}
                alt={heading}
                style={{ objectPosition: focalPoint }}
                className="w-full h-full object-cover"
              />
            )}

            {/* Accessible Play Prompt when paused/reduced-motion/save-data/autoplay blocked */}
            {showCenterPlayPrompt && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play campaign film"
                className="absolute inset-0 m-auto w-14 h-14 sm:w-16 sm:h-16 bg-[#101010]/85 hover:bg-[#FF1717] border border-[#F0EFDA]/35 text-[#F0EFDA] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717] z-20"
              >
                <Play className="w-6 h-6 ml-0.5" />
              </button>
            )}

            {/* Playback Error Retry Overlay (Preserves genuine poster behind) */}
            {videoError && (
              <div className="absolute inset-0 flex items-end justify-start p-3 sm:p-5 bg-gradient-to-t from-black/75 via-transparent to-transparent z-20">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="min-h-[44px] px-4 bg-[#101010]/90 hover:bg-[#FF1717] border border-[#2C2C2C] text-[#F0EFDA] font-mono text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>RETRY FILM</span>
                </button>
              </div>
            )}

            {/* Compact Top-Right Player Controls (Clear of bottom diagonal curtain & mobile thumb edges) */}
            {videoUrl && !videoError && (
              <div
                className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-1.5 sm:gap-2 z-20"
                role="group"
                aria-label="Campaign video playback controls"
              >
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause campaign film' : 'Play campaign film'}
                  aria-pressed={isPlaying}
                  className="min-w-[44px] min-h-[44px] px-3 bg-[#101010]/88 hover:bg-[#FF1717] border border-[#2C2C2C] text-[#F0EFDA] flex items-center justify-center gap-1.5 font-mono text-[11px] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717]"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{isPlaying ? 'PAUSE' : 'PLAY'}</span>
                </button>

                {hasAudioTrack && (
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute campaign film' : 'Mute campaign film'}
                    aria-pressed={!isMuted}
                    className="min-w-[44px] min-h-[44px] bg-[#101010]/88 hover:bg-[#FF1717] border border-[#2C2C2C] text-[#F0EFDA] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717]"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                )}

                {fullscreenSupported && (
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    className="min-w-[44px] min-h-[44px] bg-[#101010]/88 hover:bg-[#FF1717] border border-[#2C2C2C] text-[#F0EFDA] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1717]"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Phase D: Angled Diagonal Curtain Transition into Categories (Charcoal + Red Slant Accent) */}
        <div
          ref={diagonalCurtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] sm:h-[160px] z-20 will-change-transform"
          style={{
            transform: prefersReducedMotion ? 'translateY(0)' : undefined,
          }}
        >
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="w-full h-full block"
          >
            {/* Charcoal Angled Wedge Leading Cleanly into Upright Categories */}
            <polygon points="0,120 1440,18 1440,160 0,160" fill="#101010" />
            {/* Crisp Red Leading Edge Accent */}
            <line x1="0" y1="120" x2="1440" y2="18" stroke="#FF1717" strokeWidth="2.5" />
          </svg>
        </div>
      </section>
    </div>
  );
};

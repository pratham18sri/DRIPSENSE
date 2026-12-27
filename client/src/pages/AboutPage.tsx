import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext.js';

export const AboutPage: React.FC = () => {
  const { settings } = useStorefront();
  const story = settings.brandStory;

  const title = story?.title?.trim() || 'OUR STORY';
  const label = story?.label?.trim() || 'DRIP SENSE';
  const hasPublishedStory =
    !!story?.isPublished &&
    Boolean(story.introStatement?.trim() || story.storyContent?.trim() || (story.galleryImages?.length || 0) > 0);

  const paragraphs = (story?.storyContent || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen pt-28 pb-24 text-raw-cream">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Top Minimal Brand Header */}
        <header className="border-b border-raw-border pb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-raw-accent font-semibold block">
              {label}
            </span>
            <h1 className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span
                className="font-serif italic font-semibold text-raw-cream lowercase tracking-[-0.03em] leading-none"
                style={{ fontSize: 'var(--text-italic-accent)' }}
              >
                our
              </span>
              <span
                className="font-display font-bold uppercase text-raw-accent tracking-[-0.04em] leading-[0.95]"
                style={{ fontSize: 'var(--text-section)' }}
              >
                STORY
              </span>
            </h1>
          </div>

          <img
            src="/logo/drip-sense-logo.png"
            alt={settings.brandName || 'Drip sense'}
            className="h-16 sm:h-20 w-auto object-contain shrink-0 self-start sm:self-end"
          />
        </header>

        {/* Published Story Blocks OR Honest Minimal Coming Soon State */}
        {hasPublishedStory ? (
          <div className="space-y-10">
            {story?.introStatement?.trim() && (
              <div className="bg-[#121212]/95 border-l-2 border-raw-accent border-y border-r border-y-raw-border border-r-raw-border p-6 sm:p-8">
                <p className="text-lg sm:text-xl text-raw-cream leading-relaxed font-normal">
                  {story.introStatement}
                </p>
              </div>
            )}

            {paragraphs.length > 0 && (
              <div className="bg-[#121212]/95 border border-raw-border p-6 sm:p-10 space-y-5">
                {paragraphs.map((para, idx) => (
                  <p key={idx} className="text-sm sm:text-base text-raw-muted leading-relaxed whitespace-pre-line">
                    {para}
                  </p>
                ))}
              </div>
            )}

            {story?.galleryImages && story.galleryImages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {story.galleryImages.map((img, i) => (
                  <figure
                    key={i}
                    className="bg-[#121212]/95 border border-raw-border overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-[#0B0B0B] p-4 flex items-center justify-center">
                      <img
                        src={img.url}
                        alt={img.caption || `${label} story visual ${i + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    {img.caption && (
                      <figcaption className="px-4 py-3 border-t border-raw-border font-mono text-xs text-raw-muted">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[#121212]/95 border border-raw-border p-8 sm:p-14 space-y-6">
            <p className="text-base sm:text-xl text-raw-cream leading-relaxed max-w-xl">
              Our story is coming soon.
            </p>
          </div>
        )}

        {/* Useful Collection CTA */}
        <div className="bg-[#121212]/95 border border-raw-border p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <p className="font-mono text-xs sm:text-sm text-raw-muted uppercase tracking-wider">
            Browse the current Drip sense garments available now.
          </p>
          <Link
            to="/shop"
            className="min-h-[46px] px-7 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2.5 shrink-0 transition-colors"
          >
            <span>Explore the Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

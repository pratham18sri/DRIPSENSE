import React from 'react';
import { Link } from 'react-router-dom';

interface EditorialSectionTitleProps {
  italicPrefix?: string;
  title: string;
  accentColor?: 'red' | 'cream';
  viewAllLink?: string;
  viewAllText?: string;
  className?: string;
}

export const EditorialSectionTitle: React.FC<EditorialSectionTitleProps> = ({
  italicPrefix,
  title,
  accentColor = 'red',
  viewAllLink,
  viewAllText = 'VIEW ALL',
  className = '',
}) => {
  return (
    <div
      className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-raw-border pb-3.5 mb-6 ${className}`}
    >
      <h2 className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 min-w-0">
        {italicPrefix && (
          <span
            className="font-serif italic font-semibold text-raw-cream lowercase tracking-[-0.03em] leading-none shrink-0"
            style={{ fontSize: 'var(--text-italic-accent)' }}
          >
            {italicPrefix}
          </span>
        )}
        <span
          className={`font-display font-bold uppercase tracking-[-0.04em] leading-[0.96] break-words ${
            accentColor === 'cream' ? 'text-raw-cream' : 'text-raw-accent'
          }`}
          style={{ fontSize: 'var(--text-section)' }}
        >
          {title}
        </span>
      </h2>

      {viewAllLink && (
        <Link
          to={viewAllLink}
          className="font-mono font-medium text-xs uppercase tracking-[0.1em] text-raw-cream hover:text-raw-accent transition-colors inline-flex items-center gap-1.5 shrink-0 py-1"
        >
          <span>{viewAllText}</span>
          <span className="text-raw-accent" aria-hidden="true">↗</span>
        </Link>
      )}
    </div>
  );
};

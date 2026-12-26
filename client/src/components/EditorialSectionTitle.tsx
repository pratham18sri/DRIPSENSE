import React from 'react';

interface EditorialSectionTitleProps {
  italicPrefix?: string;
  title: string;
  viewAllLink?: string;
  viewAllText?: string;
  className?: string;
}

export const EditorialSectionTitle: React.FC<EditorialSectionTitleProps> = ({
  italicPrefix,
  title,
  viewAllLink,
  viewAllText = 'VIEW ALL',
  className = '',
}) => {
  return (
    <div className={`flex items-baseline justify-between border-b border-raw-border pb-3 mb-6 ${className}`}>
      <h2 className="flex items-baseline gap-2 tracking-tight">
        {italicPrefix && (
          <span className="font-serif italic font-normal text-raw-cream text-2xl md:text-3xl lowercase">
            {italicPrefix}
          </span>
        )}
        <span className="font-display font-extrabold uppercase text-raw-accent text-3xl md:text-5xl tracking-tighter">
          {title}
        </span>
      </h2>

      {viewAllLink && (
        <a
          href={viewAllLink}
          className="font-mono text-xs uppercase tracking-widest text-raw-muted hover:text-raw-accent transition-colors flex items-center gap-1"
        >
          {viewAllText}
          <span className="text-raw-accent">↗</span>
        </a>
      )}
    </div>
  );
};

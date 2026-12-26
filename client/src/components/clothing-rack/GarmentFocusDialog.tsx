import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { RackGarmentItem } from './clothingRack.config.js';

interface GarmentFocusDialogProps {
  isOpen: boolean;
  item: RackGarmentItem | null;
  currentIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

export const GarmentFocusDialog: React.FC<GarmentFocusDialogProps> = ({
  isOpen,
  item,
  currentIndex,
  total,
  onPrev,
  onNext,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Keyboard navigation when dialog is open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onPrev, onNext, onClose]);

  // Trap focus or focus close button when opened
  useEffect(() => {
    if (isOpen && closeButtonRef.current) {
      closeButtonRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen || !item) return null;

  const formattedNumber = `${String(currentIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Focused view of ${item.name}`}
      className="ofc-det"
    >
      {/* Dimmed Backdrop Click Target */}
      <div
        className="ofc-hit"
        onClick={onClose}
        aria-label="Close focused presentation"
      />

      <div className="ofc-a ofc-ad pointer-events-none">
        {/* Enlarged Front-Facing Garment on Hanger */}
        <div
          className="ofc-big pointer-events-auto"
          role="img"
          aria-label={item.name}
          style={{
            backgroundImage: `url("${item.image}")`,
            opacity: 1,
          }}
        />

        {/* Previous Garment Arrow Button */}
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous garment (Arrow Left)"
          className="ofc-arr ofc-prev pointer-events-auto group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
        >
          <ChevronLeft className="w-5 h-5 text-[#F0EFDA] group-hover:text-[#101010] transition-colors" />
        </button>

        {/* Next Garment Arrow Button */}
        <button
          type="button"
          onClick={onNext}
          aria-label="Next garment (Arrow Right)"
          className="ofc-arr ofc-next pointer-events-auto group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
        >
          <ChevronRight className="w-5 h-5 text-[#F0EFDA] group-hover:text-[#101010] transition-colors" />
        </button>

        {/* Focused Product Info Lockup */}
        <div className="ofc-info pointer-events-auto">
          {/* Index / Total */}
          <div className="ofc-num font-mono">{formattedNumber}</div>

          {/* Product Name in Editorial Serif or Condensed Bold */}
          <div className="ofc-name font-condensed font-black tracking-tight uppercase">
            {item.name}
          </div>

          {/* Price */}
          <div className="ofc-price font-mono">{item.price}</div>

          {/* Primary Action Button: Opens actual product page */}
          <Link
            to={`/products/${item.slug}`}
            className="ofc-pill inline-flex items-center gap-2 hover:bg-[#FF1717] hover:border-[#FF1717] hover:text-white transition-colors duration-200"
          >
            <span>VIEW PRODUCT</span>
            <span aria-hidden="true">→</span>
          </Link>

          {/* Keyboard navigation hints */}
          <div className="ofc-keys font-mono">
            ← → browse · Esc close
          </div>
        </div>
      </div>

      {/* Accessible Close Button (Top Right) */}
      <button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        aria-label="Close focused presentation"
        className="ofc-close pointer-events-auto p-2 text-[#A6A59A] hover:text-[#FF1717] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717] flex items-center gap-1.5 font-mono text-xs uppercase"
        style={{ top: '24px', right: '28px' }}
      >
        <span>CLOSE</span>
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

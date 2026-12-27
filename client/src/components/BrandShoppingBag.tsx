import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

interface BrandShoppingBagProps {
  itemCount: number;
  pulseKey: number;
  onClick: () => void;
  className?: string;
}

export const BrandShoppingBag: React.FC<BrandShoppingBagProps> = ({
  itemCount,
  pulseKey,
  onClick,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isSwinging, setIsSwinging] = useState(false);

  useEffect(() => {
    if (pulseKey <= 0 || prefersReducedMotion) return;
    setIsSwinging(true);
    const timer = window.setTimeout(() => setIsSwinging(false), 620);
    return () => window.clearTimeout(timer);
  }, [pulseKey, prefersReducedMotion]);

  return (
    <>
      <style>{`
        @keyframes dsBagSwing {
          0% { transform: rotate(0deg) scale(1); }
          20% { transform: rotate(-11deg) scale(1.1); }
          45% { transform: rotate(8deg) scale(1.06); }
          70% { transform: rotate(-4deg) scale(1.02); }
          100% { transform: rotate(0deg) scale(1); }
        }
        .ds-bag-swing {
          transform-origin: 50% 6%;
          animation: dsBagSwing 0.58s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>
      <button
        type="button"
        onClick={onClick}
        data-brand-bag-target="true"
        aria-label={`Shopping Bag (${itemCount} ${itemCount === 1 ? 'item' : 'items'})`}
        className={`relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717] transition-transform ${className}`}
      >
        <div className={`relative w-8 h-9 flex items-center justify-center ${isSwinging ? 'ds-bag-swing' : ''}`}>
          {/* Branded Hanging Bag Silhouette */}
          <svg
            viewBox="0 0 36 42"
            className="w-8 h-9 overflow-visible drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
            aria-hidden="true"
          >
            {/* Bag Hanging Loop / Twin Handles */}
            <path
              d="M12 13 C12 5.5, 24 5.5, 24 13"
              fill="none"
              stroke="#F0EFDA"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M14 13 C14 7.5, 22 7.5, 22 13"
              fill="none"
              stroke="#8A1C1F"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Main Structured Bag Body (Warm Cream Matching Logo with Maroon Border) */}
            <path
              d="M6.5 13 L29.5 13 L32 37.5 C32.1 38.8, 31.1 39.8, 29.8 39.8 L6.2 39.8 C4.9 39.8, 3.9 38.8, 4 37.5 Z"
              fill="#F0EFDA"
              stroke="#2C2C2C"
              strokeWidth="1.4"
              className="group-hover:stroke-[#FF1717] transition-colors"
            />
            {/* Subtle Top Fold Gusset Line */}
            <line
              x1="6.3"
              y1="17"
              x2="29.7"
              y2="17"
              stroke="#D8D4B8"
              strokeWidth="1"
            />
            {/* Handle Eyelets */}
            <circle cx="12" cy="14.6" r="1.2" fill="#5A1215" />
            <circle cx="24" cy="14.6" r="1.2" fill="#5A1215" />
          </svg>

          {/* Actual Supplied Drip sense DS Symbol Positioned Cleanly on Bag Front */}
          <img
            src="/logo/drip-sense-symbol-maroon.png"
            alt=""
            aria-hidden="true"
            className="absolute top-[16px] left-1/2 -translate-x-1/2 w-[17px] h-[17px] object-contain pointer-events-none select-none"
          />
        </div>

        {/* Fixed-Width Item Count Badge (Does not jump navbar layout) */}
        <span
          aria-hidden="true"
          className={`absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center font-mono text-[10px] font-black leading-none transition-opacity ${
            itemCount > 0
              ? 'bg-[#FF1717] text-white opacity-100'
              : 'bg-transparent text-transparent opacity-0 pointer-events-none'
          }`}
        >
          {itemCount > 0 ? itemCount : '0'}
        </span>
      </button>
    </>
  );
};

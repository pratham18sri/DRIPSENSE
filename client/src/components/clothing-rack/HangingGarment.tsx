import React, { useRef } from 'react';
import { RackGarmentItem } from './clothingRack.config.js';

interface HangingGarmentProps {
  item: RackGarmentItem;
  index: number;
  total: number;
  hoveredIndex: number;
  isFocused: boolean;
  onHover: (index: number) => void;
  onLeave: () => void;
  onClick: (index: number) => void;
}

export const HangingGarment: React.FC<HangingGarmentProps> = ({
  item,
  index,
  total,
  hoveredIndex,
  isFocused,
  onHover,
  onLeave,
  onClick,
}) => {
  const isHovered = hoveredIndex === index;
  const buttonRef = useRef<HTMLDivElement>(null);

  // Compute horizontal displacement offset when a neighbor is hovered:
  // - If no garment is hovered, offset is 0.
  // - If this garment is hovered, offset is 0.
  // - If a garment to the right is hovered, this garment shifts left (-1 * open).
  // - If a garment to the left is hovered, this garment shifts right (+1 * open).
  const offsetDirection =
    hoveredIndex >= 0 && index !== hoveredIndex ? Math.sign(index - hoveredIndex) : 0;

  const leftPosition = `calc((var(--cx) + ${index - (total - 1) / 2} * var(--slot) * var(--ss) + ${offsetDirection} * var(--open)) * var(--u))`;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick(index);
    }
  };

  return (
    <div
      ref={buttonRef}
      role="button"
      tabIndex={0}
      data-rack-index={index}
      aria-label={`${item.name} — ${item.price}`}
      aria-haspopup="dialog"
      aria-expanded={isFocused}
      className={`ofc-g ${isHovered ? 'face' : ''}`}
      style={{
        left: leftPosition,
        visibility: isFocused ? 'hidden' : 'visible',
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') {
          onHover(index);
        }
      }}
      onClick={() => onClick(index)}
      onKeyDown={handleKeyDown}
      onFocus={() => onHover(index)}
      onBlur={() => {
        if (hoveredIndex === index) {
          onLeave();
        }
      }}
    >
      {/* Coherent Hanger + Garment Rotating Assembly pivoted at the rail hook */}
      <div className="ofc-g-body">
        {/* Render top hanger ONLY when source garment does not already include a real hanger */}
        {!item.hasBuiltInHanger && (() => {
          const isBottom = /(pants|trousers|jeans|lower)/i.test(item.category || '');
          return (
            <svg
              viewBox="0 0 220 68"
              className="ofc-hanger-svg"
              style={isBottom ? { zIndex: 3 } : undefined}
              aria-hidden="true"
            >
              {/* Chrome Hook resting on the rail */}
              <path
                d="M110 2 C110 2, 118 2, 118 11 C118 17, 110 19, 110 24 L110 31"
                fill="none"
                stroke="#D8D9DE"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {isBottom ? (
                <>
                  {/* Horizontal wooden/chrome trouser clamp bar gripping waistband */}
                  <rect
                    x="56"
                    y="29"
                    width="108"
                    height="7"
                    rx="2"
                    fill="#B97D49"
                    stroke="#7A4F2B"
                    strokeWidth="1.5"
                  />
                  {/* Left & right chrome pinch clips */}
                  <rect x="66" y="27" width="12" height="16" rx="2" fill="#C9CBD0" stroke="#5A5D63" strokeWidth="1.2" />
                  <rect x="142" y="27" width="12" height="16" rx="2" fill="#C9CBD0" stroke="#5A5D63" strokeWidth="1.2" />
                </>
              ) : (
                /* Scaled Wooden Hanger Arms aligned directly beneath collar */
                <path
                  d="M110 31 L26 60 C20 62, 22 67, 29 66 L110 43 L191 66 C198 67, 200 62, 194 60 Z"
                  fill="#B97D49"
                  stroke="#7A4F2B"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              )}
            </svg>
          );
        })()}

        <img
          src={item.image}
          alt=""
          aria-hidden="true"
          className={`ofc-garment-img ${item.hasBuiltInHanger ? 'builtin-hanger' : 'needs-hanger'}`}
        />
      </div>
    </div>
  );
};

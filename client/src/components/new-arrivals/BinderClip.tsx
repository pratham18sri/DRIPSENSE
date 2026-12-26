import React from 'react';

interface BinderClipProps {
  className?: string;
}

export const BinderClip: React.FC<BinderClipProps> = ({ className = '' }) => {
  return (
    <div
      className={`relative flex flex-col items-center select-none pointer-events-none ${className}`}
      style={{ width: '40px', height: '36px' }}
      aria-hidden="true"
    >
      <svg
        width="40"
        height="36"
        viewBox="0 0 40 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.7)]"
      >
        {/* 1. Wire Handles: Looping upwards to touch the string at top (y = 2) */}
        <path
          d="M 14 18 L 14 6 C 14 2, 26 2, 26 6 L 26 18"
          stroke="#D4D4D8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Subtle wire highlight */}
        <path
          d="M 15 17 L 15 6 C 15 3.5, 25 3.5, 25 6 L 25 17"
          stroke="#FFFFFF"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* 2. Metallic Clamp Body (Trapezoid) clamping over the top of the photo card */}
        <polygon
          points="8,18 32,18 35,32 5,32"
          fill="#1C1C1E"
          stroke="#3F3F46"
          strokeWidth="1.2"
        />

        {/* Top Rim Highlight */}
        <line x1="8" y1="18" x2="32" y2="18" stroke="#71717A" strokeWidth="1.5" />

        {/* Center Metal Spring Core */}
        <rect x="18" y="22" width="4" height="6" rx="1" fill="#71717A" />

        {/* Bottom Grip Lip with subtle shadow */}
        <line x1="5" y1="32" x2="35" y2="32" stroke="#09090B" strokeWidth="2" />
      </svg>
    </div>
  );
};

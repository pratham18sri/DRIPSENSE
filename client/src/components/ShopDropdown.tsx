import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

interface ShopDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLButtonElement>;
}

export const ShopDropdown: React.FC<ShopDropdownProps> = ({ isOpen, onClose, anchorRef }) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        (!anchorRef?.current || !anchorRef.current.contains(target))
      ) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        anchorRef?.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, anchorRef]);

  if (!isOpen) return null;

  // Categories reflecting the authentic Drip sense collection:
  // Left column: JACKETS, SHIRTS, JEANS
  // Right column: HOODIES, T-SHIRTS, PANTS, CO-ORDS
  const columnLeft = [
    { label: 'JACKETS', to: '/shop?category=jackets' },
    { label: 'SHIRTS', to: '/shop?category=shirts' },
    { label: 'JEANS', to: '/shop?category=jeans' },
  ];

  const columnRight = [
    { label: 'HOODIES', to: '/shop?category=hoodies' },
    { label: 'T-SHIRTS', to: '/shop?category=t-shirts' },
    { label: 'PANTS', to: '/shop?category=pants' },
    { label: 'CO-ORDS', to: '/shop?category=co-ords' },
  ];

  return (
    <div
      ref={dropdownRef}
      id="shop-dropdown"
      role="menu"
      aria-label="Shop categories"
      className="absolute top-full left-0 sm:left-1/2 sm:-translate-x-1/2 mt-2.5 w-[286px] bg-[#101010] border-2 border-[#FF1717] rounded-none p-3.5 z-50 shadow-2xl transition-opacity duration-150 animate-in fade-in"
    >
      {/* Top Button: SHOP ALL */}
      <Link
        to="/shop"
        role="menuitem"
        onClick={onClose}
        className="w-full h-[46px] mb-4 border border-[#F0EFDA] bg-[#101010] hover:bg-[#F0EFDA] text-[#F0EFDA] hover:text-[#101010] font-condensed font-bold text-[15px] uppercase tracking-widest flex items-center justify-center rounded-none transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1717]"
      >
        SHOP ALL
      </Link>

      {/* Two-Column Category Layout */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 pt-1">
        {/* Left Column */}
        <div className="flex flex-col space-y-3.5">
          {columnLeft.map((cat) => (
            <Link
              key={cat.label}
              to={cat.to}
              role="menuitem"
              onClick={onClose}
              className="font-condensed font-bold text-[19px] leading-tight tracking-normal text-[#F0EFDA] hover:text-[#FF1717] focus:text-[#FF1717] uppercase text-left transition-colors duration-150 focus:outline-none"
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {/* Right Column */}
        <div className="flex flex-col space-y-3.5">
          {columnRight.map((cat) => (
            <Link
              key={cat.label}
              to={cat.to}
              role="menuitem"
              onClick={onClose}
              className="font-condensed font-bold text-[19px] leading-tight tracking-normal text-[#F0EFDA] hover:text-[#FF1717] focus:text-[#FF1717] uppercase text-left transition-colors duration-150 focus:outline-none"
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

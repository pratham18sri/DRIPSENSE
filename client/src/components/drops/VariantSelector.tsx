import React from 'react';
import { DropVariant } from './drops.types.js';

interface VariantSelectorProps {
  variants: DropVariant[];
  selectedSize: string;
  selectedColor: string;
  onSelectSize: (size: string) => void;
  onSelectColor: (color: string) => void;
  showError?: boolean;
}

export const VariantSelector: React.FC<VariantSelectorProps> = ({
  variants,
  selectedSize,
  selectedColor,
  onSelectSize,
  onSelectColor,
  showError = false,
}) => {
  // Extract unique sizes preserving clothing sequence (S, M, L, XL, XXL)
  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'FREE'];
  const availableSizesSet = new Set(variants.map((v) => v.size));
  const sizes = Array.from(availableSizesSet).sort((a, b) => {
    const ia = sizeOrder.indexOf(a);
    const ib = sizeOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    return a.localeCompare(b);
  });

  // Extract unique colors
  const colorMap = new Map<string, string>();
  variants.forEach((v) => {
    if (v.colorName) {
      colorMap.set(v.colorName, v.colorHex || '#111111');
    }
  });
  const colors = Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex }));

  // Check stock for a specific size
  const getSizeStock = (size: string) => {
    const matching = variants.filter((v) => v.size === size);
    return matching.reduce((sum, v) => sum + (v.inventory?.available ?? 10), 0);
  };

  return (
    <div className="space-y-4 font-mono text-xs">
      {/* Colors (if multiple genuine colors exist) */}
      {colors.length > 1 && (
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[#A6A59A] uppercase tracking-wider text-[11px]">
              COLOUR: <strong className="text-[#F0EFDA]">{selectedColor || colors[0]?.name}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            {colors.map((c) => {
              const isSelected = (selectedColor || colors[0]?.name) === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => onSelectColor(c.name)}
                  title={c.name}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    isSelected ? 'border-[#FF1717] scale-110 shadow-md' : 'border-white/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  aria-label={`Select color ${c.name}`}
                  aria-pressed={isSelected}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Sizes */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[#A6A59A] uppercase tracking-wider text-[11px] font-semibold">
            SELECT SIZE {showError && !selectedSize && <span className="text-[#FF1717] font-bold">— REQUIRED</span>}
          </span>
          {selectedSize && (
            <span className="text-[10px] text-[#FF1717] font-bold uppercase tracking-wider">
              {getSizeStock(selectedSize) > 0 ? `${getSizeStock(selectedSize)} UNITS IN STOCK` : 'SOLD OUT'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-2">
          {sizes.map((size) => {
            const stock = getSizeStock(size);
            const isOutOfStock = stock <= 0;
            const isSelected = selectedSize === size;

            return (
              <button
                key={size}
                type="button"
                disabled={isOutOfStock}
                onClick={() => onSelectSize(size)}
                className={`py-2.5 text-xs font-bold uppercase tracking-wider border transition-all ${
                  isSelected
                    ? 'bg-[#FF1717] border-[#FF1717] text-white shadow-md'
                    : isOutOfStock
                    ? 'bg-[#101010] border-[#1C1C1C] text-[#444] line-through cursor-not-allowed'
                    : 'bg-[#181818] border-[#2C2C2C] text-[#F0EFDA] hover:border-[#FF1717] hover:text-[#FF1717]'
                }`}
                aria-label={`Size ${size}${isOutOfStock ? ' (Sold Out)' : ''}`}
                aria-pressed={isSelected}
              >
                {size}
              </button>
            );
          })}
        </div>

        {showError && !selectedSize && (
          <p className="text-[#FF1717] text-[11px] mt-1.5 font-bold uppercase tracking-wider">
            Please select a size to proceed.
          </p>
        )}
      </div>
    </div>
  );
};

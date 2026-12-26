import React, { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface ProductImageZoomProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  altText: string;
}

export const ProductImageZoom: React.FC<ProductImageZoomProps> = ({
  isOpen,
  onClose,
  imageUrl,
  altText,
}) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleZoomIn = () => setScale((s) => Math.min(3, s + 0.5));
  const handleZoomOut = () => {
    setScale((s) => {
      const next = Math.max(1, s - 0.5);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="High resolution image inspection"
    >
      {/* Zoom & Close Toolbar */}
      <div
        className="absolute top-5 right-5 z-20 flex items-center gap-2 bg-[#1A1A1A]/90 p-1.5 border border-[#333] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleZoomIn}
          className="p-2 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={scale <= 1}
          className="p-2 text-white/80 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-colors"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="p-2 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          title="Reset zoom"
          aria-label="Reset zoom"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <div className="h-4 w-px bg-white/20 mx-1" />
        <button
          type="button"
          onClick={onClose}
          className="p-2 text-[#FF1717] hover:text-white hover:bg-[#FF1717] transition-colors"
          title="Close zoom [ESC]"
          aria-label="Close zoom"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Helper Tag */}
      <div className="absolute bottom-5 left-5 z-20 font-mono text-[10px] uppercase tracking-widest text-white/60 bg-black/60 px-3 py-1.5 border border-white/10 pointer-events-none">
        {scale > 1 ? 'DRAG TO PAN · ESC TO RETURN' : 'CLICK ZOOM OR PAN TO INSPECT FABRIC WEAVE · ESC TO RETURN'}
      </div>

      {/* Image Stage */}
      <div
        className="w-full h-full flex items-center justify-center p-8 overflow-hidden cursor-zoom-out"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <img
          src={imageUrl}
          alt={altText}
          className="max-w-[90vw] max-h-[85vh] object-contain transition-transform duration-150 ease-out filter drop-shadow-2xl will-change-transform"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in',
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (scale === 1) handleZoomIn();
          }}
        />
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { X, Maximize2 } from 'lucide-react';
import gsap from 'gsap';
import { DropProduct } from './drops.types.js';
import { VariantSelector } from './VariantSelector.js';
import { PurchaseActions } from './PurchaseActions.js';
import { ProductImageZoom } from './ProductImageZoom.js';

interface ProductQuickViewProps {
  product: DropProduct | null;
  originRect: DOMRect | null;
  onClose: () => void;
  reducedMotion?: boolean;
}

export const ProductQuickView: React.FC<ProductQuickViewProps> = ({
  product,
  originRect,
  onClose,
  reducedMotion = false,
}) => {
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const modalBoxRef = useRef<HTMLDivElement>(null);
  const imagePanelRef = useRef<HTMLDivElement>(null);
  const mainImgRef = useRef<HTMLImageElement>(null);
  const detailsPanelRef = useRef<HTMLDivElement>(null);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [showSizeError, setShowSizeError] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Initialize selected size and image when product opens
  useEffect(() => {
    if (product) {
      setSelectedImage(product.coverImage);
      // Auto-select first in-stock size if available, otherwise blank for explicit pick
      const inStockVariant = product.variants.find((v) => (v.inventory?.available ?? 10) > 0);
      if (inStockVariant && product.variants.length === 1) {
        setSelectedSize(inStockVariant.size);
      } else {
        setSelectedSize('');
      }
      setSelectedColor(product.variants[0]?.colorName || '');
      setShowSizeError(false);
      setIsZoomOpen(false);

      // Lock body scroll
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [product]);

  useEffect(() => {
    if (!product || !selectedColor) return;
    const match = product.variants.find((v) => v.colorName === selectedColor && (v.images?.length ?? 0) > 0);
    if (match?.images?.[0]) {
      setSelectedImage(match.images[0]);
    }
  }, [selectedColor, product]);

  // Entrance animation (from card position into large view)
  useEffect(() => {
    if (!product || !modalBoxRef.current) return;

    if (reducedMotion || !originRect) {
      gsap.fromTo(
        modalBoxRef.current,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' }
      );
      return;
    }

    // Coordinated card-to-detail expansion
    const ctx = gsap.context(() => {
      gsap.fromTo(
        modalContainerRef.current,
        { backgroundColor: 'rgba(0,0,0,0)' },
        { backgroundColor: 'rgba(5,5,5,0.92)', duration: 0.45, ease: 'power2.out' }
      );

      gsap.fromTo(
        modalBoxRef.current,
        {
          opacity: 0,
          scale: 0.92,
          y: 20,
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.45,
          ease: 'power3.out',
        }
      );

      if (detailsPanelRef.current) {
        gsap.fromTo(
          detailsPanelRef.current,
          { opacity: 0, x: 25 },
          { opacity: 1, x: 0, duration: 0.4, delay: 0.15, ease: 'power2.out' }
        );
      }
    });

    return () => ctx.revert();
  }, [product, originRect, reducedMotion]);

  // Keyboard Escape listener
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isZoomOpen) {
          setIsZoomOpen(false);
        } else {
          handleClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, isZoomOpen]);

  if (!product) return null;

  const handleClose = () => {
    if (reducedMotion || !modalBoxRef.current) {
      onClose();
      return;
    }

    gsap.to(modalBoxRef.current, {
      opacity: 0,
      scale: 0.94,
      y: 15,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: onClose,
    });
    if (modalContainerRef.current) {
      gsap.to(modalContainerRef.current, {
        backgroundColor: 'rgba(0,0,0,0)',
        duration: 0.28,
        ease: 'power2.in',
      });
    }
  };

  const activeVariant =
    product.variants.find(
      (v) => v.size === selectedSize && (!selectedColor || v.colorName === selectedColor)
    ) || product.variants.find((v) => v.size === selectedSize);

  const availableStock = activeVariant?.inventory?.available ?? 10;

  const validatePurchase = () => {
    if (!selectedSize) {
      setShowSizeError(true);
      return false;
    }
    setShowSizeError(false);
    return true;
  };

  const colorMatchVariant = selectedColor
    ? product?.variants?.find((v) => v.colorName === selectedColor && (v.images?.length ?? 0) > 0)
    : null;
  const allImages: string[] = product
    ? Array.from(
        new Set<string>(
          colorMatchVariant?.images?.length
            ? colorMatchVariant.images
            : [product.coverImage, ...(product.images || [])]
        )
      ).filter(Boolean)
    : [];
  const rawPrice = activeVariant?.pricePaise ?? product.basePricePaise ?? product.pricePaise ?? 499900;
  const priceFormatted = `₹${(rawPrice / 100).toLocaleString('en-IN')}`;
  const rawCompare = product.compareAtPricePaise;
  const compareAtFormatted = rawCompare
    ? `₹${(rawCompare / 100).toLocaleString('en-IN')}`
    : null;

  return (
    <>
      <div
        ref={modalContainerRef}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10 backdrop-blur-md overflow-y-auto"
        onClick={handleClose}
        role="dialog"
        aria-modal="true"
        aria-label={`${product.title} Quick View`}
      >
        {/* Modal Main Box (Dark & Red Theme) */}
        <div
          ref={modalBoxRef}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl bg-[#121212] border border-[#2C2C2C] shadow-[0_25px_80px_rgba(0,0,0,0.95)] text-[#F0EFDA] overflow-hidden my-auto"
        >
          {/* Header Bar with Category, Title, & Close */}
          <div className="p-4 sm:p-5 border-b border-[#2C2C2C] flex items-center justify-between bg-[#161616]">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#FF1717] bg-[#FF1717]/15 px-2.5 py-1 border border-[#FF1717]/30">
                {product.category || 'COLLECTION DROP'}
              </span>
              <span className="font-mono text-[10px] text-[#A6A59A] uppercase tracking-widest hidden sm:inline">
                OFFICIAL DRIP SENSE PIECE
              </span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 text-[#A6A59A] hover:text-[#FF1717] hover:bg-white/5 transition-colors border border-[#2C2C2C]"
              title="Close Quick View [ESC]"
              aria-label="Close Quick View"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body: Split View Desktop, Stacked Mobile */}
          <div className="grid grid-cols-1 md:grid-cols-12 max-h-[80vh] overflow-y-auto custom-scrollbar">
            {/* Left: Product Image Stage & Thumbnails (col-span-7) */}
            <div
              ref={imagePanelRef}
              className="md:col-span-7 bg-[#0A0A0A] p-6 sm:p-8 flex flex-col justify-between items-center relative border-b md:border-b-0 md:border-r border-[#2C2C2C] min-h-[380px] sm:min-h-[460px]"
            >
              {/* Image Zoom Trigger Icon */}
              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                className="absolute top-4 right-4 z-10 p-2 bg-black/85 hover:bg-[#FF1717] text-white border border-[#333] transition-colors shadow-md"
                title="Inspect high-resolution image"
                aria-label="Inspect high-resolution image"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              {/* Main Image */}
              <div
                className="w-full flex-1 flex items-center justify-center cursor-zoom-in group"
                onClick={() => setIsZoomOpen(true)}
              >
                <img
                  ref={mainImgRef}
                  src={selectedImage}
                  alt={product.title}
                  className="max-h-[300px] sm:max-h-[420px] w-auto max-w-full object-contain filter contrast-105 drop-shadow-2xl transition-transform duration-300 group-hover:scale-102"
                />
              </div>

              {/* Multiple Thumbnails (if multiple genuine collection images exist) */}
              {allImages.length > 1 && (
                <div className="flex items-center gap-2 mt-4 overflow-x-auto max-w-full py-1">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className={`w-14 h-14 border bg-[#141414] p-1 overflow-hidden transition-all shrink-0 ${selectedImage === img
                        ? 'border-[#FF1717] scale-105 shadow-md'
                        : 'border-[#2C2C2C] opacity-70 hover:opacity-100'
                        }`}
                    >
                      <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Specifications, Variant Selector & Purchase Actions (col-span-5) */}
            <div
              ref={detailsPanelRef}
              className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-[#121212]"
            >
              <div className="space-y-4">
                {/* Title */}
                <h3 className="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight text-[#F0EFDA] leading-tight">
                  {product.title}
                </h3>

                {/* Price Display */}
                <div className="flex items-baseline gap-3 border-b border-[#2C2C2C] pb-3">
                  <span className="font-mono text-2xl font-black text-[#FF1717]">
                    {priceFormatted}
                  </span>
                  {compareAtFormatted && (
                    <span className="font-mono text-xs text-[#888] line-through">
                      {compareAtFormatted}
                    </span>
                  )}
                  <span className="font-mono text-[10px] text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 border border-emerald-800/40 uppercase">
                    IN STOCK
                  </span>
                </div>

                {/* Product Narrative / Fabric Specs */}
                <p className="font-mono text-xs text-[#A6A59A] leading-relaxed">
                  {product.description}
                </p>

                {/* Size & Color Selector */}
                <VariantSelector
                  variants={product.variants}
                  selectedSize={selectedSize}
                  selectedColor={selectedColor}
                  onSelectSize={(s) => {
                    setSelectedSize(s);
                    setShowSizeError(false);
                  }}
                  onSelectColor={setSelectedColor}
                  showError={showSizeError}
                />
              </div>

              {/* Buying CTA Controls */}
              <div className="border-t border-[#2C2C2C] pt-4 pb-[env(safe-area-inset-bottom)]">
                <PurchaseActions
                  productId={product._id}
                  productTitle={product.title}
                  variantId={activeVariant?._id}
                  slug={product.slug}
                  availableStock={availableStock}
                  selectedSize={selectedSize}
                  activeImageUrl={selectedImage}
                  sourceImageRef={mainImgRef}
                  onValidate={validatePurchase}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nested Image Lightbox Zoom */}
      <ProductImageZoom
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        imageUrl={selectedImage}
        altText={product.title}
      />
    </>
  );
};

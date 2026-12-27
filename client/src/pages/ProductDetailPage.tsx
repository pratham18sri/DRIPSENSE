import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  Plus,
  Minus,
  ArrowLeft,
  Loader2,
  Ruler,
  Check,
  Maximize2,
  X,
  Zap,
  ChevronDown,
  ShieldCheck,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { apiRequest, formatINR } from '../lib/api.js';
import { useCart } from '../context/CartContext.js';
import { useWishlist } from '../context/WishlistContext.js';
import { RawProductCard } from '../components/RawProductCard.js';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selected variant state
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [unitCm, setUnitCm] = useState(true); // default CM unless specified
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [sizePrompt, setSizePrompt] = useState('');
  const [cartError, setCartError] = useState('');
  const [storePolicy, setStorePolicy] = useState<any>(null);
  const primaryImgRef = useRef<HTMLImageElement | null>(null);
  const pendingActionRef = useRef(false);

  // Image zoom lightbox modal state
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState(1);

  // Accordion state (Shipping, Returns, Authenticity)
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  const { addItem, openCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  // Fetch product data
  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      setError(null);
      try {
        const [data, settRes] = await Promise.all([
          apiRequest<{ product: any }>(`/products/${slug}`),
          apiRequest<{ settings: any }>('/content/settings').catch(() => ({ settings: null })),
        ]);
        setProduct(data.product);
        if (settRes?.settings) setStorePolicy(settRes.settings);

        // Select unique available color if multiple exist; require explicit size selection when multiple sizes exist
        const vars = data.product.variants || [];
        if (vars.length > 0) {
          const uniqueColors = Array.from(new Set(vars.map((v: any) => v.colorName).filter(Boolean)));
          const uniqueSizes = Array.from(new Set(vars.map((v: any) => v.size).filter(Boolean)));
          if (uniqueColors.length >= 1) setSelectedColor(String(uniqueColors[0]));
          if (uniqueSizes.length === 1) setSelectedSize(String(uniqueSizes[0]));
          else setSelectedSize('');
        } else {
          setSelectedSize('');
        }
      } catch (err: any) {
        setError(err.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    }

    if (slug) fetchProduct();
  }, [slug]);

  // Handle ESC key for image lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && zoomImage) {
        setZoomImage(null);
        setZoomScale(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomImage]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF1717] animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen pt-28 px-4 text-center">
        <h2 className="font-display font-black text-3xl uppercase text-[#F0EFDA] mb-4">
          PIECE NOT FOUND
        </h2>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 border border-[#2C2C2C] text-[#F0EFDA] font-mono text-xs uppercase tracking-wider hover:border-[#FF1717] hover:text-[#FF1717] transition-colors"
        >
          RETURN TO CATALOG
        </Link>
      </div>
    );
  }

  // Find active variant matching selectedSize & selectedColor
  const activeVariant =
    selectedSize
      ? product.variants?.find(
          (v: any) => v.size === selectedSize && (!selectedColor || v.colorName === selectedColor)
        ) || product.variants?.find((v: any) => v.size === selectedSize)
      : null;

  const availableStock = activeVariant ? (activeVariant?.inventory?.available ?? 0) : 0;
  const totalProductStock = (product.variants || []).reduce(
    (s: number, v: any) => s + (v.inventory?.available ?? 0),
    0
  );
  const isOutOfStock = selectedSize ? availableStock <= 0 : totalProductStock <= 0;

  // Render strictly configured sizes & colors (never invent S/M/L/XL)
  const allSizes: string[] = Array.from(
    new Set(product.variants?.map((v: any) => v.size) || [])
  ).filter((s): s is string => Boolean(s));

  const allColors: any[] = [];
  const colorSet = new Set<string>();
  for (const v of product.variants || []) {
    if (v.colorName && !colorSet.has(v.colorName)) {
      colorSet.add(v.colorName);
      allColors.push({ name: v.colorName, hex: v.colorHex || '#111111' });
    }
  }

  // Genuine pricing only — never fabricate a compareAtPricePaise or percentage discount
  const currentPricePaise = activeVariant?.pricePaise || product.basePricePaise || 0;
  const compareAtPricePaise =
    product.compareAtPricePaise && product.compareAtPricePaise > currentPricePaise
      ? product.compareAtPricePaise
      : 0;

  const discountPercent =
    compareAtPricePaise > currentPricePaise
      ? Math.round(((compareAtPricePaise - currentPricePaise) / compareAtPricePaise) * 100)
      : 0;

  const handleAddToCart = async () => {
    setCartError('');
    if (allSizes.length > 0 && !selectedSize) {
      setSizePrompt('Please select a size.');
      return;
    }
    setSizePrompt('');
    if (pendingActionRef.current || !activeVariant || isOutOfStock || currentPricePaise <= 0 || addingToCart || buyingNow) return;
    pendingActionRef.current = true;
    setAddingToCart(true);
    try {
      await addItem(activeVariant._id, quantity, {
        imageUrl: galleryImages[0] || product.cutoutImage || product.coverImage,
        sourceEl: primaryImgRef.current,
        productTitle: product.title,
        size: selectedSize,
      });
      setAddedFeedback(true);
    } catch (err: any) {
      setCartError(err.message || 'Could not add item to bag.');
    } finally {
      pendingActionRef.current = false;
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    setCartError('');
    if (allSizes.length > 0 && !selectedSize) {
      setSizePrompt('Please select a size.');
      return;
    }
    setSizePrompt('');
    if (pendingActionRef.current || !activeVariant || isOutOfStock || currentPricePaise <= 0 || addingToCart || buyingNow) return;
    pendingActionRef.current = true;
    setBuyingNow(true);
    try {
      await addItem(activeVariant._id, quantity, { skipFlyAnimation: true });
      navigate('/checkout');
    } catch (err: any) {
      setCartError(err.message || 'Could not initiate checkout.');
    } finally {
      pendingActionRef.current = false;
      setBuyingNow(false);
    }
  };

  const wishlisted = isWishlisted(product._id);

  // Compile multi-angle image gallery filtered by selected color when color-specific imagery exists
  const colorVariant = selectedColor
    ? product.variants?.find((v: any) => v.colorName === selectedColor && v.images?.length > 0)
    : null;
  const rawImages: string[] = [];
  if (colorVariant?.images?.length > 0) {
    rawImages.push(...colorVariant.images);
  } else {
    if (product.coverImage) rawImages.push(product.coverImage);
    if (Array.isArray(product.images)) {
      for (const img of product.images) {
        if (typeof img === 'string') rawImages.push(img);
        else if (img && typeof img.url === 'string') rawImages.push(img.url);
      }
    }
  }
  if (rawImages.length === 0) {
    if (activeVariant?.cutoutImage) rawImages.push(activeVariant.cutoutImage);
    else if (product.cutoutImage) rawImages.push(product.cutoutImage);
  }

  const galleryImages = Array.from(new Set(rawImages.filter(Boolean)));

  // Verified size chart ONLY — never fabricate rows when absent
  const verifiedMeasurements: any[] = product.sizeChart?.measurements || [];
  const hasSizeChart = verifiedMeasurements.length > 0;
  const isPants =
    (product.category || '').toLowerCase().includes('pant') ||
    (product.category || '').toLowerCase().includes('jean');

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 md:px-8 text-[#F0EFDA] max-w-7xl mx-auto">
      {/* Back Link */}
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#A6A59A] hover:text-[#FF1717] transition-colors mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>BACK TO CATALOG</span>
      </Link>

      {/* THREE-COLUMN DESKTOP LAYOUT (Matching Reference Video at 00:09 - 00:16) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 border-b border-[#2C2C2C] pb-16 items-start">
        {/* LEFT COLUMN (~33% width / lg:col-span-4): Title, Brand & Measurement Table */}
        <div className="lg:col-span-4 flex flex-col space-y-8 lg:sticky lg:top-24 self-start">
          <div>
            <div className="flex items-center justify-between border-b border-[#2C2C2C] pb-2 mb-4">
              <span className="font-mono text-xs uppercase tracking-widest text-[#A6A59A] font-bold">
                DRIP SENSE
              </span>
              <button
                onClick={() => toggleWishlist(product._id)}
                className="text-[#A6A59A] hover:text-[#FF1717] transition-colors p-1"
                aria-label="Wishlist"
              >
                <Heart
                  className={`w-4 h-4 ${
                    wishlisted ? 'fill-[#FF1717] text-[#FF1717]' : ''
                  }`}
                />
              </button>
            </div>

            {/* Condensed Uppercase Product Name */}
            <h1
              className="font-display font-bold uppercase tracking-[-0.04em] text-[#F0EFDA] leading-[0.98] mb-4 break-words"
              style={{ fontSize: 'clamp(1.75rem, 3.6vw, 3rem)' }}
            >
              {product.title}
            </h1>

            <span className="inline-block font-mono text-xs uppercase tracking-widest text-[#FF1717] bg-[#141414] px-2.5 py-1 border border-[#2C2C2C] mb-6">
              CATEGORY: {product.category || 'STREETWEAR'}
            </span>
          </div>

          {/* Size Chart Table — Verified Measurements ONLY */}
          <div className="bg-[#101010] border border-[#2C2C2C] p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#2C2C2C] pb-2.5">
              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#F0EFDA] uppercase tracking-wider">
                <Ruler className="w-3.5 h-3.5 text-[#FF1717]" />
                <span>SIZE GUIDE</span>
              </div>
              {hasSizeChart && (
                <button
                  type="button"
                  onClick={() => setUnitCm(!unitCm)}
                  className="font-mono text-xs uppercase tracking-wider text-[#FF4D4D] hover:underline font-semibold cursor-pointer"
                >
                  UNIT: {unitCm ? 'CM' : 'IN'}
                </button>
              )}
            </div>

            {hasSizeChart ? (
              <>
                <table className="w-full font-mono text-xs text-left">
                  <thead>
                    <tr className="text-[#A6A59A] border-b border-[#2C2C2C]">
                      <th className="pb-2">SIZE</th>
                      {isPants ? (
                        <>
                          <th className="pb-2">WAIST</th>
                          <th className="pb-2">HIP</th>
                          <th className="pb-2">INSEAM</th>
                        </>
                      ) : (
                        <>
                          <th className="pb-2">CHEST</th>
                          <th className="pb-2">SLEEVE</th>
                          <th className="pb-2">LENGTH</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#222222]">
                    {verifiedMeasurements.map((row: any) => {
                      const isSelected = selectedSize === row.size;
                      const fmtVal = (cmVal?: number, inVal?: number) => {
                        const val = cmVal ?? inVal;
                        if (val === undefined || val === null) return '—';
                        if (row.unit === 'in') {
                          return unitCm ? Math.round(val * 2.54) : val;
                        }
                        return unitCm ? val : (val / 2.54).toFixed(1);
                      };
                      return (
                        <tr
                          key={row.size}
                          className={
                            isSelected
                              ? 'text-[#FF4D4D] font-semibold bg-[#FF1717]/10 transition-colors'
                              : 'text-[#F0EFDA] transition-colors'
                          }
                        >
                          <td className="py-2.5 font-semibold">{row.size}</td>
                          {isPants ? (
                            <>
                              <td className="py-2.5">{fmtVal(row.waist ?? row.waistCm)}</td>
                              <td className="py-2.5">{fmtVal(row.hips ?? row.hipCm)}</td>
                              <td className="py-2.5">{fmtVal(row.inseam)}</td>
                            </>
                          ) : (
                            <>
                              <td className="py-2.5">{fmtVal(row.chest ?? row.chestCm)}</td>
                              <td className="py-2.5">{fmtVal(row.sleeve ?? row.sleeveCm)}</td>
                              <td className="py-2.5">{fmtVal(row.length ?? row.lengthCm)}</td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {(product.sizeChart?.fitNotes || product.modelMeasurements) && (
                  <p className="text-xs text-[#A6A59A] pt-1">
                    {product.sizeChart?.fitNotes || product.modelMeasurements}
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs text-[#A6A59A] leading-relaxed">
                Size guide unavailable — measurements have not been published for this garment yet.
              </p>
            )}
          </div>
        </div>

        {/* CENTER COLUMN (~42% width / lg:col-span-5): Vertical Scrolling Garment Gallery */}
        <div className="lg:col-span-5 flex flex-col space-y-8">
          {galleryImages.map((imgSrc, idx) => (
            <div
              key={`gallery-${idx}`}
              className="w-full bg-[#0D0D0D] border border-[#222222] p-6 sm:p-10 flex flex-col items-center justify-center min-h-[460px] md:min-h-[520px] relative group overflow-hidden shadow-2xl"
            >
              {/* Image Zoom Trigger Icon */}
              <button
                type="button"
                onClick={() => {
                  setZoomImage(imgSrc);
                  setZoomScale(1);
                }}
                title="Expand and zoom image"
                aria-label="Expand image"
                className="absolute top-4 right-4 z-10 p-2 bg-[#141414]/80 border border-[#2C2C2C] text-[#A6A59A] hover:text-[#FF1717] hover:border-[#FF1717] transition-all opacity-75 group-hover:opacity-100 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              <div
                className="w-full h-full flex items-center justify-center relative cursor-zoom-in"
                onClick={() => {
                  setZoomImage(imgSrc);
                  setZoomScale(1);
                }}
              >
                <img
                  ref={idx === 0 ? primaryImgRef : undefined}
                  src={imgSrc}
                  alt={`${product.title} view ${idx + 1}`}
                  className="max-h-[480px] max-w-full object-contain filter drop-shadow-[0_20px_35px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Color swatch picker under primary image */}
              {idx === 0 && allColors.length > 0 && (
                <div className="flex items-center gap-3 mt-6 border-t border-[#2C2C2C] pt-4 w-full justify-center">
                  <span className="font-mono text-xs text-[#A6A59A] uppercase tracking-widest font-semibold">
                    COLOR: {selectedColor}
                  </span>
                  <div className="flex gap-2">
                    {allColors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        style={{ backgroundColor: c.hex }}
                        className={`w-6 h-6 rounded-none border transition-all ${
                          selectedColor === c.name
                            ? 'border-[#FF1717] scale-110 ring-2 ring-[#FF1717]/40'
                            : 'border-[#2C2C2C] hover:scale-105'
                        }`}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* RIGHT COLUMN (~25% width / lg:col-span-3): Price, Purchase & Details */}
        <div className="lg:col-span-3 flex flex-col space-y-6 lg:sticky lg:top-24 self-start">
          {/* Price & Discount (Genuine Only) */}
          <div className="flex items-baseline justify-between border-b border-[#2C2C2C] pb-4">
            <div>
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[#FF4D4D] block tracking-tight tabular-nums">
                {currentPricePaise > 0 ? formatINR(currentPricePaise) : 'PRICE PENDING'}
              </span>
              {compareAtPricePaise > currentPricePaise && (
                <span className="font-mono text-xs sm:text-sm text-[#A6A59A] line-through tabular-nums mt-0.5 block">
                  {formatINR(compareAtPricePaise)}
                </span>
              )}
            </div>
            {discountPercent > 0 && (
              <span className="bg-[#FF1717] text-white font-mono text-xs font-bold tabular-nums px-2.5 py-1 uppercase tracking-wider shadow-sm">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          {/* Size Selector (Strict Configured Variants Only) */}
          <div>
            <div className="flex justify-between items-center mb-2.5">
              <span className="font-mono text-xs uppercase tracking-widest text-[#A6A59A] font-semibold">
                SELECT SIZE
              </span>
              <span className="font-mono text-xs text-[#FF4D4D] font-semibold">
                {selectedSize
                  ? isOutOfStock
                    ? 'SOLD OUT'
                    : `${availableStock} IN STOCK`
                  : allSizes.length === 0
                  ? 'UNCONFIGURED'
                  : 'CHOOSE SIZE'}
              </span>
            </div>
            {allSizes.length === 0 ? (
              <p className="text-xs text-[#A6A59A] border border-[#2C2C2C] bg-[#141414] p-3">
                No variants configured yet.
              </p>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {allSizes.map((s) => {
                  const vMatch =
                    product.variants?.find(
                      (v: any) => v.size === s && (!selectedColor || v.colorName === selectedColor)
                    ) || product.variants?.find((v: any) => v.size === s);
                  const vStock = vMatch?.inventory?.available ?? 0;
                  const isSelected = selectedSize === s;
                  const isSoldOutSize = vStock <= 0;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={isSoldOutSize}
                      onClick={() => {
                        setSelectedSize(s);
                        setSizePrompt('');
                      }}
                      className={`py-3 font-mono text-xs font-semibold uppercase tracking-wider border transition-colors ${
                        isSoldOutSize
                          ? 'bg-[#101010] border-[#222222] text-[#555] line-through cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#FF1717] border-[#FF1717] text-white shadow-md cursor-pointer'
                          : 'bg-[#141414] border-[#2C2C2C] text-[#F0EFDA] hover:border-[#FF1717] hover:text-[#FF1717] cursor-pointer'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            )}
            {sizePrompt && (
              <p className="font-mono text-xs text-[#FF4D4D] mt-2 font-semibold">
                {sizePrompt}
              </p>
            )}
          </div>

          {/* Quantity Stepper & Add to Cart */}
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-[#2C2C2C] bg-[#141414] h-12 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 h-full text-[#A6A59A] hover:text-[#FF1717] transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-xs px-3 font-bold text-[#F0EFDA]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                disabled={quantity >= availableStock}
                className="px-3 h-full text-[#A6A59A] hover:text-[#FF1717] transition-colors disabled:opacity-30 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Solid Red Add to Bag Button */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock || addingToCart || buyingNow}
              className="flex-1 min-h-[48px] bg-[#FF1717] hover:bg-[#E01414] disabled:bg-[#2C2C2C] disabled:text-[#A6A59A] text-white font-display font-black text-sm tracking-widest uppercase transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              {addingToCart ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : addedFeedback ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>ADDED TO BAG</span>
                </>
              ) : isOutOfStock ? (
                'OUT OF STOCK'
              ) : (
                'ADD TO BAG'
              )}
            </button>
          </div>

          {cartError && (
            <div role="alert" className="p-3 bg-[#FF1717]/15 border border-[#FF1717]/40 text-[#FF4D4D] font-mono text-xs">
              {cartError}
            </div>
          )}

          {addedFeedback && (
            <div
              role="status"
              className="p-3 bg-emerald-950/40 border border-emerald-600/50 text-emerald-300 font-mono text-xs flex flex-wrap items-center justify-between gap-2"
            >
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
                <Check className="w-4 h-4 text-emerald-400" />
                Added to Bag
              </span>
              <div className="flex items-center gap-4 text-[11px] tracking-wider font-bold">
                <button
                  type="button"
                  onClick={openCart}
                  className="underline text-white hover:text-[#FF1717] py-1 uppercase"
                >
                  View Bag →
                </button>
                <button
                  type="button"
                  onClick={() => setAddedFeedback(false)}
                  className="text-[#A6A59A] hover:text-white py-1 uppercase"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}

          {/* Direct Buy Now Button */}
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isOutOfStock || addingToCart || buyingNow}
            className="w-full h-12 border-2 border-[#FF1717] bg-[#FF1717]/10 hover:bg-[#FF1717] text-[#FF1717] hover:text-white font-display font-black text-sm tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            {buyingNow ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Zap className="w-4 h-4 fill-current" />
                <span>BUY NOW</span>
              </>
            )}
          </button>

          {/* Compact Description (Verified Only) */}
          {product.description && (
            <div className="font-sans text-sm sm:text-[15px] leading-[1.6] text-[#F0EFDA]/90 border-t border-[#2C2C2C] pt-4">
              {product.description}
            </div>
          )}

          {/* Material & Care (Verified Only) */}
          {(product.fabricDetails || product.careInstructions) && (
            <div className="space-y-2 border-t border-[#2C2C2C] pt-4 text-xs text-[#A6A59A] tracking-wider">
              <span className="font-mono font-semibold text-[#F0EFDA] block uppercase">
                MATERIAL &amp; CARE
              </span>
              {product.fabricDetails && <p>• {product.fabricDetails}</p>}
              {product.careInstructions && <p>• {product.careInstructions}</p>}
            </div>
          )}

          {/* Store Policy Accordions (Configured Policies Only) */}
          <div className="border-t border-[#2C2C2C] pt-2 divide-y divide-[#222222] text-xs">
            {storePolicy?.shippingRules && (
              <div className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'shipping' ? null : 'shipping')}
                  className="w-full flex items-center justify-between text-left text-[#F0EFDA] hover:text-[#FF1717] transition-colors py-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#FF1717]" />
                    <span className="font-mono font-semibold uppercase tracking-wider">
                      SHIPPING CONFIGURATION
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordion === 'shipping' ? 'rotate-180 text-[#FF1717]' : 'text-[#A6A59A]'
                    }`}
                  />
                </button>
                {openAccordion === 'shipping' && (
                  <div className="pt-2 pb-1 text-xs text-[#A6A59A] leading-relaxed">
                    Standard shipping rate: {formatINR(storePolicy.shippingRules.standardRatePaise || 0)}.
                    {storePolicy.shippingRules.freeShippingThresholdPaise > 0 &&
                      ` Complimentary standard shipping on orders above ${formatINR(storePolicy.shippingRules.freeShippingThresholdPaise)}.`}
                  </div>
                )}
              </div>
            )}

            {storePolicy?.returnsPolicy && (
              <div className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'returns' ? null : 'returns')}
                  className="w-full flex items-center justify-between text-left text-[#F0EFDA] hover:text-[#FF1717] transition-colors py-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-[#FF1717]" />
                    <span className="font-mono font-semibold uppercase tracking-wider">
                      RETURNS &amp; EXCHANGES
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordion === 'returns' ? 'rotate-180 text-[#FF1717]' : 'text-[#A6A59A]'
                    }`}
                  />
                </button>
                {openAccordion === 'returns' && (
                  <div className="pt-2 pb-1 text-xs text-[#A6A59A] leading-relaxed">
                    Return window configured at {storePolicy.returnsPolicy.returnWindowDays} days from delivery.{' '}
                    {storePolicy.returnsPolicy.allowExchanges ? 'Size exchanges supported subject to stock availability.' : ''}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {product.related && product.related.length > 0 && (
        <div className="mt-20">
          <div className="flex items-baseline justify-between border-b border-[#2C2C2C] pb-3 mb-6">
            <h3 className="font-display font-black text-2xl md:text-3xl uppercase text-[#F0EFDA] tracking-tight">
              PAIR WITH
            </h3>
            <span className="font-mono text-xs uppercase text-[#A6A59A]">
              CURATED COMPLEMENTS
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {product.related.map((p: any) => (
              <RawProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Image Zoom Lightbox Modal */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 select-none"
          onClick={() => {
            setZoomImage(null);
            setZoomScale(1);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Image Zoom Lightbox"
        >
          {/* Lightbox Controls */}
          <div
            className="absolute top-5 right-5 z-20 flex items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomScale((prev) => Math.min(prev + 0.3, 2.5))}
              className="p-2 border border-[#2C2C2C] bg-[#141414] text-[#F0EFDA] hover:text-[#FF1717] hover:border-[#FF1717] transition-colors"
              title="Zoom In"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((prev) => Math.max(prev - 0.3, 0.8))}
              className="p-2 border border-[#2C2C2C] bg-[#141414] text-[#F0EFDA] hover:text-[#FF1717] hover:border-[#FF1717] transition-colors"
              title="Zoom Out"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomImage(null);
                setZoomScale(1);
              }}
              className="p-2 border border-[#2C2C2C] bg-[#141414] text-[#F0EFDA] hover:text-[#FF1717] hover:border-[#FF1717] transition-colors"
              title="Close [ESC]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Zoomed Image Stage */}
          <div
            className="max-w-4xl max-h-[85vh] flex items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={zoomImage}
              alt={product.title}
              style={{
                transform: `scale(${zoomScale})`,
                transition: 'transform 0.2s ease-out',
              }}
              className="max-w-full max-h-[80vh] object-contain cursor-grab active:cursor-grabbing drop-shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

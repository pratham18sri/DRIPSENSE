import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Zap, ArrowRight, Check, Loader2 } from 'lucide-react';
import { useCart } from '../../context/CartContext.js';

interface PurchaseActionsProps {
  productId: string;
  productTitle?: string;
  variantId?: string;
  slug: string;
  availableStock: number;
  selectedSize: string;
  activeImageUrl?: string;
  sourceImageRef?: React.RefObject<HTMLImageElement | null>;
  onValidate: () => boolean;
  onAddedToCart?: () => void;
}

export const PurchaseActions: React.FC<PurchaseActionsProps> = ({
  productTitle,
  variantId,
  slug,
  availableStock,
  selectedSize,
  activeImageUrl,
  sourceImageRef,
  onValidate,
  onAddedToCart,
}) => {
  const { addItem, openCart } = useCart();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pendingRef = useRef(false);

  const isOutOfStock = availableStock <= 0;

  const handleAddToCart = async () => {
    if (pendingRef.current || adding || buying) return;
    setErrorMsg(null);

    if (!onValidate()) return;
    if (!variantId) {
      setErrorMsg('Please select a size first.');
      return;
    }

    pendingRef.current = true;
    setAdding(true);
    try {
      await addItem(variantId, quantity, {
        imageUrl: activeImageUrl,
        sourceEl: sourceImageRef?.current || null,
        productTitle,
        size: selectedSize,
      });
      setJustAdded(true);
      if (onAddedToCart) onAddedToCart();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to add item to bag.');
    } finally {
      pendingRef.current = false;
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (pendingRef.current || adding || buying) return;
    setErrorMsg(null);

    if (!onValidate()) return;
    if (!variantId) {
      setErrorMsg('Please select a size first.');
      return;
    }

    pendingRef.current = true;
    setBuying(true);
    try {
      await addItem(variantId, quantity, { skipFlyAnimation: true });
      navigate('/checkout');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to initiate purchase.');
      pendingRef.current = false;
      setBuying(false);
    }
  };

  return (
    <div className="space-y-3 font-mono">
      {/* Quantity Stepper & Stock status */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center border border-[#2C2C2C] bg-[#161616] h-11">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1 || isOutOfStock}
            className="w-10 h-full flex items-center justify-center text-[#A6A59A] hover:text-white hover:bg-white/5 disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-sm font-bold"
            aria-label="Decrease quantity"
          >
            -
          </button>
          <span className="w-12 text-center text-xs font-bold text-[#F0EFDA] select-none">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
            disabled={quantity >= availableStock || isOutOfStock}
            className="w-10 h-full flex items-center justify-center text-[#A6A59A] hover:text-white hover:bg-white/5 disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-sm font-bold"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <span className="text-[11px] text-[#A6A59A] uppercase tracking-wider">
          {isOutOfStock ? (
            <span className="text-[#FF1717] font-bold">SOLD OUT</span>
          ) : (
            `MAX: ${availableStock} UNITS`
          )}
        </span>
      </div>

      {/* Error message */}
      {errorMsg && (
        <div className="p-2.5 bg-[#FF1717]/15 border border-[#FF1717]/40 text-[#FF1717] text-[11px] uppercase tracking-wider font-bold">
          {errorMsg}
        </div>
      )}

      {/* Success banner with View Bag & Continue Shopping */}
      {justAdded && (
        <div
          role="status"
          className="p-3 bg-emerald-950/50 border border-emerald-600/50 text-emerald-300 text-[11px] uppercase tracking-wider font-bold flex flex-wrap items-center justify-between gap-2"
        >
          <span className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ADDED TO BAG
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openCart}
              className="underline hover:text-white text-[10px] py-1"
            >
              VIEW BAG →
            </button>
            <button
              type="button"
              onClick={() => setJustAdded(false)}
              className="text-emerald-400/80 hover:text-white text-[10px] py-1"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      )}

      {/* Action Buttons: Add to Bag & Buy Now */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={adding || buying || isOutOfStock}
          className="w-full min-h-[46px] py-3.5 px-4 bg-[#1E1E1E] hover:bg-white hover:text-black text-[#F0EFDA] border border-[#333] hover:border-white font-display font-extrabold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
        >
          {adding ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#FF1717]" />
          ) : (
            <>
              <ShoppingBag className="w-4 h-4 text-[#FF1717]" />
              <span>ADD TO BAG</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={adding || buying || isOutOfStock}
          className="w-full min-h-[46px] py-3.5 px-4 bg-[#FF1717] hover:bg-[#D61010] text-white font-display font-extrabold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
        >
          {buying ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : (
            <>
              <Zap className="w-4 h-4 fill-white text-white" />
              <span>BUY NOW</span>
            </>
          )}
        </button>
      </div>

      {/* View Full Product Details Link */}
      <div className="pt-2 text-center">
        <Link
          to={`/product/${slug}`}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-semibold text-[#A6A59A] hover:text-[#FF1717] transition-colors group"
        >
          <span>VIEW FULL PRODUCT DETAILS</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 text-[#FF1717]" />
        </Link>
      </div>
    </div>
  );
};

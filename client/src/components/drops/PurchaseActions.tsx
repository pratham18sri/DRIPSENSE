import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Zap, ArrowRight, Check, Loader2 } from 'lucide-react';
import { useCart } from '../../context/CartContext.js';

interface PurchaseActionsProps {
  productId: string;
  variantId?: string;
  slug: string;
  availableStock: number;
  selectedSize: string;
  onValidate: () => boolean;
  onAddedToCart?: () => void;
}

export const PurchaseActions: React.FC<PurchaseActionsProps> = ({
  variantId,
  slug,
  availableStock,
  selectedSize,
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

  const isOutOfStock = availableStock <= 0;

  const handleAddToCart = async () => {
    if (adding || buying) return;
    setErrorMsg(null);

    if (!onValidate()) return;
    if (!variantId) {
      setErrorMsg('Please select a size first.');
      return;
    }

    setAdding(true);
    try {
      await addItem(variantId, quantity);
      setJustAdded(true);
      if (onAddedToCart) onAddedToCart();
      setTimeout(() => setJustAdded(false), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to add item to bag.');
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (adding || buying) return;
    setErrorMsg(null);

    if (!onValidate()) return;
    if (!variantId) {
      setErrorMsg('Please select a size first.');
      return;
    }

    setBuying(true);
    try {
      await addItem(variantId, quantity);
      navigate('/checkout');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to initiate purchase.');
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

      {/* Success banner with View Bag */}
      {justAdded && (
        <div className="p-2.5 bg-emerald-950/40 border border-emerald-600/50 text-emerald-300 text-[11px] uppercase tracking-wider font-bold flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            ADDED TO SHOPPING BAG!
          </span>
          <button
            type="button"
            onClick={openCart}
            className="underline hover:text-white text-[10px]"
          >
            VIEW BAG →
          </button>
        </div>
      )}

      {/* Action Buttons: Add to Cart & Buy Now */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={adding || buying || isOutOfStock}
          className="w-full py-3.5 px-4 bg-[#1E1E1E] hover:bg-white hover:text-black text-[#F0EFDA] border border-[#333] hover:border-white font-display font-extrabold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
        >
          {adding ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#FF1717]" />
          ) : (
            <>
              <ShoppingBag className="w-4 h-4 text-[#FF1717]" />
              <span>ADD TO CART</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={adding || buying || isOutOfStock}
          className="w-full py-3.5 px-4 bg-[#FF1717] hover:bg-[#D61010] text-white font-display font-extrabold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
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

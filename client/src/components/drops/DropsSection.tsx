import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../lib/api.js';
import { DropProduct } from './drops.types.js';
import { FloatingDropsGallery } from './FloatingDropsGallery.js';
import { ProductQuickView } from './ProductQuickView.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

interface DropsSectionProps {
  products?: any[];
  title?: string;
  subtitle?: string;
  isStandalonePage?: boolean;
}

export const DropsSection: React.FC<DropsSectionProps> = ({
  products: initialProducts,
}) => {
  const [products, setProducts] = useState<DropProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<DropProduct | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);
  const [loading, setLoading] = useState(false);
  const reducedMotion = useReducedMotion();

  // Load products & Drops section configuration
  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      setProducts(initialProducts);
      return;
    }

    async function loadProducts() {
      setLoading(true);
      try {
        const [data, secRes] = await Promise.all([
          apiRequest<{ products: any[] }>('/products?limit=24'),
          apiRequest<{ sections: any[] }>('/content/sections').catch(() => ({ sections: [] })),
        ]);
        const active = (data?.products || []).filter(
          (p) => p && p.status === 'active' && !p.isDemoData && Number(p.basePricePaise) > 0
        );
        const dropsSection = (secRes?.sections || []).find((s) => s.sectionKey === 'drops');
        if (dropsSection && Array.isArray(dropsSection.selectedProductIds) && dropsSection.selectedProductIds.length > 0) {
          const ordered = dropsSection.selectedProductIds
            .map((id: any) => active.find((p) => String(p._id) === String(id)))
            .filter(Boolean);
          setProducts(ordered);
        } else {
          setProducts(active);
        }
      } catch (err) {
        console.error('Error loading drops products:', err);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [initialProducts]);

  const handleSelectProduct = (product: DropProduct, rect: DOMRect) => {
    setSelectedProduct(product);
    setOriginRect(rect);
  };

  const handleCloseQuickView = () => {
    setSelectedProduct(null);
    setOriginRect(null);
  };

  return (
    <section
      id="drops"
      aria-label="Latest Drops Floating Gallery"
      className="relative w-full h-[100dvh] max-h-[100dvh] pt-20 pb-4 bg-[#0A0A0A]/75 text-[#F0EFDA] overflow-hidden select-none flex flex-col justify-between"
    >
      {/* Background Subtle Atmospheric Vignette with Ambient Red Backlight Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(40,15,15,0.45)_0%,_rgba(15,10,10,0.85)_65%,_#0A0A0A_100%)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] max-w-full h-[450px] bg-[#FF1717]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Screen Reader Accessible Title */}
      <h1 className="sr-only">LATEST DROPS - DRIP SENSE FLOATING ARCHIVE</h1>

      {/* Floating Gallery Experience */}
      <div className="relative z-10 w-full h-[calc(100dvh-100px)] flex flex-col justify-between px-2 sm:px-4">
        {loading && products.length === 0 ? (
          <div className="flex-1 flex items-center justify-center font-mono text-xs uppercase tracking-widest text-[#A6A59A]">
            LOADING DRIP SENSE ARCHIVE...
          </div>
        ) : (
          <FloatingDropsGallery
            products={products}
            onSelectProduct={handleSelectProduct}
            reducedMotion={reducedMotion}
          />
        )}
      </div>

      {/* Quick View Modal (Dark & Red Combo) */}
      <ProductQuickView
        product={selectedProduct}
        originRect={originRect}
        onClose={handleCloseQuickView}
        reducedMotion={reducedMotion}
      />
    </section>
  );
};

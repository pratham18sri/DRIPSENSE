import { useMemo, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';
import { RackGarmentItem } from '../components/clothing-rack/clothingRack.config.js';

interface UseRackAssetsOptions {
  products?: any[];
}

export function useRackAssets({ products = [] }: UseRackAssetsOptions = {}): {
  garments: RackGarmentItem[];
  loading: boolean;
} {
  const [wardrobeConfigIds, setWardrobeConfigIds] = useState<string[] | null>(null);
  const [showSoldOut, setShowSoldOut] = useState<boolean>(false);

  useEffect(() => {
    apiRequest<{ sections: any[] }>('/content/sections')
      .then((res) => {
        const w = (res.sections || []).find((s) => s.sectionKey === 'wardrobe');
        if (w) {
          setShowSoldOut(!!w.showSoldOut);
          if (Array.isArray(w.selectedProductIds) && w.selectedProductIds.length > 0) {
            setWardrobeConfigIds(w.selectedProductIds.map((id: any) => String(id)));
          }
        }
      })
      .catch(() => {});
  }, []);

  const garments = useMemo(() => {
    // Strictly active, non-demo, wardrobe-eligible garments with clean PNG cutout or full-garment studio photo
    const eligible = (products || []).filter((p) => {
      if (!p || p.status !== 'active' || p.isDemoData || Number(p.basePricePaise) <= 0) return false;
      if (p.wardrobeEligible === false) return false;
      const img = p.cutoutImage || p.coverImage;
      if (!img) return false;
      if (!showSoldOut && Array.isArray(p.variants) && p.variants.length > 0) {
        const hasStock = p.variants.some((v: any) => (v.inventory?.available ?? 0) > 0);
        if (!hasStock) return false;
      }
      return Boolean(p.wardrobeEligible && p.cutoutImage);
    });

    const ordered =
      wardrobeConfigIds && wardrobeConfigIds.length > 0
        ? wardrobeConfigIds.map((id) => eligible.find((p) => String(p._id) === id)).filter(Boolean)
        : eligible;

    return ordered.map((p: any) => ({
      id: p._id,
      slug: p.slug,
      name: p.title,
      category: p.categoryName || p.category || 'COLLECTION',
      price: `₹${(Number(p.basePricePaise || 0) / 100).toLocaleString('en-IN')}`,
      pricePaise: p.basePricePaise,
      image: p.cutoutImage || p.coverImage,
      fallbackImage: p.coverImage,
      hasBuiltInHanger: !!p.hasBuiltInHanger,
      wardrobeEligible: true,
      inStock: true,
    }));
  }, [products, wardrobeConfigIds, showSoldOut]);

  return {
    garments,
    loading: false,
  };
}

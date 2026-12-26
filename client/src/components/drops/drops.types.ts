export interface DropVariant {
  _id: string;
  size: string;
  colorName?: string;
  colorHex?: string;
  pricePaise?: number;
  images?: string[];
  inventory?: {
    available: number;
    reserved?: number;
  };
}

export interface DropProduct {
  _id: string;
  title: string;
  slug: string;
  category: string;
  categoryName?: string;
  basePricePaise?: number;
  pricePaise?: number;
  compareAtPricePaise?: number;
  description: string;
  coverImage: string;
  cutoutImage?: string;
  images?: string[];
  variants: DropVariant[];
  status?: string;
  featured?: boolean;
}

export interface CollageCardLayout {
  id: string;
  slug: string;
  xPercent: number; // Center X percentage (0 - 100)
  yPercent: number; // Center Y percentage (0 - 100)
  widthPx: number;  // Base width on desktop
  heightPx: number; // Base height on desktop
  zIndex: number;
  depth: number;    // Parallax sensitivity (0.01 - 0.05)
  floatDuration: number;
  floatDelay: number;
  rotationDeg: number;
  isFeatured?: boolean;
}

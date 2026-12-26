export interface RackGarmentItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: string;
  pricePaise: number;
  image: string;
  fallbackImage?: string;
  inStock?: boolean;
  hasBuiltInHanger?: boolean;
  wardrobeEligible?: boolean;
}

export const DEFAULT_RACK_GARMENTS: RackGarmentItem[] = [];

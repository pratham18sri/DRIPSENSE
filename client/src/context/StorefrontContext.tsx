import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../lib/api.js';

export interface SloganStripItem {
  text: string;
  linkUrl?: string;
}

export interface StorefrontSettings {
  brandName: string;
  tagline?: string;
  contactPhone?: string;
  owners?: { name: string; phone: string; roleLabel?: string }[];
  locationSummary?: string;
  socialLinks?: { instagram?: string; twitter?: string };
  backgroundTexture?: {
    enabled: boolean;
    textureUrl: string;
    overlayOpacity: number;
  };
  sloganStrip?: {
    enabled: boolean;
    speedPxPerSec: number;
    items: SloganStripItem[];
  };
  campaignVideo?: {
    enabled: boolean;
    videoUrl: string;
    posterUrl: string;
    heading: string;
    supportingText: string;
    focalPoint: string;
    autoplayMuted: boolean;
    loop: boolean;
    hasAudio?: boolean;
  };
  campaignHero?: {
    displayMode: 'campaign_background';
    imageUrl: string;
    focalPoint: string;
    eyebrow: string;
    headingPrefix: string;
    headingHighlight: string;
    supportingText: string;
  };
  brandStory?: {
    title: string;
    label: string;
    introStatement: string;
    storyContent: string;
    galleryImages: { url: string; caption?: string }[];
    isPublished: boolean;
  };
  shippingRules?: any;
  returnsPolicy?: any;
}

const DEFAULT_SETTINGS: StorefrontSettings = {
  brandName: 'Drip sense',
  tagline: 'Streetwear & Drip Culture',
  locationSummary: 'Operating from Hisar, Haryana & Agra, Uttar Pradesh.',
  owners: [
    { name: 'Pratham', phone: '+91 70177 89326', roleLabel: 'Co-Founder' },
    { name: 'Priyanshu', phone: '+91 94859 04720', roleLabel: 'Co-Founder' },
    { name: 'Sachin', phone: '+91 98709 04536', roleLabel: 'Co-Founder' },
  ],
  backgroundTexture: {
    enabled: true,
    textureUrl: '/textures/charcoal-texture.webp',
    overlayOpacity: 0.42,
  },
  sloganStrip: {
    enabled: true,
    speedPxPerSec: 44,
    items: [
      { text: 'DRIP SENSE', linkUrl: '/' },
      { text: 'WEAR YOUR OWN SIGNAL', linkUrl: '/drops' },
      { text: 'EXPLORE THE WARDROBE', linkUrl: '#wardrobe' },
      { text: 'YOUR NEXT ROTATION', linkUrl: '/new' },
      { text: 'MAKE IT YOURS', linkUrl: '/shop' },
    ],
  },
  campaignVideo: {
    enabled: true,
    videoUrl: '/uploads/brand/drip-sense-campaign-film.mp4',
    posterUrl: '/uploads/brand/drip-sense-campaign-poster.webp',
    heading: 'DRIP IN MOTION',
    supportingText: 'See the collection in movement.',
    focalPoint: '50% 25%',
    autoplayMuted: true,
    loop: true,
    hasAudio: true,
  },
  campaignHero: {
    displayMode: 'campaign_background',
    imageUrl: '/uploads/brand/drip-sense-hero-campaign-1344.webp',
    focalPoint: '50% 20%',
    eyebrow: 'DRESS THE UNCONVENTIONAL',
    headingPrefix: 'WEAR THE STREETWEAR',
    headingHighlight: '"DRIP SENSE"',
    supportingText:
      'Graphic tees, panelled jerseys, zip hoodies, and wide-leg lowers crafted under the Drip sense identity.',
  },
  brandStory: {
    title: 'OUR STORY',
    label: 'DRIP SENSE',
    introStatement: '',
    storyContent: '',
    galleryImages: [],
    isPublished: false,
  },
};

interface StorefrontContextValue {
  settings: StorefrontSettings;
  loaded: boolean;
  refreshSettings: () => Promise<void>;
}

const StorefrontContext = createContext<StorefrontContextValue>({
  settings: DEFAULT_SETTINGS,
  loaded: false,
  refreshSettings: async () => {},
});

export const StorefrontProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StorefrontSettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiRequest<{ settings: StorefrontSettings }>('/content/settings');
      if (res?.settings) {
        setSettings((prev) => ({
          ...prev,
          ...res.settings,
          backgroundTexture: res.settings.backgroundTexture || prev.backgroundTexture,
          sloganStrip:
            res.settings.sloganStrip && res.settings.sloganStrip.items?.length
              ? res.settings.sloganStrip
              : {
                  enabled: res.settings.sloganStrip?.enabled ?? true,
                  speedPxPerSec: res.settings.sloganStrip?.speedPxPerSec ?? 44,
                  items: prev.sloganStrip!.items,
                },
          campaignVideo: res.settings.campaignVideo || prev.campaignVideo,
          campaignHero: res.settings.campaignHero || prev.campaignHero,
          brandStory: res.settings.brandStory || prev.brandStory,
        }));
      }
    } catch {
      // Retain honest defaults on transient error
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <StorefrontContext.Provider value={{ settings, loaded, refreshSettings }}>
      {children}
    </StorefrontContext.Provider>
  );
};

export const useStorefront = () => useContext(StorefrontContext);

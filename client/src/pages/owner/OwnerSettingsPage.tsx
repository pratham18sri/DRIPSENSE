import React, { useEffect, useState } from 'react';
import {
  Settings,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Store,
  Truck,
  Percent,
  RotateCcw,
  Share2,
  Cpu,
  Image as ImageIcon,
  Film,
  Sparkles,
  BookOpen,
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

export const OwnerSettingsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const [brandName, setBrandName] = useState('Drip sense');
  const [tagline, setTagline] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [displayTimezone, setDisplayTimezone] = useState('Asia/Kolkata');
  const [accentColor, setAccentColor] = useState('#FF1717');
  const [logoUrl, setLogoUrl] = useState('');

  // Owners & Operating Locations
  const [owners, setOwners] = useState<{ name: string; phone: string; roleLabel?: string }[]>([
    { name: 'Pratham', phone: '+91 70177 89326', roleLabel: 'Co-Founder' },
    { name: 'Priyanshu', phone: '+91 94859 04720', roleLabel: 'Co-Founder' },
    { name: 'Sachin', phone: '+91 98709 04536', roleLabel: 'Co-Founder' },
  ]);
  const [locationSummary, setLocationSummary] = useState(
    'Operating from Hisar, Haryana & Agra, Uttar Pradesh.'
  );

  // Announcement Bar
  const [announcementEnabled, setAnnouncementEnabled] = useState(false);
  const [announcementText, setAnnouncementText] = useState(
    'New Drip sense articles available in Shop All.'
  );
  const [announcementLink, setAnnouncementLink] = useState('/shop');

  // Shipping Rules
  const [standardRateRupees, setStandardRateRupees] = useState('150');
  const [freeShippingThresholdRupees, setFreeShippingThresholdRupees] = useState('2000');
  const [expressRateRupees, setExpressRateRupees] = useState('350');
  const [codAvailable, setCodAvailable] = useState(false);

  // Tax Rules
  const [taxRatePercent, setTaxRatePercent] = useState('12');
  const [includedInPrice, setIncludedInPrice] = useState(true);

  // Returns Policy
  const [returnWindowDays, setReturnWindowDays] = useState('7');
  const [allowExchanges, setAllowExchanges] = useState(true);

  // Social Links
  const [instagram, setInstagram] = useState('');
  const [twitter, setTwitter] = useState('');

  // Integrations
  const [simulatorEnabled, setSimulatorEnabled] = useState(true);

  // Shared Storefront Background Texture
  const [textureEnabled, setTextureEnabled] = useState(true);
  const [textureUrl, setTextureUrl] = useState('/textures/charcoal-texture.webp');
  const [overlayOpacity, setOverlayOpacity] = useState(0.42);

  // Red Horizontal Slogan Strip
  const [stripEnabled, setStripEnabled] = useState(true);
  const [stripSpeed, setStripSpeed] = useState(44);
  const [stripItems, setStripItems] = useState<{ text: string; linkUrl?: string }[]>([
    { text: 'DRIP SENSE', linkUrl: '/' },
    { text: 'WEAR YOUR OWN SIGNAL', linkUrl: '/drops' },
    { text: 'EXPLORE THE WARDROBE', linkUrl: '#wardrobe' },
    { text: 'YOUR NEXT ROTATION', linkUrl: '/new' },
    { text: 'MAKE IT YOURS', linkUrl: '/shop' },
  ]);

  // Scroll-Driven Campaign Video Section
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [videoUrl, setVideoUrl] = useState('/uploads/brand/drip-sense-campaign-film.mp4');
  const [posterUrl, setPosterUrl] = useState('/uploads/brand/drip-sense-campaign-poster.webp');
  const [videoHeading, setVideoHeading] = useState('DRIP IN MOTION');
  const [videoSupporting, setVideoSupporting] = useState('See the collection in movement.');
  const [videoFocalPoint, setVideoFocalPoint] = useState('50% 25%');
  const [videoAutoplayMuted, setVideoAutoplayMuted] = useState(true);
  const [videoLoop, setVideoLoop] = useState(true);
  const [videoHasAudio, setVideoHasAudio] = useState(true);

  // Homepage Campaign Hero
  const [heroImageUrl, setHeroImageUrl] = useState('/uploads/brand/drip-sense-hero-campaign-1344.webp');
  const [heroFocalPoint, setHeroFocalPoint] = useState('50% 20%');
  const [heroEyebrow, setHeroEyebrow] = useState('DRESS THE UNCONVENTIONAL');
  const [heroHeadingPrefix, setHeroHeadingPrefix] = useState('WEAR THE STREETWEAR');
  const [heroHeadingHighlight, setHeroHeadingHighlight] = useState('"DRIP SENSE"');
  const [heroSupportingText, setHeroSupportingText] = useState(
    'Graphic tees, panelled jerseys, zip hoodies, and wide-leg lowers crafted under the Drip sense identity.'
  );

  // Brand Story (/about)
  const [storyTitle, setStoryTitle] = useState('OUR STORY');
  const [storyLabel, setStoryLabel] = useState('DRIP SENSE');
  const [storyPublishedIntro, setStoryPublishedIntro] = useState('');
  const [storyPublishedBody, setStoryPublishedBody] = useState('');
  const [storyPublishedImages, setStoryPublishedImages] = useState<{ url: string; caption?: string }[]>([]);
  const [storyDraftIntro, setStoryDraftIntro] = useState('');
  const [storyDraftBody, setStoryDraftBody] = useState('');
  const [storyDraftImages, setStoryDraftImages] = useState<{ url: string; caption?: string }[]>([]);
  const [storyIsPublished, setStoryIsPublished] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [previewStoryOpen, setPreviewStoryOpen] = useState(false);

  const handleMediaUpload = async (file: File, targetKey: string): Promise<string | null> => {
    setUploadingKey(targetKey);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/owner/media/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      return data.asset?.url || null;
    } catch (err: any) {
      setError(err.message || 'Media upload failed.');
      return null;
    } finally {
      setUploadingKey(null);
    }
  };

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/owner/content/settings');
      const s = res.settings;
      if (s) {
        setBrandName(s.brandName || 'Drip sense');
        setTagline(s.tagline || '');
        setContactEmail(s.contactEmail || '');
        setContactPhone(s.contactPhone || '');
        setCurrency(s.currency || 'INR');
        setDisplayTimezone(s.displayTimezone || 'Asia/Kolkata');
        setAccentColor(s.accentColor || '#FF1717');
        setLogoUrl(s.logoUrl || '');
        if (Array.isArray(s.owners) && s.owners.length > 0) setOwners(s.owners);
        if (s.locationSummary) setLocationSummary(s.locationSummary);

        if (s.announcementBar) {
          setAnnouncementEnabled(s.announcementBar.enabled ?? true);
          setAnnouncementText(s.announcementBar.text || '');
          setAnnouncementLink(s.announcementBar.linkUrl || '/shop');
        }

        if (s.shippingRules) {
          setStandardRateRupees(Math.round((s.shippingRules.standardRatePaise || 15000) / 100).toString());
          setFreeShippingThresholdRupees(
            Math.round((s.shippingRules.freeShippingThresholdPaise || 200000) / 100).toString()
          );
          setExpressRateRupees(Math.round((s.shippingRules.expressRatePaise || 35000) / 100).toString());
          setCodAvailable(s.shippingRules.codAvailable ?? false);
        }

        if (s.taxRules) {
          setTaxRatePercent((s.taxRules.taxRatePercent || 12).toString());
          setIncludedInPrice(s.taxRules.includedInPrice ?? true);
        }

        if (s.returnsPolicy) {
          setReturnWindowDays((s.returnsPolicy.returnWindowDays || 7).toString());
          setAllowExchanges(s.returnsPolicy.allowExchanges ?? true);
        }

        if (s.socialLinks) {
          setInstagram(s.socialLinks.instagram || '');
          setTwitter(s.socialLinks.twitter || '');
        }

        if (s.integrations) {
          setSimulatorEnabled(s.integrations.simulatorEnabled ?? true);
        }

        if (s.backgroundTexture) {
          setTextureEnabled(s.backgroundTexture.enabled ?? true);
          setTextureUrl(s.backgroundTexture.textureUrl || '/textures/charcoal-texture.webp');
          setOverlayOpacity(s.backgroundTexture.overlayOpacity ?? 0.42);
        }

        if (s.sloganStrip) {
          setStripEnabled(s.sloganStrip.enabled ?? true);
          setStripSpeed(s.sloganStrip.speedPxPerSec ?? 44);
          if (Array.isArray(s.sloganStrip.items) && s.sloganStrip.items.length > 0) {
            setStripItems(s.sloganStrip.items);
          }
        }

        if (s.campaignVideo) {
          setVideoEnabled(s.campaignVideo.enabled ?? true);
          setVideoUrl(
            s.campaignVideo.videoUrl || '/uploads/brand/drip-sense-campaign-film.mp4'
          );
          setPosterUrl(
            s.campaignVideo.posterUrl || '/uploads/brand/drip-sense-campaign-poster.webp'
          );
          setVideoHeading(s.campaignVideo.heading || 'DRIP IN MOTION');
          setVideoSupporting(
            s.campaignVideo.supportingText || 'See the collection in movement.'
          );
          setVideoFocalPoint(s.campaignVideo.focalPoint || '50% 25%');
          setVideoAutoplayMuted(s.campaignVideo.autoplayMuted ?? true);
          setVideoLoop(s.campaignVideo.loop ?? true);
          setVideoHasAudio(s.campaignVideo.hasAudio ?? true);
        }

        if (s.campaignHero) {
          setHeroImageUrl(
            s.campaignHero.imageUrl || '/uploads/brand/drip-sense-hero-campaign-1344.webp'
          );
          setHeroFocalPoint(s.campaignHero.focalPoint || '50% 20%');
          setHeroEyebrow(s.campaignHero.eyebrow || 'DRESS THE UNCONVENTIONAL');
          setHeroHeadingPrefix(s.campaignHero.headingPrefix || 'WEAR THE STREETWEAR');
          setHeroHeadingHighlight(s.campaignHero.headingHighlight || '"DRIP SENSE"');
          setHeroSupportingText(
            s.campaignHero.supportingText ||
              'Graphic tees, panelled jerseys, zip hoodies, and wide-leg lowers crafted under the Drip sense identity.'
          );
        }

        if (s.brandStory) {
          setStoryTitle(s.brandStory.title || 'OUR STORY');
          setStoryLabel(s.brandStory.label || 'DRIP SENSE');
          setStoryPublishedIntro(s.brandStory.introStatement || '');
          setStoryPublishedBody(s.brandStory.storyContent || '');
          setStoryPublishedImages(s.brandStory.galleryImages || []);
          setStoryDraftIntro(
            s.brandStory.draftIntro ?? s.brandStory.introStatement ?? ''
          );
          setStoryDraftBody(
            s.brandStory.draftStory ?? s.brandStory.storyContent ?? ''
          );
          setStoryDraftImages(
            s.brandStory.draftGalleryImages ?? s.brandStory.galleryImages ?? []
          );
          setStoryIsPublished(!!s.brandStory.isPublished);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load store settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        brandName,
        tagline,
        contactEmail,
        contactPhone,
        currency,
        displayTimezone,
        accentColor,
        logoUrl,
        owners,
        locationSummary,
        operatingLocations: locationSummary
          .replace(/^Operating from\s*/i, '')
          .replace(/\.$/, '')
          .split('&')
          .map((x) => x.trim())
          .filter(Boolean),
        announcementBar: {
          enabled: announcementEnabled,
          text: announcementText,
          linkUrl: announcementLink,
        },
        shippingRules: {
          standardRatePaise: Math.round(Number(standardRateRupees) * 100),
          freeShippingThresholdPaise: Math.round(Number(freeShippingThresholdRupees) * 100),
          expressRatePaise: Math.round(Number(expressRateRupees) * 100),
          codAvailable,
        },
        taxRules: {
          taxRatePercent: Number(taxRatePercent),
          includedInPrice,
        },
        returnsPolicy: {
          returnWindowDays: Number(returnWindowDays),
          allowExchanges,
        },
        socialLinks: {
          instagram,
          twitter,
        },
        integrations: {
          simulatorEnabled,
        },
        backgroundTexture: {
          enabled: textureEnabled,
          textureUrl,
          overlayOpacity: Math.min(0.9, Math.max(0, Number(overlayOpacity))),
        },
        sloganStrip: {
          enabled: stripEnabled,
          speedPxPerSec: Math.min(120, Math.max(15, Number(stripSpeed) || 44)),
          items: stripItems.filter((i) => i.text.trim().length > 0),
        },
        campaignVideo: {
          enabled: videoEnabled,
          videoUrl: videoUrl.trim(),
          posterUrl: posterUrl.trim(),
          heading: videoHeading.trim() || 'DRIP IN MOTION',
          supportingText: videoSupporting.trim(),
          focalPoint: videoFocalPoint,
          autoplayMuted: videoAutoplayMuted,
          loop: videoLoop,
          hasAudio: videoHasAudio,
        },
        campaignHero: {
          displayMode: 'campaign_background',
          imageUrl: heroImageUrl.trim() || '/uploads/brand/drip-sense-hero-campaign-1344.webp',
          focalPoint: heroFocalPoint,
          eyebrow: heroEyebrow.trim() || 'DRESS THE UNCONVENTIONAL',
          headingPrefix: heroHeadingPrefix.trim() || 'WEAR THE STREETWEAR',
          headingHighlight: heroHeadingHighlight.trim() || '"DRIP SENSE"',
          supportingText: heroSupportingText.trim(),
        },
        brandStory: {
          title: storyTitle.trim() || 'OUR STORY',
          label: storyLabel.trim() || 'DRIP SENSE',
          introStatement: storyPublishedIntro,
          storyContent: storyPublishedBody,
          galleryImages: storyPublishedImages,
          draftIntro: storyDraftIntro,
          draftStory: storyDraftBody,
          draftGalleryImages: storyDraftImages,
          isPublished: storyIsPublished,
        },
      };

      await apiRequest('/owner/content/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      setSuccess('Store parameters saved and deployed to live application.');
    } catch (err: any) {
      setError(err.message || 'Failed to update store settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-raw-accent"></span>
            <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
              GLOBAL CONFIGURATION
            </span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tighter text-raw-cream">
            STORE SETTINGS
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1">
            Configure atelier branding, shipping rates, taxation policy, and operational integrations.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest transition-colors shadow-lg shadow-raw-accent/20"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>SAVE CONFIGURATION</span>
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 bg-red-950/40 border border-raw-accent text-raw-accent font-mono text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500 text-emerald-400 font-mono text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
          <span className="text-xs uppercase tracking-widest">LOADING SETTINGS REGISTRY...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Brand & Contact Identity */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-raw-border pb-3">
              <Store className="w-4 h-4 text-raw-accent" />
              <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                1. BRAND IDENTITY & CONTACT DETAILS
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Brand Name</label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Editorial Tagline</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Concierge Email (Optional)</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Optional verified store email"
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Primary Phone</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Operating Locations Display Copy
                </label>
                <input
                  type="text"
                  value={locationSummary}
                  onChange={(e) => setLocationSummary(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div className="md:col-span-2 space-y-2 pt-2 border-t border-raw-border">
                <span className="block text-raw-muted uppercase text-[10px] font-bold">
                  OWNERS & STOREFRONT CONTACTS
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {owners.map((owner, idx) => (
                    <div key={idx} className="p-3 bg-raw-bg border border-raw-border grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9px] text-raw-muted uppercase mb-1">Owner Name</label>
                        <input
                          type="text"
                          value={owner.name}
                          onChange={(e) => {
                            const copy = [...owners];
                            copy[idx] = { ...copy[idx], name: e.target.value };
                            setOwners(copy);
                          }}
                          className="w-full bg-raw-surface border border-raw-border px-2 py-1.5 text-raw-cream"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-raw-muted uppercase mb-1">Contact Phone</label>
                        <input
                          type="text"
                          value={owner.phone}
                          onChange={(e) => {
                            const copy = [...owners];
                            copy[idx] = { ...copy[idx], phone: e.target.value };
                            setOwners(copy);
                          }}
                          className="w-full bg-raw-surface border border-raw-border px-2 py-1.5 text-raw-cream"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Store Currency</label>
                <input
                  type="text"
                  value={currency}
                  disabled
                  className="w-full bg-raw-bg/50 border border-raw-border px-3 py-2 text-raw-muted cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Display Timezone</label>
                <input
                  type="text"
                  value={displayTimezone}
                  disabled
                  className="w-full bg-raw-bg/50 border border-raw-border px-3 py-2 text-raw-muted cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Announcement Ribbon */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-raw-border pb-3">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-raw-accent" />
                <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                  2. TOP ANNOUNCEMENT BANNER
                </h2>
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-mono text-xs">
                <input
                  type="checkbox"
                  checked={announcementEnabled}
                  onChange={(e) => setAnnouncementEnabled(e.target.checked)}
                  className="accent-raw-accent"
                />
                <span className="text-raw-cream uppercase text-[11px]">ENABLE BANNER</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Ribbon Text</label>
                <input
                  type="text"
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>
              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Target Click URL</label>
                <input
                  type="text"
                  value={announcementLink}
                  onChange={(e) => setAnnouncementLink(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Shipping & Logistics Rules */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-raw-border pb-3">
              <Truck className="w-4 h-4 text-raw-accent" />
              <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                3. SHIPPING RATES & THRESHOLDS (INR)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Standard Delivery Fee (₹)
                </label>
                <input
                  type="number"
                  value={standardRateRupees}
                  onChange={(e) => setStandardRateRupees(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Free Shipping Threshold (₹)
                </label>
                <input
                  type="number"
                  value={freeShippingThresholdRupees}
                  onChange={(e) => setFreeShippingThresholdRupees(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Express Delivery Fee (₹)
                </label>
                <input
                  type="number"
                  value={expressRateRupees}
                  onChange={(e) => setExpressRateRupees(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Taxation & Returns */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-raw-border pb-3">
              <Percent className="w-4 h-4 text-raw-accent" />
              <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                4. TAXATION & RETURN TIMELINES
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Applicable GST (%)
                </label>
                <input
                  type="number"
                  value={taxRatePercent}
                  onChange={(e) => setTaxRatePercent(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Return Window (Days)
                </label>
                <input
                  type="number"
                  value={returnWindowDays}
                  onChange={(e) => setReturnWindowDays(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  id="exchanges"
                  checked={allowExchanges}
                  onChange={(e) => setAllowExchanges(e.target.checked)}
                  className="accent-raw-accent"
                />
                <label htmlFor="exchanges" className="text-raw-cream uppercase text-[10px] font-bold cursor-pointer">
                  ALLOW SIZE EXCHANGES
                </label>
              </div>
            </div>
          </div>

          {/* Section 5: Social Channels */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-raw-border pb-3">
              <Share2 className="w-4 h-4 text-raw-accent" />
              <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                5. EDITORIAL SOCIAL CHANNELS
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>
              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">Twitter / X URL</label>
                <input
                  type="url"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 6: Payment Simulator Mode */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-raw-border pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-raw-accent" />
                <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                  6. LOCAL DEVELOPMENT PAYMENT SIMULATOR
                </h2>
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-mono text-xs">
                <input
                  type="checkbox"
                  checked={simulatorEnabled}
                  onChange={(e) => setSimulatorEnabled(e.target.checked)}
                  className="accent-raw-accent"
                />
                <span className="text-raw-cream uppercase text-[11px] font-bold">SIMULATOR ACTIVE</span>
              </label>
            </div>
            <p className="font-mono text-xs text-raw-muted">
              When simulator mode is active, customers can complete payment testing with 1-click test simulation without requiring live bank credentials or UPI routing.
            </p>
          </div>

          {/* Section 7: Storefront Shared Background Texture */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-raw-border pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-raw-accent" />
                <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                  7. STOREFRONT BACKGROUND TEXTURE
                </h2>
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-mono text-xs">
                <input
                  type="checkbox"
                  checked={textureEnabled}
                  onChange={(e) => setTextureEnabled(e.target.checked)}
                  className="accent-raw-accent"
                />
                <span className="text-raw-cream uppercase text-[11px] font-bold">TEXTURE ACTIVE</span>
              </label>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono text-xs">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">
                    Texture Image Path or Uploaded Asset
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={textureUrl}
                      onChange={(e) => setTextureUrl(e.target.value)}
                      className="flex-1 min-w-[200px] bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    />
                    <label className="px-4 py-2 border border-raw-border bg-raw-bg hover:border-raw-accent text-raw-cream cursor-pointer inline-flex items-center gap-2 shrink-0">
                      <Upload className="w-3.5 h-3.5 text-raw-accent" />
                      <span>{uploadingKey === 'texture' ? 'UPLOADING...' : 'UPLOAD'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleMediaUpload(f, 'texture');
                          if (url) setTextureUrl(url);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">
                    Dark Overlay Veil Strength ({Math.round(overlayOpacity * 100)}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="0.85"
                    step="0.05"
                    value={overlayOpacity}
                    onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                    className="w-full accent-raw-accent"
                  />
                </div>
              </div>

              <div className="lg:col-span-5">
                <span className="block text-raw-muted uppercase text-[10px] mb-1">Live Texture Preview</span>
                <div
                  className="relative h-28 border border-raw-border bg-[#101010] overflow-hidden flex items-center justify-center"
                  style={
                    textureEnabled && textureUrl
                      ? {
                          backgroundImage: `url("${textureUrl}")`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : undefined
                  }
                >
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: `rgba(10, 10, 10, ${overlayOpacity})` }}
                  />
                  <span className="relative z-10 font-condensed text-lg uppercase text-raw-cream tracking-wider">
                    DRIP SENSE SURFACE PREVIEW
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 8: Red Horizontal Slogan Strip */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-raw-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-raw-accent" />
                <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                  8. RED MOVING SLOGAN STRIP
                </h2>
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-mono text-xs">
                <input
                  type="checkbox"
                  checked={stripEnabled}
                  onChange={(e) => setStripEnabled(e.target.checked)}
                  className="accent-raw-accent"
                />
                <span className="text-raw-cream uppercase text-[11px] font-bold">ENABLE STRIP</span>
              </label>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="max-w-xs">
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Scroll Speed ({stripSpeed} px/sec)
                </label>
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="2"
                  value={stripSpeed}
                  onChange={(e) => setStripSpeed(Number(e.target.value))}
                  className="w-full accent-raw-accent"
                />
              </div>

              <div className="space-y-2">
                {stripItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-raw-bg border border-raw-border p-2.5">
                    <input
                      type="text"
                      value={item.text}
                      placeholder="Slogan text"
                      onChange={(e) => {
                        const copy = [...stripItems];
                        copy[idx] = { ...copy[idx], text: e.target.value };
                        setStripItems(copy);
                      }}
                      className="sm:col-span-5 bg-raw-surface border border-raw-border px-2.5 py-1.5 text-raw-cream uppercase"
                    />
                    <input
                      type="text"
                      value={item.linkUrl || ''}
                      placeholder="Optional link (/shop, #wardrobe, /drops)"
                      onChange={(e) => {
                        const copy = [...stripItems];
                        copy[idx] = { ...copy[idx], linkUrl: e.target.value };
                        setStripItems(copy);
                      }}
                      className="sm:col-span-5 bg-raw-surface border border-raw-border px-2.5 py-1.5 text-raw-muted"
                    />
                    <div className="sm:col-span-2 flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (idx === 0) return;
                          const copy = [...stripItems];
                          [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                          setStripItems(copy);
                        }}
                        className="p-1.5 border border-raw-border text-raw-muted hover:text-raw-cream"
                        aria-label="Move slogan up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (idx === stripItems.length - 1) return;
                          const copy = [...stripItems];
                          [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                          setStripItems(copy);
                        }}
                        className="p-1.5 border border-raw-border text-raw-muted hover:text-raw-cream"
                        aria-label="Move slogan down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setStripItems(stripItems.filter((_, i) => i !== idx))}
                        className="p-1.5 border border-raw-border text-raw-muted hover:text-raw-accent"
                        aria-label="Remove slogan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStripItems([...stripItems, { text: 'DRIP SENSE', linkUrl: '/shop' }])}
                className="px-3.5 py-2 border border-raw-border bg-raw-bg hover:border-raw-accent text-raw-cream inline-flex items-center gap-1.5 text-xs uppercase"
              >
                <Plus className="w-3.5 h-3.5 text-raw-accent" /> ADD SLOGAN
              </button>

              {/* Static Preview */}
              {stripEnabled && (
                <div className="bg-[#FF1717] text-[#101010] px-4 py-2.5 overflow-hidden whitespace-nowrap font-mono font-bold text-xs uppercase tracking-widest">
                  {stripItems.map((i) => i.text).filter(Boolean).join('  ★  ')}
                </div>
              )}
            </div>
          </div>

          {/* Section 9: Scroll-Driven Campaign Video */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-raw-border pb-3">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-raw-accent" />
                <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                  9. CAMPAIGN VIDEO SECTION (SCROLL PRESENTATION)
                </h2>
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-mono text-xs">
                <input
                  type="checkbox"
                  checked={videoEnabled}
                  onChange={(e) => setVideoEnabled(e.target.checked)}
                  className="accent-raw-accent"
                />
                <span className="text-raw-cream uppercase text-[11px] font-bold">SHOW SECTION</span>
              </label>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono text-xs">
              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-raw-muted uppercase text-[10px] mb-1">Heading</label>
                    <input
                      type="text"
                      value={videoHeading}
                      onChange={(e) => setVideoHeading(e.target.value)}
                      className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-raw-muted uppercase text-[10px] mb-1">Focal Position</label>
                    <select
                      value={videoFocalPoint}
                      onChange={(e) => setVideoFocalPoint(e.target.value)}
                      className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    >
                      <option value="50% 50%">Center (50% 50%)</option>
                      <option value="50% 25%">Upper Subject (50% 25%)</option>
                      <option value="50% 35%">Upper-Mid Garment (50% 35%)</option>
                      <option value="50% 70%">Lower Framing (50% 70%)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">Supporting Copy</label>
                  <input
                    type="text"
                    value={videoSupporting}
                    onChange={(e) => setVideoSupporting(e.target.value)}
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">
                    Drip sense Video (MP4 / WEBM)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={videoUrl}
                      placeholder="Upload video or leave empty to show verified garment poster"
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="flex-1 min-w-[200px] bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    />
                    <label className="px-4 py-2 border border-raw-border bg-raw-bg hover:border-raw-accent text-raw-cream cursor-pointer inline-flex items-center gap-2 shrink-0">
                      <Upload className="w-3.5 h-3.5 text-raw-accent" />
                      <span>{uploadingKey === 'video' ? 'UPLOADING...' : 'UPLOAD VIDEO'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleMediaUpload(f, 'video');
                          if (url) setVideoUrl(url);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">
                    Fallback Poster Image
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={posterUrl}
                      onChange={(e) => setPosterUrl(e.target.value)}
                      className="flex-1 min-w-[200px] bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    />
                    <label className="px-4 py-2 border border-raw-border bg-raw-bg hover:border-raw-accent text-raw-cream cursor-pointer inline-flex items-center gap-2 shrink-0">
                      <Upload className="w-3.5 h-3.5 text-raw-accent" />
                      <span>{uploadingKey === 'poster' ? 'UPLOADING...' : 'UPLOAD POSTER'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleMediaUpload(f, 'poster');
                          if (url) setPosterUrl(url);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={videoAutoplayMuted}
                      onChange={(e) => setVideoAutoplayMuted(e.target.checked)}
                      className="accent-raw-accent"
                    />
                    <span className="text-raw-cream uppercase text-[11px]">Autoplay Muted</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={videoLoop}
                      onChange={(e) => setVideoLoop(e.target.checked)}
                      className="accent-raw-accent"
                    />
                    <span className="text-raw-cream uppercase text-[11px]">Loop Video</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={videoHasAudio}
                      onChange={(e) => setVideoHasAudio(e.target.checked)}
                      className="accent-raw-accent"
                    />
                    <span className="text-raw-cream uppercase text-[11px]">Video Has Audio Track</span>
                  </label>
                </div>
              </div>

              <div className="lg:col-span-5">
                <span className="block text-raw-muted uppercase text-[10px] mb-1">
                  {videoUrl ? 'Campaign Video Preview' : 'Poster Preview (Awaiting Campaign Video Upload)'}
                </span>
                <div className="aspect-video bg-[#0A0A0A] border border-raw-border overflow-hidden relative flex items-center justify-center">
                  {videoUrl ? (
                    <video
                      src={videoUrl}
                      poster={posterUrl}
                      muted
                      loop={videoLoop}
                      playsInline
                      controls
                      style={{ objectPosition: videoFocalPoint }}
                      className="w-full h-full object-cover"
                    />
                  ) : posterUrl ? (
                    <img
                      src={posterUrl}
                      alt={videoHeading}
                      style={{ objectPosition: videoFocalPoint }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-raw-muted">No media selected</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 10: About / Brand Story Draft & Publishing */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-raw-border pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-raw-accent" />
                <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                  10. ABOUT / BRAND STORY (/about)
                </h2>
              </div>
              <span
                className={`font-mono text-[10px] px-2.5 py-1 border uppercase font-bold ${
                  storyIsPublished
                    ? 'border-emerald-600/50 bg-emerald-950/40 text-emerald-300'
                    : 'border-amber-600/50 bg-amber-950/40 text-amber-300'
                }`}
              >
                {storyIsPublished ? 'PUBLISHED LIVE' : 'AWAITING CONTENT / HONEST MINIMAL STATE'}
              </span>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">Page Title</label>
                  <input
                    type="text"
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream"
                  />
                </div>
                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">Small Label</label>
                  <input
                    type="text"
                    value={storyLabel}
                    onChange={(e) => setStoryLabel(e.target.value)}
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream"
                  />
                </div>
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Intro Statement (Draft)
                </label>
                <textarea
                  rows={2}
                  value={storyDraftIntro}
                  onChange={(e) => setStoryDraftIntro(e.target.value)}
                  placeholder="Optional concise brand opening statement..."
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  Full Story Content (Draft)
                </label>
                <textarea
                  rows={5}
                  value={storyDraftBody}
                  onChange={(e) => setStoryDraftBody(e.target.value)}
                  placeholder="Enter authentic brand narrative paragraphs separated by blank lines..."
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-raw-muted uppercase text-[10px]">
                    Optional Story Imagery ({storyDraftImages.length})
                  </span>
                  <label className="px-3 py-1.5 border border-raw-border bg-raw-bg hover:border-raw-accent text-raw-cream cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-raw-accent" />
                    <span>{uploadingKey === 'story' ? 'UPLOADING...' : 'ADD STORY PHOTO'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await handleMediaUpload(f, 'story');
                        if (url) setStoryDraftImages([...storyDraftImages, { url, caption: '' }]);
                      }}
                    />
                  </label>
                </div>

                {storyDraftImages.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {storyDraftImages.map((img, i) => (
                      <div key={i} className="p-2 bg-raw-bg border border-raw-border flex gap-3 items-center">
                        <img src={img.url} alt="" className="w-16 h-16 object-contain bg-[#101010] shrink-0" />
                        <input
                          type="text"
                          value={img.caption || ''}
                          placeholder="Optional caption"
                          onChange={(e) => {
                            const copy = [...storyDraftImages];
                            copy[i] = { ...copy[i], caption: e.target.value };
                            setStoryDraftImages(copy);
                          }}
                          className="flex-1 min-w-0 bg-raw-surface border border-raw-border px-2 py-1 text-raw-cream"
                        />
                        <button
                          type="button"
                          onClick={() => setStoryDraftImages(storyDraftImages.filter((_, idx) => idx !== i))}
                          className="p-1.5 text-raw-muted hover:text-raw-accent"
                          aria-label="Remove story image"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-raw-border">
                <button
                  type="button"
                  onClick={() => setPreviewStoryOpen((p) => !p)}
                  className="px-4 py-2 border border-raw-border bg-raw-bg hover:border-raw-cream text-raw-cream inline-flex items-center gap-1.5 uppercase"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{previewStoryOpen ? 'HIDE PREVIEW' : 'PREVIEW DRAFT'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStoryPublishedIntro(storyDraftIntro.trim());
                    setStoryPublishedBody(storyDraftBody.trim());
                    setStoryPublishedImages(storyDraftImages);
                    setStoryIsPublished(true);
                    setSuccess('Draft copied to Published state — click SAVE CONFIGURATION to apply live.');
                  }}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold inline-flex items-center gap-1.5 uppercase"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>MARK DRAFT READY TO PUBLISH</span>
                </button>

                {storyIsPublished && (
                  <button
                    type="button"
                    onClick={() => setStoryIsPublished(false)}
                    className="px-4 py-2 border border-raw-border text-raw-muted hover:text-raw-accent uppercase"
                  >
                    REVERT TO COMING SOON STATE
                  </button>
                )}
              </div>

              {previewStoryOpen && (
                <div className="p-4 bg-[#101010] border border-raw-border space-y-2">
                  <span className="text-[10px] text-raw-accent uppercase tracking-widest block">
                    {storyLabel} — DRAFT PREVIEW
                  </span>
                  <h3 className="font-condensed text-2xl uppercase text-raw-cream">{storyTitle}</h3>
                  {storyDraftIntro ? (
                    <p className="text-raw-cream text-sm">{storyDraftIntro}</p>
                  ) : (
                    <p className="text-raw-muted italic">Our story is coming soon.</p>
                  )}
                  {storyDraftBody && (
                    <p className="text-raw-muted whitespace-pre-line text-xs leading-relaxed">
                      {storyDraftBody}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Section 11: Homepage Campaign Hero */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-raw-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-raw-accent" />
                <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                  11. HOMEPAGE CAMPAIGN HERO (CAMPAIGN BACKGROUND)
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-raw-muted">
                MODE: CAMPAIGN BACKGROUND
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono text-xs">
              <div className="lg:col-span-7 space-y-3">
                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">
                    Active Campaign Hero Image (16:9 Landscape Recommended)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={heroImageUrl}
                      onChange={(e) => setHeroImageUrl(e.target.value)}
                      className="flex-1 min-w-[200px] bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    />
                    <label className="px-4 py-2 border border-raw-border bg-raw-bg hover:border-raw-accent text-raw-cream cursor-pointer inline-flex items-center gap-2 shrink-0">
                      <Upload className="w-3.5 h-3.5 text-raw-accent" />
                      <span>{uploadingKey === 'hero' ? 'UPLOADING...' : 'UPLOAD HERO'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleMediaUpload(f, 'hero');
                          if (url) setHeroImageUrl(url);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-raw-muted uppercase text-[10px] mb-1">Eyebrow Label</label>
                    <input
                      type="text"
                      value={heroEyebrow}
                      onChange={(e) => setHeroEyebrow(e.target.value)}
                      className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-raw-muted uppercase text-[10px] mb-1">Hero Focal Position</label>
                    <select
                      value={heroFocalPoint}
                      onChange={(e) => setHeroFocalPoint(e.target.value)}
                      className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    >
                      <option value="50% 20%">Upper Group & Faces (50% 20%)</option>
                      <option value="50% 35%">Center Group (50% 35%)</option>
                      <option value="50% 50%">Center (50% 50%)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-raw-muted uppercase text-[10px] mb-1">Headline Prefix</label>
                    <input
                      type="text"
                      value={heroHeadingPrefix}
                      onChange={(e) => setHeroHeadingPrefix(e.target.value)}
                      className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-raw-muted uppercase text-[10px] mb-1">Headline Accent</label>
                    <input
                      type="text"
                      value={heroHeadingHighlight}
                      onChange={(e) => setHeroHeadingHighlight(e.target.value)}
                      className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">Supporting Description</label>
                  <input
                    type="text"
                    value={heroSupportingText}
                    onChange={(e) => setHeroSupportingText(e.target.value)}
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                  />
                </div>
              </div>

              <div className="lg:col-span-5">
                <span className="block text-raw-muted uppercase text-[10px] mb-1">
                  Active Hero Photograph Preview
                </span>
                <div className="aspect-video bg-[#0B0B0B] border border-raw-border overflow-hidden relative">
                  <img
                    src={heroImageUrl}
                    alt="Campaign hero preview"
                    style={{ objectPosition: heroFocalPoint }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent pointer-events-none" />
                  <div className="absolute bottom-2 left-3 right-3 pointer-events-none">
                    <span className="block text-[9px] text-[#F0EFDA]/80 uppercase">{heroEyebrow}</span>
                    <span className="font-display font-bold text-sm uppercase text-[#F0EFDA]">
                      {heroHeadingPrefix}{' '}
                      <span className="text-[#FF1717]">{heroHeadingHighlight}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Save Button */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest transition-colors flex items-center gap-2 shadow-lg shadow-raw-accent/20"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>SAVE CONFIGURATION</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

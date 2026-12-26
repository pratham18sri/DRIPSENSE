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

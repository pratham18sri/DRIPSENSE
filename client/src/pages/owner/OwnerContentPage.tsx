import React, { useEffect, useState } from 'react';
import { Sliders, Save, Check, Loader2, RefreshCw } from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

export const OwnerContentPage: React.FC = () => {
  const [settings, setSettings] = useState<any>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [settRes, sectRes] = await Promise.all([
        apiRequest('/owner/content/settings'),
        apiRequest('/owner/content/sections'),
      ]);
      setSettings(settRes.settings || {});
      setSections(sectRes.sections || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load content settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setError('');
    setSavedSuccess(false);

    try {
      await apiRequest('/owner/content/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const toggleSectionActive = async (sec: any) => {
    try {
      const updated = { ...sec, isVisible: !sec.isVisible };
      await apiRequest(`/owner/content/sections/${sec._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isVisible: updated.isVisible }),
      });
      setSections(sections.map((s) => (s._id === sec._id ? updated : s)));
    } catch (err: any) {
      alert(err.message || 'Failed to toggle section');
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center font-mono text-xs text-raw-muted gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-raw-accent" />
        <p className="uppercase tracking-wider">Loading brand & content configuration...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-mono text-xs max-w-4xl">
      {/* Header */}
      <div className="border-b border-raw-border pb-6">
        <span className="text-[10px] uppercase tracking-widest text-raw-accent font-bold block mb-1">
          ATELIER IDENTITY & COMMERCE RULES
        </span>
        <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
          CONTENT & STORE SETTINGS
        </h1>
      </div>

      {error && (
        <div className="p-3 bg-raw-accent/15 border border-raw-accent font-mono text-xs text-raw-accent">
          {error}
        </div>
      )}

      {savedSuccess && (
        <div className="p-3 bg-green-950/40 border border-green-600/40 font-mono text-xs text-green-300 flex items-center gap-2">
          <Check className="w-4 h-4 text-green-400" />
          Settings successfully persisted to database.
        </div>
      )}

      {/* Store Settings Form */}
      <form onSubmit={handleSettingsSubmit} className="bg-raw-surface border border-raw-border p-6 space-y-6">
        <h2 className="font-display font-bold text-xl uppercase tracking-wider text-raw-cream border-b border-raw-border pb-2">
          GLOBAL BRAND SPECIFICATION
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              STORE / BRAND NAME *
            </label>
            <input
              type="text"
              required
              value={settings?.storeName || ''}
              onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
              className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
            />
          </div>

          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              SUPPORT & CONCIERGE EMAIL *
            </label>
            <input
              type="email"
              required
              value={settings?.contactEmail || ''}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              OPERATIONAL CURRENCY
            </label>
            <input
              type="text"
              disabled
              value={settings?.currency || 'INR'}
              className="w-full px-3 py-2 bg-raw-bg/50 border border-raw-border text-raw-muted cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              FREE SHIPPING THRESHOLD (₹)
            </label>
            <input
              type="number"
              value={settings?.freeShippingThresholdRupees ?? ((settings?.freeShippingThresholdPaise || 0) / 100)}
              onChange={(e) => {
                const val = parseFloat(e.target.value || '0');
                setSettings({
                  ...settings,
                  freeShippingThresholdRupees: val,
                  freeShippingThresholdPaise: Math.round(val * 100),
                });
              }}
              className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
            />
          </div>

          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              STANDARD SHIPPING FEE (₹)
            </label>
            <input
              type="number"
              value={settings?.standardShippingFeeRupees ?? ((settings?.standardShippingFeePaise || 0) / 100)}
              onChange={(e) => {
                const val = parseFloat(e.target.value || '0');
                setSettings({
                  ...settings,
                  standardShippingFeeRupees: val,
                  standardShippingFeePaise: Math.round(val * 100),
                });
              }}
              className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              RETURN WINDOW (DAYS)
            </label>
            <input
              type="number"
              value={settings?.returnWindowDays || 7}
              onChange={(e) => setSettings({ ...settings, returnWindowDays: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
            />
          </div>

          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              DEFAULT TIMEZONE
            </label>
            <input
              type="text"
              disabled
              value={settings?.timezone || 'Asia/Kolkata'}
              className="w-full px-3 py-2 bg-raw-bg/50 border border-raw-border text-raw-muted cursor-not-allowed"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-raw-border">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2"
          >
            {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            PERSIST STORE SETTINGS
          </button>
        </div>
      </form>

      {/* Homepage Sections Visibility */}
      <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
        <h2 className="font-display font-bold text-xl uppercase tracking-wider text-raw-cream border-b border-raw-border pb-2">
          HOMEPAGE EDITORIAL SECTIONS
        </h2>
        <p className="text-raw-muted text-[11px]">
          Toggle the visibility of front-page editorial components rendered on the storefront.
        </p>

        <div className="space-y-2 pt-2">
          {sections.map((sec) => (
            <div
              key={sec._id}
              className="p-3 bg-raw-bg border border-raw-border flex items-center justify-between"
            >
              <div>
                <span className="font-bold text-raw-cream uppercase">{sec.title || sec.type}</span>
                <span className="text-raw-muted text-[10px] block">
                  Identifier: {sec.type} // Order: {sec.sortOrder}
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleSectionActive(sec)}
                className={`px-3 py-1 text-[10px] uppercase border font-bold transition-colors ${
                  sec.isVisible
                    ? 'border-green-600 text-green-400 bg-green-950/30'
                    : 'border-raw-border text-raw-muted hover:text-raw-cream'
                }`}
              >
                {sec.isVisible ? 'VISIBLE ON HOMEPAGE' : 'HIDDEN'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Search,
  Eye,
  Film,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { apiRequest, formatINR } from '../../lib/api.js';

type HubTab =
  | 'drops'
  | 'new_arrivals'
  | 'sale'
  | 'featured_cuts'
  | 'wardrobe'
  | 'hero'
  | 'loader'
  | 'reels';

interface OwnerCollectionsPageProps {
  initialTab?: HubTab;
}

const TAB_DEFS: { key: HubTab; label: string; desc: string }[] = [
  { key: 'drops', label: 'DROPS (NEW DROP)', desc: 'Controls the standalone /drops floating collage page. Shared directly with the New Drop sidebar link.' },
  { key: 'new_arrivals', label: 'NEW ARRIVALS', desc: 'Controls garments featured on the /new curved hanging string rotation.' },
  { key: 'sale', label: 'SALE', desc: 'Controls Sale showcase. Only active articles with a genuine compare-at markdown appear publicly.' },
  { key: 'featured_cuts', label: 'FEATURED CUTS', desc: 'Controls the homepage right-hand downward moving vertical marquee panel.' },
  { key: 'wardrobe', label: 'WARDROBE', desc: 'Controls garments hung on the interactive Wardrobe rail. Requires Wardrobe-eligible cutout media.' },
  { key: 'hero', label: 'HERO', desc: 'Controls homepage hero featured garment & copy.' },
  { key: 'loader', label: 'LOADER', desc: 'Controls intro photo-stack loader garments and sequence.' },
  { key: 'reels', label: 'WHY CHOOSE DRIP SENSE / REELS', desc: 'Manage 9:16 Instagram reel previews shown in the right-to-left homepage reels strip.' },
];

export const OwnerCollectionsPage: React.FC<OwnerCollectionsPageProps> = ({ initialTab = 'drops' }) => {
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab);
  const [sections, setSections] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [reels, setReels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Editable state for currently active section tab
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showSoldOut, setShowSoldOut] = useState(false);
  const [sectionTitle, setSectionTitle] = useState('');
  const [sectionSubtitle, setSectionSubtitle] = useState('');
  const [isVisible, setIsVisible] = useState(true);

  // New Reel modal/form state
  const [reelForm, setReelForm] = useState({
    caption: '',
    instagramUrl: '',
    videoUrl: '',
    posterUrl: '',
    sortOrder: 0,
    isEnabled: true,
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [secRes, prodRes, reelRes] = await Promise.all([
        apiRequest<{ sections: any[] }>('/owner/content/sections'),
        apiRequest<{ products: any[] }>('/owner/products?limit=50'),
        apiRequest<{ reels: any[] }>('/owner/reels').catch(() => ({ reels: [] })),
      ]);
      setSections(secRes.sections || []);
      setAllProducts((prodRes.products || []).filter((p) => !p.isDemoData));
      setReels(reelRes.reels || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load Storefront & Collections configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync local form whenever activeTab or sections update
  useEffect(() => {
    if (activeTab === 'reels') return;
    const sec = sections.find((s) => s.sectionKey === activeTab);
    if (sec) {
      setSelectedIds((sec.selectedProductIds || []).map((id: any) => String(id)));
      setShowSoldOut(!!sec.showSoldOut);
      setSectionTitle(sec.title || '');
      setSectionSubtitle(sec.subtitle || '');
      setIsVisible(sec.isVisible !== false);
    } else {
      setSelectedIds([]);
      setShowSoldOut(false);
      setSectionTitle(TAB_DEFS.find((t) => t.key === activeTab)?.label || '');
      setSectionSubtitle('');
      setIsVisible(true);
    }
  }, [activeTab, sections]);

  const currentSection = sections.find((s) => s.sectionKey === activeTab);

  const handleSavePlacement = async () => {
    if (!currentSection) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/owner/content/sections/${currentSection._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: sectionTitle,
          subtitle: sectionSubtitle,
          selectedProductIds: selectedIds,
          showSoldOut,
          isVisible,
        }),
      });
      setSuccess(`${TAB_DEFS.find((t) => t.key === activeTab)?.label} configuration saved and deployed.`);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to save placement configuration.');
    } finally {
      setSaving(false);
    }
  };

  const addProduct = (id: string) => {
    if (!selectedIds.includes(id)) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const removeProduct = (id: string) => {
    setSelectedIds(selectedIds.filter((x) => x !== id));
  };

  const moveProduct = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= selectedIds.length) return;
    const copy = [...selectedIds];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSelectedIds(copy);
  };

  const handleCreateReel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest('/owner/reels', {
        method: 'POST',
        body: JSON.stringify({ ...reelForm, sortOrder: reels.length + 1 }),
      });
      setReelForm({ caption: '', instagramUrl: '', videoUrl: '', posterUrl: '', sortOrder: 0, isEnabled: true });
      setSuccess('Reel entry added.');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to save reel.');
    } finally {
      setSaving(false);
    }
  };

  const toggleReelEnabled = async (reel: any) => {
    await apiRequest(`/owner/reels/${reel._id}`, {
      method: 'PUT',
      body: JSON.stringify({ isEnabled: !reel.isEnabled }),
    });
    loadData();
  };

  const deleteReel = async (id: string) => {
    if (!confirm('Remove this reel entry?')) return;
    await apiRequest(`/owner/reels/${id}`, { method: 'DELETE' });
    loadData();
  };

  const selectedProducts = selectedIds
    .map((id) => allProducts.find((p) => String(p._id) === id) || { _id: id, title: 'Missing/Archived Product', status: 'missing' });

  const availableProducts = allProducts.filter((p) => {
    if (selectedIds.includes(String(p._id))) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return p.title.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q);
    }
    return true;
  });

  const activeDef = TAB_DEFS.find((t) => t.key === activeTab)!;

  return (
    <div className="space-y-6 font-mono text-xs text-raw-cream">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-raw-accent font-semibold block mb-1">
            CENTRAL MERCHANDISING HUB
          </span>
          <h1 className="font-condensed font-semibold text-3xl sm:text-4xl uppercase tracking-tight">
            {activeTab === 'drops' ? 'NEW DROP & STOREFRONT COLLECTIONS' : 'STOREFRONT & COLLECTIONS'}
          </h1>
          <p className="text-xs text-raw-muted mt-1">{activeDef.desc}</p>
        </div>

        <button
          onClick={loadData}
          className="px-3 py-2 bg-raw-surface hover:bg-raw-border border border-raw-border text-raw-cream inline-flex items-center gap-2 self-start"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-raw-border pb-4">
        {TAB_DEFS.map((t) => (
          <button
            key={t.key}
            onClick={() => {
              setActiveTab(t.key);
              setError('');
              setSuccess('');
            }}
            className={`px-3.5 py-2 border uppercase tracking-wider transition-colors ${
              activeTab === t.key
                ? 'bg-raw-accent border-raw-accent text-white font-semibold'
                : 'bg-raw-surface border-raw-border text-raw-muted hover:text-raw-cream'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-raw-accent/15 border border-raw-accent text-raw-accent flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-600 text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-3 text-raw-muted">
          <Loader2 className="w-5 h-5 animate-spin text-raw-accent" />
          <span>Loading configuration...</span>
        </div>
      ) : activeTab === 'reels' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Reels Form */}
          <form onSubmit={handleCreateReel} className="lg:col-span-5 bg-raw-surface border border-raw-border p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-raw-border pb-3">
              <Film className="w-4 h-4 text-raw-accent" />
              <h2 className="font-condensed font-semibold text-xl uppercase">ADD INSTAGRAM REEL</h2>
            </div>
            <p className="text-xs text-raw-muted leading-relaxed">
              The public &quot;Why Choose Drip sense&quot; strip stays hidden until at least one enabled real reel is added here. Upload MP4/WebM previews via Media Library or paste a poster &amp; official Instagram URL.
            </p>
            <div>
              <label className="block text-raw-muted uppercase mb-1">CAPTION *</label>
              <input
                type="text"
                required
                value={reelForm.caption}
                onChange={(e) => setReelForm({ ...reelForm, caption: e.target.value })}
                placeholder="Spine Star Tee Fit Check"
                className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
              />
            </div>
            <div>
              <label className="block text-raw-muted uppercase mb-1">INSTAGRAM URL *</label>
              <input
                type="url"
                required
                value={reelForm.instagramUrl}
                onChange={(e) => setReelForm({ ...reelForm, instagramUrl: e.target.value })}
                placeholder="https://www.instagram.com/reel/..."
                className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
              />
            </div>
            <div>
              <label className="block text-raw-muted uppercase mb-1">UPLOADED VIDEO PREVIEW URL (MP4/WEBM)</label>
              <input
                type="text"
                value={reelForm.videoUrl}
                onChange={(e) => setReelForm({ ...reelForm, videoUrl: e.target.value })}
                placeholder="/uploads/reel-preview.mp4"
                className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
              />
            </div>
            <div>
              <label className="block text-raw-muted uppercase mb-1">POSTER IMAGE URL</label>
              <input
                type="text"
                value={reelForm.posterUrl}
                onChange={(e) => setReelForm({ ...reelForm, posterUrl: e.target.value })}
                placeholder="/uploads/articles/ds-spine-star-panelled-tee/front-model.webp"
                className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white font-semibold uppercase tracking-wider"
            >
              + ADD REEL ENTRY
            </button>
          </form>

          {/* Reels List */}
          <div className="lg:col-span-7 bg-raw-surface border border-raw-border p-5 space-y-4">
            <h2 className="font-condensed font-semibold text-xl uppercase border-b border-raw-border pb-3">
              CONFIGURED REELS ({reels.length})
            </h2>
            {reels.length === 0 ? (
              <div className="py-12 text-center text-raw-muted border border-dashed border-raw-border">
                No Instagram reels configured yet. The public strip is currently hidden.
              </div>
            ) : (
              <div className="space-y-3">
                {reels.map((reel) => (
                  <div key={reel._id} className="p-3 bg-raw-bg border border-raw-border flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <span className="font-semibold text-raw-cream block truncate">{reel.caption}</span>
                      <a
                        href={reel.instagramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-raw-accent hover:underline inline-flex items-center gap-1 text-[11px]"
                      >
                        {reel.instagramUrl} <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleReelEnabled(reel)}
                        className={`px-2.5 py-1 border text-[11px] uppercase ${
                          reel.isEnabled ? 'border-emerald-600 text-emerald-400' : 'border-raw-border text-raw-muted'
                        }`}
                      >
                        {reel.isEnabled ? 'ENABLED' : 'DISABLED'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReel(reel._id)}
                        className="p-1.5 text-raw-muted hover:text-raw-accent"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Selected Ordered Products & Section Settings */}
          <div className="lg:col-span-7 bg-raw-surface border border-raw-border p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-raw-border pb-3">
              <h2 className="font-condensed font-semibold text-xl uppercase">
                ASSIGNED PRODUCTS ({selectedProducts.length})
              </h2>
              <button
                onClick={handleSavePlacement}
                disabled={saving}
                className="px-4 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-semibold uppercase tracking-wider inline-flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                SAVE &amp; PUBLISH
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-raw-muted uppercase mb-1">SECTION HEADING</label>
                <input
                  type="text"
                  value={sectionTitle}
                  onChange={(e) => setSectionTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                />
              </div>
              <div>
                <label className="block text-raw-muted uppercase mb-1">SUBTITLE / LABEL</label>
                <input
                  type="text"
                  value={sectionSubtitle}
                  onChange={(e) => setSectionSubtitle(e.target.value)}
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 p-3 bg-raw-bg border border-raw-border">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={(e) => setIsVisible(e.target.checked)}
                  className="w-4 h-4 accent-[#FF1717]"
                />
                <span>SECTION VISIBLE ON STOREFRONT</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSoldOut}
                  onChange={(e) => setShowSoldOut(e.target.checked)}
                  className="w-4 h-4 accent-[#FF1717]"
                />
                <span>KEEP SOLD-OUT ITEMS VISIBLE</span>
              </label>
            </div>

            {/* Selected ordered list */}
            {selectedProducts.length === 0 ? (
              <div className="py-10 text-center text-raw-muted border border-dashed border-raw-border">
                No specific products pinned yet. Add articles from the selector on the right.
              </div>
            ) : (
              <div className="space-y-2">
                {selectedProducts.map((p: any, idx: number) => {
                  const isInvalid = p.status !== 'active';
                  const wardrobeWarn = activeTab === 'wardrobe' && !p.wardrobeEligible;
                  return (
                    <div
                      key={p._id}
                      className={`p-3 border flex items-center justify-between gap-3 ${
                        isInvalid || wardrobeWarn ? 'bg-red-950/20 border-raw-accent/60' : 'bg-raw-bg border-raw-border'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-raw-muted font-bold w-5">#{idx + 1}</span>
                        {p.coverImage && (
                          <img src={p.coverImage} alt={p.title} className="w-10 h-12 object-contain bg-[#141414] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <span className="font-semibold text-raw-cream block truncate">{p.title}</span>
                          <div className="flex flex-wrap gap-2 text-[11px] mt-0.5">
                            <span className={p.status === 'active' ? 'text-emerald-400' : 'text-yellow-400'}>
                              [{p.status?.toUpperCase()}]
                            </span>
                            {p.basePricePaise > 0 ? (
                              <span className="text-raw-muted">{formatINR(p.basePricePaise)}</span>
                            ) : (
                              <span className="text-raw-accent">Price missing</span>
                            )}
                            {isInvalid && (
                              <span className="text-raw-accent font-semibold">· Hidden publicly until Active</span>
                            )}
                            {wardrobeWarn && (
                              <span className="text-yellow-400 font-semibold">· Not Wardrobe-eligible</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" onClick={() => moveProduct(idx, -1)} className="p-1.5 hover:bg-raw-border" title="Move Up">
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => moveProduct(idx, 1)} className="p-1.5 hover:bg-raw-border" title="Move Down">
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => removeProduct(String(p._id))} className="p-1.5 text-raw-muted hover:text-raw-accent" title="Remove placement">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Real Collection Selector */}
          <div className="lg:col-span-5 bg-raw-surface border border-raw-border p-5 space-y-4">
            <h2 className="font-condensed font-semibold text-xl uppercase border-b border-raw-border pb-3">
              AVAILABLE ARTICLES ({availableProducts.length})
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-raw-muted" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search approved articles..."
                className="w-full pl-9 pr-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
              />
            </div>

            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {availableProducts.map((p) => (
                <div key={p._id} className="p-3 bg-raw-bg border border-raw-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={p.coverImage} alt={p.title} className="w-10 h-12 object-contain bg-[#141414] shrink-0" />
                    <div className="min-w-0">
                      <span className="font-semibold text-raw-cream block truncate">{p.title}</span>
                      <span className="text-[11px] text-raw-muted">
                        {p.category} · {p.status.toUpperCase()}
                        {activeTab === 'wardrobe' && !p.wardrobeEligible ? ' · Cutout needed' : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addProduct(String(p._id))}
                    className="px-3 py-1.5 bg-raw-surface hover:bg-raw-accent border border-raw-border hover:border-raw-accent text-raw-cream hover:text-white shrink-0 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> ADD
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

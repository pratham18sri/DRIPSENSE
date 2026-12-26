import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Loader2,
  X,
  Check,
  Package,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  Star,
} from 'lucide-react';
import { apiRequest, formatINR } from '../../lib/api.js';

interface VariantFormRow {
  _id?: string;
  size: string;
  colorName: string;
  colorHex: string;
  sku: string;
  priceRupees: string;
  stock: number;
  variantImage?: string;
}

export const OwnerProductsPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [sizeCharts, setSizeCharts] = useState<any[]>([]);
  const [mediaAssets, setMediaAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [hideDemo, setHideDemo] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mediaPickerTarget, setMediaPickerTarget] = useState<'cover' | 'gallery' | 'cutout' | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    categorySlug: '',
    fit: 'regular',
    status: 'draft',
    basePriceRupees: '',
    compareAtPriceRupees: '',
    fabricDetails: '',
    careInstructions: '',
    modelMeasurements: '',
    sizeChartId: '',
    isNewArrival: false,
    wardrobeEligible: false,
    hasBuiltInHanger: false,
    coverImage: '',
    cutoutImage: '',
    images: [] as string[],
    focalX: 50,
    focalY: 50,
    variants: [] as VariantFormRow[],
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.set('search', search);
      if (statusFilter) queryParams.set('status', statusFilter);

      const [prodRes, catRes, chartRes, mediaRes] = await Promise.all([
        apiRequest(`/owner/products?${queryParams.toString()}`),
        apiRequest('/categories'),
        apiRequest('/owner/size-charts').catch(() => ({ sizeCharts: [] })),
        apiRequest('/owner/media').catch(() => ({ assets: [] })),
      ]);

      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
      setSizeCharts(chartRes.sizeCharts || []);
      setMediaAssets((mediaRes.assets || []).filter((a: any) => !String(a.url || '').endsWith('.svg')));
    } catch (err: any) {
      setError(err.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const openNewModal = () => {
    setError('');
    setEditingProduct(null);
    setMediaPickerTarget(null);
    setFormData({
      title: '',
      slug: '',
      description: '',
      categorySlug: categories[0]?.slug || 't-shirts',
      fit: 'regular',
      status: 'draft',
      basePriceRupees: '',
      compareAtPriceRupees: '',
      fabricDetails: '',
      careInstructions: '',
      modelMeasurements: '',
      sizeChartId: '',
      isNewArrival: false,
      wardrobeEligible: false,
      hasBuiltInHanger: false,
      coverImage: '',
      cutoutImage: '',
      images: [],
      focalX: 50,
      focalY: 50,
      variants: [
        { size: 'M', colorName: 'Black', colorHex: '#101010', sku: '', priceRupees: '', stock: 0 },
      ],
    });
    setModalOpen(true);
  };

  const openEditModal = (prod: any) => {
    setError('');
    setEditingProduct(prod);
    setMediaPickerTarget(null);

    const resolvedImages: string[] = Array.isArray(prod.images) && prod.images.length > 0
      ? prod.images
      : prod.coverImage
      ? [prod.coverImage]
      : [];

    setFormData({
      title: prod.title || '',
      slug: prod.slug || '',
      description: prod.description || '',
      categorySlug: prod.categorySlug || prod.category || categories[0]?.slug || 't-shirts',
      fit: prod.fit || 'regular',
      status: prod.status || 'draft',
      basePriceRupees: prod.basePricePaise > 0 ? (prod.basePricePaise / 100).toString() : '',
      compareAtPriceRupees:
        prod.compareAtPricePaise && prod.compareAtPricePaise > 0
          ? (prod.compareAtPricePaise / 100).toString()
          : '',
      fabricDetails: prod.fabricDetails || '',
      careInstructions: prod.careInstructions || '',
      modelMeasurements: prod.modelMeasurements || '',
      sizeChartId: prod.sizeChartId || '',
      isNewArrival: Boolean(prod.isNewArrival),
      wardrobeEligible: Boolean(prod.wardrobeEligible),
      hasBuiltInHanger: Boolean(prod.hasBuiltInHanger),
      coverImage: prod.coverImage || resolvedImages[0] || '',
      cutoutImage: prod.cutoutImage || '',
      images: resolvedImages,
      focalX: prod.focalPoint?.x ?? 50,
      focalY: prod.focalPoint?.y ?? 50,
      variants: (prod.variants || []).map((v: any) => ({
        _id: v._id,
        size: v.size || 'M',
        colorName: v.colorName || '',
        colorHex: v.colorHex || '#101010',
        sku: v.sku || '',
        priceRupees:
          v.pricePaise && v.pricePaise > 0
            ? (v.pricePaise / 100).toString()
            : prod.basePricePaise > 0
            ? (prod.basePricePaise / 100).toString()
            : '',
        stock: v.inventory?.onHand ?? 0,
        variantImage: v.images?.[0] || '',
      })),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const parsedBase = parseFloat(formData.basePriceRupees || '0');
    const basePricePaise = Number.isFinite(parsedBase) && parsedBase > 0 ? Math.round(parsedBase * 100) : 0;
    const parsedCompare = parseFloat(formData.compareAtPriceRupees || '0');
    const compareAtPricePaise =
      Number.isFinite(parsedCompare) && parsedCompare > 0 ? Math.round(parsedCompare * 100) : undefined;

    if (formData.status === 'active' && (basePricePaise <= 0 || formData.variants.length === 0)) {
      setError('Cannot publish an active product without a valid price (> ₹0) and at least one variant.');
      setSaving(false);
      return;
    }

    if (compareAtPricePaise && compareAtPricePaise <= basePricePaise) {
      setError('Compare-at original price must be greater than the selling base price.');
      setSaving(false);
      return;
    }

    const cleanImages = formData.images.filter(Boolean);
    const effectiveCover = formData.coverImage || cleanImages[0] || '';
    const mergedGallery = effectiveCover && !cleanImages.includes(effectiveCover)
      ? [effectiveCover, ...cleanImages]
      : cleanImages;

    const payload: any = {
      title: formData.title.trim(),
      slug: (formData.slug || formData.title).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: formData.description.trim(),
      category: formData.categorySlug,
      fit: formData.fit,
      status: formData.status,
      isNewArrival: formData.isNewArrival,
      wardrobeEligible: formData.wardrobeEligible,
      hasBuiltInHanger: formData.hasBuiltInHanger,
      basePricePaise,
      compareAtPricePaise: compareAtPricePaise || null,
      fabricDetails: formData.fabricDetails.trim(),
      careInstructions: formData.careInstructions.trim(),
      modelMeasurements: formData.modelMeasurements.trim() || undefined,
      sizeChartId: formData.sizeChartId || null,
      coverImage: effectiveCover,
      cutoutImage: formData.cutoutImage.trim() || undefined,
      images: mergedGallery,
      focalPoint: { x: formData.focalX, y: formData.focalY, zoom: 1 },
      variants: formData.variants
        .filter((v) => v.size && v.colorName)
        .map((v) => {
          const parsedVarPrice = parseFloat(v.priceRupees || '0');
          const vPricePaise =
            Number.isFinite(parsedVarPrice) && parsedVarPrice > 0
              ? Math.round(parsedVarPrice * 100)
              : basePricePaise || undefined;
          return {
            _id: v._id,
            size: v.size.toUpperCase(),
            colorName: v.colorName.trim(),
            colorHex: v.colorHex || '#101010',
            sku: (v.sku || `${formData.slug}-${v.size}-${v.colorName}`).toUpperCase().replace(/\s+/g, '-'),
            pricePaise: vPricePaise,
            images: v.variantImage ? [v.variantImage] : [],
            stock: Math.max(0, Number(v.stock) || 0),
            initialStock: Math.max(0, Number(v.stock) || 0),
          };
        }),
    };

    try {
      if (editingProduct) {
        await apiRequest(`/owner/products/${editingProduct._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccess(`Updated "${payload.title}".`);
      } else {
        await apiRequest('/owner/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccess(`Created "${payload.title}".`);
      }
      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const addVariantRow = () => {
    setFormData({
      ...formData,
      variants: [
        ...formData.variants,
        {
          size: 'M',
          colorName: 'Black',
          colorHex: '#101010',
          sku: '',
          priceRupees: formData.basePriceRupees,
          stock: 0,
        },
      ],
    });
  };

  const removeVariantRow = (index: number) => {
    const updated = [...formData.variants];
    updated.splice(index, 1);
    setFormData({ ...formData, variants: updated });
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= formData.images.length) return;
    const copy = [...formData.images];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    setFormData({ ...formData, images: copy });
  };

  const removeGalleryImage = (index: number) => {
    const removed = formData.images[index];
    const copy = formData.images.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      images: copy,
      coverImage: formData.coverImage === removed ? copy[0] || '' : formData.coverImage,
    });
  };

  const handleSelectMediaAsset = (url: string) => {
    if (mediaPickerTarget === 'cover') {
      const nextGallery = formData.images.includes(url) ? formData.images : [url, ...formData.images];
      setFormData({ ...formData, coverImage: url, images: nextGallery });
    } else if (mediaPickerTarget === 'cutout') {
      setFormData({ ...formData, cutoutImage: url });
    } else if (mediaPickerTarget === 'gallery') {
      if (!formData.images.includes(url)) {
        setFormData({
          ...formData,
          images: [...formData.images, url],
          coverImage: formData.coverImage || url,
        });
      }
    }
    setMediaPickerTarget(null);
  };

  const visibleProducts = hideDemo ? products.filter((p) => !p.isDemoData) : products;

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-raw-accent font-bold block mb-1">
            CATALOGUE MANAGEMENT
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
            PRODUCTS & VARIANTS
          </h1>
          <p className="text-xs text-raw-muted mt-1">
            Manage article drafts, verified pricing, variant stock, Wardrobe eligibility, and gallery order.
          </p>
        </div>

        <button
          onClick={openNewModal}
          className="px-5 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> CREATE NEW PRODUCT
        </button>
      </div>

      {success && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-500 text-emerald-400 flex items-center justify-between">
          <span>{success}</span>
          <button onClick={() => setSuccess('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-raw-surface border border-raw-border p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchData();
          }}
          className="relative flex-1 w-full"
        >
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-raw-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, slug, or silhouette..."
            className="w-full pl-9 pr-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <label className="flex items-center gap-2 text-[11px] text-raw-cream cursor-pointer select-none px-2.5 py-2 bg-raw-bg border border-raw-border">
            <input
              type="checkbox"
              checked={hideDemo}
              onChange={(e) => setHideDemo(e.target.checked)}
              className="accent-raw-accent"
            />
            <span>HIDE DEMO / ARCHIVED TEST DATA</span>
          </label>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-raw-muted" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none"
            >
              <option value="">ALL STATUSES</option>
              <option value="active">ACTIVE</option>
              <option value="draft">DRAFT</option>
              <option value="archived">ARCHIVED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-raw-muted gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-raw-accent" />
          <p className="uppercase tracking-wider">Loading catalogue database...</p>
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="py-16 text-center bg-raw-surface border border-raw-border text-raw-muted uppercase">
          No products found matching query.
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-raw-border bg-raw-bg text-[10px] text-raw-muted uppercase tracking-wider">
                <th className="p-4">GARMENT</th>
                <th className="p-4">CATEGORY</th>
                <th className="p-4">BASE PRICE</th>
                <th className="p-4">VARIANTS & STOCK</th>
                <th className="p-4">STATUS & READINESS</th>
                <th className="p-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-raw-border">
              {visibleProducts.map((prod) => {
                const missing = prod.missingCommercialFields || [];
                const totalStock = (prod.variants || []).reduce(
                  (sum: number, v: any) => sum + (v.inventory?.available ?? v.inventory?.onHand ?? 0),
                  0
                );
                return (
                  <tr key={prod._id} className="hover:bg-raw-bg/50 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-12 h-14 bg-raw-bg border border-raw-border p-1 shrink-0 flex items-center justify-center">
                        {prod.coverImage ? (
                          <img
                            src={prod.coverImage}
                            alt={prod.title}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <Package className="w-5 h-5 text-raw-muted" />
                        )}
                      </div>
                      <div>
                        <span className="font-bold text-raw-cream block">{prod.title}</span>
                        <span className="text-[10px] text-raw-muted uppercase">/{prod.slug}</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {prod.isDemoData && (
                            <span className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-600 text-zinc-300 text-[9px] uppercase">
                              DEMO / TEST DATA
                            </span>
                          )}
                          {prod.wardrobeEligible && (
                            <span className="px-1.5 py-0.5 bg-emerald-950/60 border border-emerald-700 text-emerald-300 text-[9px] uppercase">
                              WARDROBE READY
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-raw-muted uppercase">
                      {prod.categoryDisplay || prod.categoryName || prod.category || 'Uncategorized'}
                    </td>
                    <td className="p-4 font-bold text-raw-cream">
                      {prod.basePricePaise > 0 ? (
                        <div>
                          <span>{formatINR(prod.basePricePaise)}</span>
                          {prod.compareAtPricePaise > prod.basePricePaise && (
                            <span className="block text-[10px] text-raw-accent line-through font-normal">
                              {formatINR(prod.compareAtPricePaise)}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-yellow-400 text-[10px] uppercase">UNSET (DRAFT)</span>
                      )}
                    </td>
                    <td className="p-4 text-raw-muted">
                      <span className="block text-raw-cream font-bold">
                        {prod.variants?.length || 0} SKUs
                      </span>
                      <span className="text-[10px]">Avail: {totalStock} units</span>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <span
                          className={`inline-block text-[9px] uppercase px-2 py-0.5 border font-bold ${
                            prod.status === 'active'
                              ? 'border-green-600 text-green-400 bg-green-950/30'
                              : prod.status === 'archived'
                              ? 'border-zinc-700 text-zinc-400 bg-zinc-900'
                              : 'border-yellow-600 text-yellow-400 bg-yellow-950/30'
                          }`}
                        >
                          {prod.status}
                        </span>
                        {missing.length > 0 && !prod.isDemoData && (
                          <div className="flex items-center gap-1 text-[10px] text-amber-300">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>Missing: {missing.join(', ')}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="px-3 py-1.5 bg-raw-bg hover:bg-raw-border border border-raw-border text-raw-cream inline-flex items-center gap-1.5 uppercase text-[10px] tracking-wider"
                      >
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Creation / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-raw-surface border border-raw-border w-full max-w-4xl my-8 p-6 space-y-6 max-h-[90vh] overflow-y-auto text-raw-cream">
            <div className="flex justify-between items-center border-b border-raw-border pb-4">
              <div>
                <span className="text-[10px] text-raw-accent uppercase font-bold tracking-widest block">
                  {editingProduct ? 'EDITING ARTICLE' : 'NEW SPECIFICATION'}
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tight">
                  {editingProduct ? editingProduct.title : 'CREATE ARTICLE RECORD'}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 text-raw-muted hover:text-raw-cream"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-raw-accent/15 border border-raw-accent text-raw-accent text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    PRODUCT TITLE *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    SLUG (URL PATH) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    CATEGORY *
                  </label>
                  <select
                    value={formData.categorySlug}
                    onChange={(e) => setFormData({ ...formData, categorySlug: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    SELLING PRICE (INR ₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.basePriceRupees}
                    onChange={(e) => setFormData({ ...formData, basePriceRupees: e.target.value })}
                    placeholder="Unset for Draft"
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    COMPARE ORIGINAL (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.compareAtPriceRupees}
                    onChange={(e) => setFormData({ ...formData, compareAtPriceRupees: e.target.value })}
                    placeholder="Optional Sale MRP"
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    STATUS *
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none"
                  >
                    <option value="draft">DRAFT (UNPUBLISHED)</option>
                    <option value="active">ACTIVE (PUBLISHED)</option>
                    <option value="archived">ARCHIVED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    FIT PROFILE
                  </label>
                  <select
                    value={formData.fit}
                    onChange={(e) => setFormData({ ...formData, fit: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none"
                  >
                    <option value="oversized">OVERSIZED</option>
                    <option value="relaxed">RELAXED</option>
                    <option value="regular">REGULAR</option>
                    <option value="slim">SLIM</option>
                    <option value="boxy">BOXY</option>
                  </select>
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    FABRIC / COMPOSITION
                  </label>
                  <input
                    type="text"
                    value={formData.fabricDetails}
                    onChange={(e) => setFormData({ ...formData, fabricDetails: e.target.value })}
                    placeholder="Only confirmed material info"
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    LINKED SIZE CHART
                  </label>
                  <select
                    value={formData.sizeChartId}
                    onChange={(e) => setFormData({ ...formData, sizeChartId: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none"
                  >
                    <option value="">Auto-match Category Chart (or None)</option>
                    {sizeCharts.map((ch) => (
                      <option key={ch._id} value={ch._id}>
                        {ch.title || ch.category} ({ch.category})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    DESCRIPTION *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                  />
                </div>
                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    CARE INSTRUCTIONS
                  </label>
                  <textarea
                    rows={3}
                    value={formData.careInstructions}
                    onChange={(e) => setFormData({ ...formData, careInstructions: e.target.value })}
                    placeholder="Confirmed wash & care instructions"
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                  />
                </div>
              </div>

              {/* Storefront Eligibility Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-raw-bg border border-raw-border">
                <label className="flex items-center gap-2 cursor-pointer text-raw-cream">
                  <input
                    type="checkbox"
                    checked={formData.isNewArrival}
                    onChange={(e) => setFormData({ ...formData, isNewArrival: e.target.checked })}
                    className="w-4 h-4 accent-[#FF1717]"
                  />
                  <span className="uppercase text-[11px] font-bold">NEW ARRIVALS FLAG</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-raw-cream">
                  <input
                    type="checkbox"
                    checked={formData.wardrobeEligible}
                    onChange={(e) => setFormData({ ...formData, wardrobeEligible: e.target.checked })}
                    className="w-4 h-4 accent-[#FF1717]"
                  />
                  <span className="uppercase text-[11px] font-bold">WARDROBE ELIGIBLE (FULL GARMENT)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-raw-cream">
                  <input
                    type="checkbox"
                    checked={formData.hasBuiltInHanger}
                    onChange={(e) => setFormData({ ...formData, hasBuiltInHanger: e.target.checked })}
                    className="w-4 h-4 accent-[#FF1717]"
                  />
                  <span className="uppercase text-[11px] font-bold">PHOTO ALREADY HAS HANGER</span>
                </label>
              </div>

              {/* Media & Gallery Controls */}
              <div className="space-y-4 pt-3 border-t border-raw-border">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-lg uppercase text-raw-cream">
                    MEDIA, COVER THUMBNAIL & GALLERY ORDER
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget(mediaPickerTarget === 'gallery' ? null : 'gallery')}
                      className="px-3 py-1 bg-raw-bg border border-raw-border hover:border-raw-cream text-raw-cream uppercase text-[10px] flex items-center gap-1"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-raw-accent" /> Add From Media Library
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-raw-muted uppercase tracking-wider mb-1">
                      MAIN COVER IMAGE PATH
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.coverImage}
                        onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                        placeholder="/uploads/articles/..."
                        className="flex-1 px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                      />
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget(mediaPickerTarget === 'cover' ? null : 'cover')}
                        className="px-3 py-2 bg-raw-bg border border-raw-border hover:border-raw-cream text-[10px] uppercase"
                      >
                        Pick
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-raw-muted uppercase tracking-wider mb-1">
                      WARDROBE CUTOUT IMAGE (PNG)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.cutoutImage}
                        onChange={(e) => setFormData({ ...formData, cutoutImage: e.target.value })}
                        placeholder="Optional transparent PNG cutout"
                        className="flex-1 px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                      />
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget(mediaPickerTarget === 'cutout' ? null : 'cutout')}
                        className="px-3 py-2 bg-raw-bg border border-raw-border hover:border-raw-cream text-[10px] uppercase"
                      >
                        Pick
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inline Media Library Selector Drawer */}
                {mediaPickerTarget && (
                  <div className="p-3 bg-raw-bg border border-raw-accent/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase text-raw-accent font-bold">
                        SELECT ASSET FOR: {mediaPickerTarget.toUpperCase()} ({mediaAssets.length} FILES)
                      </span>
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget(null)}
                        className="text-raw-muted hover:text-raw-cream"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto">
                      {mediaAssets.map((asset: any) => (
                        <button
                          key={asset._id}
                          type="button"
                          onClick={() => handleSelectMediaAsset(asset.url)}
                          className="border border-raw-border hover:border-raw-accent bg-raw-surface p-1 text-left transition-colors"
                          title={asset.originalName || asset.url}
                        >
                          <img
                            src={asset.url}
                            alt={asset.originalName || 'media'}
                            className="w-full h-16 object-contain"
                          />
                          <span className="block text-[9px] text-raw-muted truncate mt-1">
                            {asset.originalName || asset.url.split('/').pop()}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ordered Gallery Thumbnails */}
                {formData.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {formData.images.map((imgUrl, idx) => {
                      const isCover = formData.coverImage === imgUrl;
                      return (
                        <div
                          key={`${imgUrl}-${idx}`}
                          className={`p-2 bg-raw-bg border ${isCover ? 'border-raw-accent' : 'border-raw-border'} space-y-2`}
                        >
                          <div className="h-28 bg-raw-surface flex items-center justify-center p-1">
                            <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-contain" />
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => setFormData({ ...formData, coverImage: imgUrl })}
                              className={`px-1.5 py-0.5 text-[9px] uppercase border flex items-center gap-1 ${
                                isCover
                                  ? 'bg-raw-accent text-white border-raw-accent'
                                  : 'border-raw-border text-raw-muted hover:text-raw-cream'
                              }`}
                            >
                              <Star className="w-2.5 h-2.5" /> {isCover ? 'Cover' : 'Set Cover'}
                            </button>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveGalleryImage(idx, -1)}
                                className="p-1 text-raw-muted hover:text-raw-cream disabled:opacity-30"
                                title="Move Up"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === formData.images.length - 1}
                                onClick={() => moveGalleryImage(idx, 1)}
                                className="p-1 text-raw-muted hover:text-raw-cream disabled:opacity-30"
                                title="Move Down"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeGalleryImage(idx)}
                                className="p-1 text-raw-muted hover:text-raw-accent"
                                title="Remove from gallery"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Variant Matrix Table */}
              <div className="space-y-3 pt-4 border-t border-raw-border">
                <div className="flex justify-between items-center">
                  <h3 className="font-display font-bold text-lg uppercase text-raw-cream">
                    VARIANT MATRIX (SIZE / COLOUR / SKU / STOCK / PRICE)
                  </h3>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="px-3 py-1 bg-raw-bg border border-raw-border hover:bg-raw-border text-raw-cream uppercase text-[10px]"
                  >
                    + Add Variant Row
                  </button>
                </div>

                <div className="space-y-2">
                  {formData.variants.map((v, idx) => (
                    <div
                      key={v._id || idx}
                      className="grid grid-cols-12 gap-2 bg-raw-bg p-2 border border-raw-border items-center"
                    >
                      <div className="col-span-2">
                        <input
                          type="text"
                          value={v.size}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].size = e.target.value.toUpperCase();
                            setFormData({ ...formData, variants: updated });
                          }}
                          placeholder="Size (S/M/L)"
                          className="w-full px-2 py-1 bg-raw-surface border border-raw-border text-center uppercase"
                        />
                      </div>
                      <div className="col-span-3 flex items-center gap-1">
                        <input
                          type="color"
                          value={v.colorHex || '#101010'}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].colorHex = e.target.value;
                            setFormData({ ...formData, variants: updated });
                          }}
                          className="w-7 h-7 bg-transparent border border-raw-border cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={v.colorName}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].colorName = e.target.value;
                            setFormData({ ...formData, variants: updated });
                          }}
                          placeholder="Colour Name"
                          className="w-full px-2 py-1 bg-raw-surface border border-raw-border"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="text"
                          value={v.sku}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].sku = e.target.value;
                            setFormData({ ...formData, variants: updated });
                          }}
                          placeholder="SKU"
                          className="w-full px-2 py-1 bg-raw-surface border border-raw-border uppercase text-[10px]"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          min="0"
                          value={v.stock}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].stock = Number(e.target.value);
                            setFormData({ ...formData, variants: updated });
                          }}
                          placeholder="Stock"
                          className="w-full px-2 py-1 bg-raw-surface border border-raw-border text-center"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          min="0"
                          value={v.priceRupees}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].priceRupees = e.target.value;
                            setFormData({ ...formData, variants: updated });
                          }}
                          placeholder="₹ Price"
                          className="w-full px-2 py-1 bg-raw-surface border border-raw-border text-center"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => removeVariantRow(idx)}
                          className="text-raw-muted hover:text-raw-accent p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-raw-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 bg-raw-bg hover:bg-raw-border border border-raw-border text-raw-muted hover:text-raw-cream uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  SAVE ARTICLE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

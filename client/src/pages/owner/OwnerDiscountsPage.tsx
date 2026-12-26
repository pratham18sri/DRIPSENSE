import React, { useEffect, useState } from 'react';
import { Plus, Loader2, X, Trash2 } from 'lucide-react';
import { apiRequest, formatINR } from '../../lib/api.js';

export const OwnerDiscountsPage: React.FC = () => {
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    value: '10',
    minOrderValueRupees: '',
    maxDiscountRupees: '',
    maxUsesTotal: '',
    maxUsesPerCustomer: '1',
    applicableCategories: '',
    startDate: '',
    endDate: '',
    stackable: false,
    isActive: true,
  });

  const fetchDiscounts = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/owner/discounts');
      setDiscounts(res.discounts || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch discounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError('');

    try {
      const rawVal = parseFloat(formData.value);
      const minOrderValuePaise = formData.minOrderValueRupees
        ? Math.round(parseFloat(formData.minOrderValueRupees) * 100)
        : 0;
      const maxDiscountPaise = formData.maxDiscountRupees
        ? Math.round(parseFloat(formData.maxDiscountRupees) * 100)
        : undefined;

      await apiRequest('/owner/discounts', {
        method: 'POST',
        body: JSON.stringify({
          code: formData.code.toUpperCase().trim(),
          description: formData.description.trim() || undefined,
          discountType: formData.discountType,
          value: formData.discountType === 'fixed' ? Math.round(rawVal * 100) : rawVal,
          minOrderValuePaise,
          maxDiscountPaise,
          maxUsesTotal: formData.maxUsesTotal ? parseInt(formData.maxUsesTotal, 10) : undefined,
          maxUsesPerCustomer: formData.maxUsesPerCustomer ? parseInt(formData.maxUsesPerCustomer, 10) : 1,
          applicableCategories: formData.applicableCategories
            ? formData.applicableCategories.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
            : [],
          startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
          endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
          stackable: formData.stackable,
          isActive: formData.isActive,
        }),
      });

      setModalOpen(false);
      setFormData({
        code: '',
        description: '',
        discountType: 'percentage',
        value: '10',
        minOrderValueRupees: '',
        maxDiscountRupees: '',
        maxUsesTotal: '',
        maxUsesPerCustomer: '1',
        applicableCategories: '',
        startDate: '',
        endDate: '',
        stackable: false,
        isActive: true,
      });
      fetchDiscounts();
    } catch (err: any) {
      setError(err.message || 'Failed to create discount');
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (d: any) => {
    await apiRequest(`/owner/discounts/${d._id}`, {
      method: 'PUT',
      body: JSON.stringify({ isActive: !d.isActive }),
    });
    fetchDiscounts();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this promo code permanently?')) return;
    await apiRequest(`/owner/discounts/${id}`, { method: 'DELETE' });
    fetchDiscounts();
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-raw-accent font-semibold block mb-1">
            MARKETING &amp; PROMOTIONS
          </span>
          <h1 className="font-condensed font-semibold text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
            DISCOUNT CAMPAIGNS
          </h1>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-5 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-semibold text-xs uppercase tracking-widest flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> CREATE PROMO CODE
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-raw-muted gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-raw-accent" />
          <p className="uppercase tracking-wider">Loading promo campaigns...</p>
        </div>
      ) : discounts.length === 0 ? (
        <div className="py-16 text-center bg-raw-surface border border-raw-border text-raw-muted uppercase">
          No promotional codes configured.
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-raw-border bg-raw-bg text-xs text-raw-muted uppercase tracking-wider">
                <th className="p-4">CODE</th>
                <th className="p-4">TYPE</th>
                <th className="p-4">BENEFIT</th>
                <th className="p-4">MIN ORDER</th>
                <th className="p-4 text-center">USAGE / LIMIT</th>
                <th className="p-4">VALIDITY</th>
                <th className="p-4">STATUS</th>
                <th className="p-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-raw-border">
              {discounts.map((d) => {
                const isExpired = d.endDate && new Date(d.endDate) < new Date();
                const dType = d.discountType || 'percentage';
                return (
                  <tr key={d._id} className="hover:bg-raw-bg/50 transition-colors">
                    <td className="p-4">
                      <span className="font-semibold text-raw-cream text-sm tracking-wider block">{d.code}</span>
                      {d.applicableCategories?.length > 0 && (
                        <span className="text-[11px] text-raw-muted">Categories: {d.applicableCategories.join(', ')}</span>
                      )}
                    </td>
                    <td className="p-4 text-raw-muted uppercase">{dType}</td>
                    <td className="p-4 font-semibold text-raw-accent">
                      {dType === 'percentage' ? `${d.value}% OFF` : `${formatINR(d.value)} OFF`}
                      {d.maxDiscountPaise ? ` (Max ${formatINR(d.maxDiscountPaise)})` : ''}
                    </td>
                    <td className="p-4 text-raw-muted">
                      {d.minOrderValuePaise > 0 ? formatINR(d.minOrderValuePaise) : 'No Minimum'}
                    </td>
                    <td className="p-4 text-center text-raw-cream">
                      {d.usedCount || 0} / {d.maxUsesTotal || '∞'}
                      <span className="block text-[11px] text-raw-muted">{d.maxUsesPerCustomer || 1}/cust</span>
                    </td>
                    <td className="p-4 text-raw-muted text-[11px]">
                      {d.startDate ? new Date(d.startDate).toLocaleDateString() : 'Immediate'} →{' '}
                      {d.endDate ? new Date(d.endDate).toLocaleDateString() : 'No Expiry'}
                      {isExpired && <span className="block text-raw-accent font-semibold">EXPIRED</span>}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => toggleActive(d)}
                        className={`text-[11px] uppercase px-2 py-0.5 border ${
                          d.isActive ? 'border-green-600 text-green-400' : 'border-raw-border text-raw-muted'
                        }`}
                      >
                        {d.isActive ? 'ACTIVE' : 'DISABLED'}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(d._id)}
                        className="p-1.5 text-raw-muted hover:text-raw-accent"
                        title="Delete promo code"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-raw-surface border border-raw-border w-full max-w-lg p-6 space-y-5 text-raw-cream my-8">
            <div className="flex justify-between items-center border-b border-raw-border pb-3">
              <h3 className="font-condensed font-semibold text-xl uppercase">CREATE PROMOTIONAL CODE</h3>
              <button onClick={() => setModalOpen(false)} className="text-raw-muted hover:text-raw-cream">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-raw-accent/15 border border-raw-accent text-raw-accent text-xs">{error}</div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-raw-muted uppercase mb-1">CODE (UPPERCASE) *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="DRIP15"
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border uppercase"
                  />
                </div>
                <div>
                  <label className="block text-raw-muted uppercase mb-1">DISCOUNT TYPE *</label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value as any })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-raw-muted uppercase mb-1">VALUE *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                  />
                </div>
                <div>
                  <label className="block text-raw-muted uppercase mb-1">MIN ORDER (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minOrderValueRupees}
                    onChange={(e) => setFormData({ ...formData, minOrderValueRupees: e.target.value })}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                  />
                </div>
                <div>
                  <label className="block text-raw-muted uppercase mb-1">MAX CAP (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.maxDiscountRupees}
                    onChange={(e) => setFormData({ ...formData, maxDiscountRupees: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-raw-muted uppercase mb-1">TOTAL LIMIT</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.maxUsesTotal}
                    onChange={(e) => setFormData({ ...formData, maxUsesTotal: e.target.value })}
                    placeholder="Unlimited"
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                  />
                </div>
                <div>
                  <label className="block text-raw-muted uppercase mb-1">PER-CUSTOMER LIMIT</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.maxUsesPerCustomer}
                    onChange={(e) => setFormData({ ...formData, maxUsesPerCustomer: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-raw-muted uppercase mb-1">START DATE</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                  />
                </div>
                <div>
                  <label className="block text-raw-muted uppercase mb-1">END DATE</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                  />
                </div>
              </div>

              <div>
                <label className="block text-raw-muted uppercase mb-1">ELIGIBLE CATEGORIES (COMMA SEPARATED)</label>
                <input
                  type="text"
                  value={formData.applicableCategories}
                  onChange={(e) => setFormData({ ...formData, applicableCategories: e.target.value })}
                  placeholder="t-shirts, hoodies (leave blank for all)"
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-raw-border">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-raw-border">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-semibold uppercase"
                >
                  {creating ? 'SAVING...' : 'CREATE DISCOUNT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

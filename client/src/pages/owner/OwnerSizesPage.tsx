import React, { useEffect, useState } from 'react';
import {
  Ruler,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Info,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

interface IMeasurementRow {
  size: string;
  chest?: number;
  waist?: number;
  hips?: number;
  length?: number;
  inseam?: number;
  sleeve?: number;
  shoulder?: number;
  unit: 'cm' | 'in';
}

interface ISizeChart {
  _id: string;
  title?: string;
  category: string;
  description?: string;
  measurements: IMeasurementRow[];
  fitNotes?: string;
  affectedProductCount?: number;
  affectedProducts?: { _id: string; title: string; slug: string }[];
  updatedAt: string;
}

const STANDARD_CATEGORIES = [
  't-shirts',
  'shirts',
  'hoodies',
  'sweatshirts',
  'jackets',
  'jeans',
  'pants',
  'trousers',
  'outerwear',
  'co-ords',
];

export const OwnerSizesPage: React.FC = () => {
  const [sizeCharts, setSizeCharts] = useState<ISizeChart[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingChart, setEditingChart] = useState<ISizeChart | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('t-shirts');
  const [description, setDescription] = useState('');
  const [fitNotes, setFitNotes] = useState('');
  const [unit, setUnit] = useState<'cm' | 'in'>('in');
  const [rows, setRows] = useState<IMeasurementRow[]>([
    { size: 'S', unit: 'in' },
    { size: 'M', unit: 'in' },
    { size: 'L', unit: 'in' },
  ]);
  const [saving, setSaving] = useState(false);

  const fetchCharts = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/owner/size-charts');
      setSizeCharts(res.sizeCharts || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load size charts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCharts();
  }, []);

  const openCreateModal = () => {
    setEditingChart(null);
    setTitle('');
    setCategory('t-shirts');
    setDescription('');
    setFitNotes('');
    setUnit('in');
    setRows([
      { size: 'S', unit: 'in' },
      { size: 'M', unit: 'in' },
      { size: 'L', unit: 'in' },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (chart: ISizeChart) => {
    setEditingChart(chart);
    setTitle(chart.title || `${chart.category.toUpperCase()} FIT CHART`);
    setCategory(chart.category);
    setDescription(chart.description || '');
    setFitNotes(chart.fitNotes || '');
    setUnit((chart.measurements?.[0]?.unit as 'cm' | 'in') || 'in');
    setRows(
      chart.measurements?.length > 0
        ? chart.measurements
        : [{ size: 'M', unit: 'in' }]
    );
    setModalOpen(true);
  };

  const handleRowChange = (index: number, field: keyof IMeasurementRow, value: any) => {
    const updated = [...rows];
    updated[index] = { ...updated[index], [field]: value };
    setRows(updated);
  };

  const addRow = () => {
    setRows([...rows, { size: 'XL', unit }]);
  };

  const removeRow = (index: number) => {
    if (rows.length <= 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        title: title.trim() || `${category.toUpperCase()} FIT SPECIFICATION`,
        category,
        description: description.trim() || title.trim(),
        fitNotes: fitNotes.trim(),
        measurements: rows.map((r) => ({
          size: r.size.trim().toUpperCase(),
          unit,
          chest: r.chest ? Number(r.chest) : undefined,
          waist: r.waist ? Number(r.waist) : undefined,
          hips: r.hips ? Number(r.hips) : undefined,
          length: r.length ? Number(r.length) : undefined,
          inseam: r.inseam ? Number(r.inseam) : undefined,
          sleeve: r.sleeve ? Number(r.sleeve) : undefined,
          shoulder: r.shoulder ? Number(r.shoulder) : undefined,
        })),
      };

      if (editingChart) {
        await apiRequest(`/owner/size-charts/${editingChart._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccess(
          `Size chart updated (${editingChart.affectedProductCount || 0} linked product(s) will reflect verified measurements).`
        );
      } else {
        await apiRequest('/owner/size-charts', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccess('Size chart registered successfully.');
      }

      setModalOpen(false);
      fetchCharts();
    } catch (err: any) {
      setError(err.message || 'Failed to save size chart');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Are you sure you want to delete the size chart "${catName}"?`)) return;
    try {
      await apiRequest(`/owner/size-charts/${id}`, { method: 'DELETE' });
      setSuccess(`Size chart "${catName}" deleted.`);
      fetchCharts();
    } catch (err: any) {
      setError(err.message || 'Failed to delete size chart');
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
              VERIFIED GARMENT GRADING
            </span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tighter text-raw-cream">
            SIZE CHARTS & MEASUREMENTS
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1">
            Associate verified size measurements per garment or category. Products without verified charts show &ldquo;Size guide unavailable&rdquo;.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest transition-colors shadow-lg shadow-raw-accent/20"
        >
          <Plus className="w-4 h-4" />
          <span>NEW SIZE CHART</span>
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

      {/* Size Charts List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
          <span className="text-xs uppercase tracking-widest">LOADING SIZE MATRIX...</span>
        </div>
      ) : sizeCharts.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-raw-border bg-raw-surface p-8">
          <Ruler className="w-10 h-10 text-raw-muted mx-auto mb-3 opacity-40" />
          <h3 className="font-display font-bold text-lg text-raw-cream uppercase">
            NO VERIFIED SIZE CHARTS CONFIGURED
          </h3>
          <p className="font-mono text-xs text-raw-muted mt-1 max-w-md mx-auto">
            Measure actual garment pieces and create category or article-specific size charts so buyers receive truthful sizing data.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-mono text-xs font-bold uppercase tracking-wider"
          >
            CREATE FIRST VERIFIED CHART
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {sizeCharts.map((chart) => {
            const unitLabel = chart.measurements?.[0]?.unit || 'in';
            const affected = chart.affectedProducts || [];
            return (
              <div key={chart._id} className="bg-raw-surface border border-raw-border overflow-hidden">
                {/* Header */}
                <div className="p-5 border-b border-raw-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-raw-bg/40">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-2.5 py-1 bg-raw-accent text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                        {chart.category}
                      </span>
                      <h3 className="font-display font-black text-xl uppercase tracking-tight text-raw-cream">
                        {chart.title || chart.description || `${chart.category.toUpperCase()} FIT SPECIFICATION`}
                      </h3>
                      <span className="px-2 py-0.5 border border-raw-border text-raw-muted font-mono text-[10px] uppercase">
                        Linked Products: {chart.affectedProductCount ?? affected.length}
                      </span>
                    </div>
                    {chart.description && chart.description !== chart.title && (
                      <p className="font-mono text-xs text-raw-muted mt-1">{chart.description}</p>
                    )}
                    {chart.fitNotes && (
                      <p className="font-mono text-xs text-raw-muted mt-1 italic">&ldquo;{chart.fitNotes}&rdquo;</p>
                    )}
                    {affected.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {affected.map((p) => (
                          <span
                            key={p._id}
                            className="px-2 py-0.5 bg-raw-bg border border-raw-border font-mono text-[10px] text-raw-cream"
                          >
                            {p.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(chart)}
                      className="p-2 border border-raw-border hover:border-raw-cream text-raw-cream hover:bg-raw-bg transition-colors"
                      title="Edit Size Chart"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(chart._id, chart.title || chart.category)}
                      className="p-2 border border-raw-border hover:border-raw-accent text-raw-accent hover:bg-red-950/20 transition-colors"
                      title="Delete Size Chart"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Matrix Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4">SIZE</th>
                        <th className="py-3 px-4">CHEST ({unitLabel})</th>
                        <th className="py-3 px-4">WAIST ({unitLabel})</th>
                        <th className="py-3 px-4">HIPS ({unitLabel})</th>
                        <th className="py-3 px-4">LENGTH ({unitLabel})</th>
                        <th className="py-3 px-4">INSEAM ({unitLabel})</th>
                        <th className="py-3 px-4">SLEEVE ({unitLabel})</th>
                        <th className="py-3 px-4">SHOULDER ({unitLabel})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-raw-border">
                      {chart.measurements.map((m, idx) => (
                        <tr key={idx} className="hover:bg-raw-bg/50 transition-colors">
                          <td className="py-3 px-4 font-bold text-raw-cream text-sm">{m.size}</td>
                          <td className="py-3 px-4 text-raw-muted">{m.chest ? `${m.chest} ${m.unit || unitLabel}` : '—'}</td>
                          <td className="py-3 px-4 text-raw-muted">{m.waist ? `${m.waist} ${m.unit || unitLabel}` : '—'}</td>
                          <td className="py-3 px-4 text-raw-muted">{m.hips ? `${m.hips} ${m.unit || unitLabel}` : '—'}</td>
                          <td className="py-3 px-4 text-raw-muted">{m.length ? `${m.length} ${m.unit || unitLabel}` : '—'}</td>
                          <td className="py-3 px-4 text-raw-muted">{m.inseam ? `${m.inseam} ${m.unit || unitLabel}` : '—'}</td>
                          <td className="py-3 px-4 text-raw-muted">{m.sleeve ? `${m.sleeve} ${m.unit || unitLabel}` : '—'}</td>
                          <td className="py-3 px-4 text-raw-muted">{m.shoulder ? `${m.shoulder} ${m.unit || unitLabel}` : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-raw-surface border border-raw-border w-full max-w-4xl my-8 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-raw-border flex items-center justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
                  {editingChart ? 'MODIFY SPECIFICATION' : 'NEW SIZING SPECIFICATION'}
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tighter text-raw-cream mt-0.5">
                  {editingChart ? `EDIT ${(editingChart.title || category).toUpperCase()}` : 'REGISTER VERIFIED SIZE CHART'}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-raw-muted hover:text-raw-cream p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {editingChart && (editingChart.affectedProductCount || 0) > 0 && (
                <div className="p-3 bg-amber-950/30 border border-amber-700/60 font-mono text-xs text-amber-200 flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    Updating this shared chart will update measurements shown on {editingChart.affectedProductCount} product(s).
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                    Chart Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Oversized Tee Size Guide"
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                    required
                  >
                    {STANDARD_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                    Measurement Unit *
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as 'cm' | 'in')}
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                  >
                    <option value="in">Inches (in)</option>
                    <option value="cm">Centimetres (cm)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                    Subtitle / Description
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Boxy Drop-Shoulder Block"
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                    Editorial Fit Notes
                  </label>
                  <input
                    type="text"
                    value={fitNotes}
                    onChange={(e) => setFitNotes(e.target.value)}
                    placeholder="Only confirmed fit notes"
                    className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                  />
                </div>
              </div>

              {/* Dynamic Measurement Rows */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted">
                    Graded Measurements ({unit}) — Fill only applicable columns
                  </label>
                  <button
                    type="button"
                    onClick={addRow}
                    className="text-raw-accent hover:text-white font-mono text-[10px] uppercase tracking-wider font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    ADD SIZE ROW
                  </button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  <div className="grid grid-cols-9 gap-2 px-2 text-[9px] font-mono text-raw-muted uppercase">
                    <span>Size</span>
                    <span>Chest</span>
                    <span>Waist</span>
                    <span>Hips</span>
                    <span>Length</span>
                    <span>Inseam</span>
                    <span>Sleeve</span>
                    <span>Shoulder</span>
                    <span></span>
                  </div>
                  {rows.map((row, index) => (
                    <div
                      key={index}
                      className="p-2 bg-raw-bg border border-raw-border grid grid-cols-9 gap-2 items-center"
                    >
                      <input
                        type="text"
                        value={row.size}
                        onChange={(e) => handleRowChange(index, 'size', e.target.value)}
                        placeholder="Size"
                        className="w-full bg-raw-surface border border-raw-border px-2 py-1 text-xs font-mono text-raw-cream font-bold text-center"
                        required
                      />
                      <input
                        type="number"
                        step="any"
                        value={row.chest || ''}
                        onChange={(e) => handleRowChange(index, 'chest', e.target.value)}
                        placeholder="Chest"
                        className="w-full bg-raw-surface border border-raw-border px-2 py-1 text-xs font-mono text-raw-cream"
                      />
                      <input
                        type="number"
                        step="any"
                        value={row.waist || ''}
                        onChange={(e) => handleRowChange(index, 'waist', e.target.value)}
                        placeholder="Waist"
                        className="w-full bg-raw-surface border border-raw-border px-2 py-1 text-xs font-mono text-raw-cream"
                      />
                      <input
                        type="number"
                        step="any"
                        value={row.hips || ''}
                        onChange={(e) => handleRowChange(index, 'hips', e.target.value)}
                        placeholder="Hips"
                        className="w-full bg-raw-surface border border-raw-border px-2 py-1 text-xs font-mono text-raw-cream"
                      />
                      <input
                        type="number"
                        step="any"
                        value={row.length || ''}
                        onChange={(e) => handleRowChange(index, 'length', e.target.value)}
                        placeholder="Length"
                        className="w-full bg-raw-surface border border-raw-border px-2 py-1 text-xs font-mono text-raw-cream"
                      />
                      <input
                        type="number"
                        step="any"
                        value={row.inseam || ''}
                        onChange={(e) => handleRowChange(index, 'inseam', e.target.value)}
                        placeholder="Inseam"
                        className="w-full bg-raw-surface border border-raw-border px-2 py-1 text-xs font-mono text-raw-cream"
                      />
                      <input
                        type="number"
                        step="any"
                        value={row.sleeve || ''}
                        onChange={(e) => handleRowChange(index, 'sleeve', e.target.value)}
                        placeholder="Sleeve"
                        className="w-full bg-raw-surface border border-raw-border px-2 py-1 text-xs font-mono text-raw-cream"
                      />
                      <input
                        type="number"
                        step="any"
                        value={row.shoulder || ''}
                        onChange={(e) => handleRowChange(index, 'shoulder', e.target.value)}
                        placeholder="Shoulder"
                        className="w-full bg-raw-surface border border-raw-border px-2 py-1 text-xs font-mono text-raw-cream"
                      />
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => removeRow(index)}
                          className="text-raw-muted hover:text-raw-accent p-1"
                          title="Remove Row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="pt-4 border-t border-raw-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-raw-border hover:border-raw-cream text-raw-cream font-mono text-xs uppercase tracking-wider transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest transition-colors flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingChart ? 'SAVE CHANGES' : 'CREATE CHART'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

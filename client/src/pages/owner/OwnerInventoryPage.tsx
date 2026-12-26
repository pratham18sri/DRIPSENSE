import React, { useEffect, useState } from 'react';
import {
  Boxes,
  AlertTriangle,
  ArrowUpDown,
  History,
  Check,
  Loader2,
  X,
  Filter,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

export const OwnerInventoryPage: React.FC = () => {
  const [balances, setBalances] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [activeTab, setActiveTab] = useState<'balances' | 'movements'>('balances');

  // Adjustment Modal
  const [selectedBalance, setSelectedBalance] = useState<any | null>(null);
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');
  const [adjusting, setAdjusting] = useState(false);
  const [error, setError] = useState('');

  const fetchBalances = async () => {
    setLoading(true);
    try {
      const endpoint = lowStockOnly
        ? '/owner/inventory?lowStock=true'
        : '/owner/inventory';
      const res = await apiRequest(endpoint);
      setBalances(res.balances || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch inventory balances');
    } finally {
      setLoading(false);
    }
  };

  const fetchMovements = async () => {
    try {
      const res = await apiRequest('/owner/inventory/movements');
      setMovements(res.movements || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBalances();
    fetchMovements();
  }, [lowStockOnly]);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBalance) return;
    setAdjusting(true);
    setError('');

    try {
      await apiRequest('/owner/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({
          variantId: selectedBalance.variantId,
          delta: parseInt(delta, 10),
          reason,
        }),
      });
      setSelectedBalance(null);
      fetchBalances();
      fetchMovements();
    } catch (err: any) {
      setError(err.message || 'Failed to adjust inventory balance');
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-raw-accent font-bold block mb-1">
            LOGISTICS & STOCK ACCURACY
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
            INVENTORY OPERATIONS
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('balances')}
            className={`px-4 py-2 border uppercase tracking-wider ${
              activeTab === 'balances'
                ? 'bg-raw-accent border-raw-accent text-white font-bold'
                : 'bg-raw-surface border-raw-border text-raw-muted hover:text-raw-cream'
            }`}
          >
            Real-Time Balances
          </button>
          <button
            onClick={() => setActiveTab('movements')}
            className={`px-4 py-2 border uppercase tracking-wider ${
              activeTab === 'movements'
                ? 'bg-raw-accent border-raw-accent text-white font-bold'
                : 'bg-raw-surface border-raw-border text-raw-muted hover:text-raw-cream'
            }`}
          >
            Audit Ledger (50)
          </button>
        </div>
      </div>

      {activeTab === 'balances' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-raw-surface border border-raw-border p-4 flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none text-raw-muted hover:text-raw-cream">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="w-4 h-4 accent-raw-accent bg-raw-bg"
              />
              <span className="uppercase text-[11px] font-bold">
                SHOW LOW STOCK ONLY (≤ THRESHOLD)
              </span>
            </label>

            <span className="text-raw-muted text-[10px] uppercase">
              Total Managed SKUs: {balances.length}
            </span>
          </div>

          {/* Table */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-raw-muted gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-raw-accent" />
              <p className="uppercase tracking-wider">Loading stock balances...</p>
            </div>
          ) : (
            <div className="bg-raw-surface border border-raw-border overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-raw-border bg-raw-bg text-[10px] text-raw-muted uppercase tracking-wider">
                    <th className="p-4">SKU / GARMENT</th>
                    <th className="p-4">SIZE</th>
                    <th className="p-4">COLOR</th>
                    <th className="p-4 text-center">ON HAND</th>
                    <th className="p-4 text-center">RESERVED</th>
                    <th className="p-4 text-center">COMMITTED</th>
                    <th className="p-4 text-center">AVAILABLE</th>
                    <th className="p-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-raw-border">
                  {balances.map((b) => {
                    const isLow = b.available <= b.lowStockThreshold;
                    return (
                      <tr key={b._id} className="hover:bg-raw-bg/50 transition-colors">
                        <td className="p-4">
                          <span className="font-bold text-raw-cream block">{b.sku}</span>
                          <span className="text-[10px] text-raw-muted uppercase">
                            {b.productTitle}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-raw-cream uppercase">{b.size}</td>
                        <td className="p-4 text-raw-muted flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 border border-raw-border inline-block"
                            style={{ backgroundColor: b.colorHex || '#555' }}
                          />
                          {b.colorName}
                        </td>
                        <td className="p-4 text-center text-raw-cream">{b.onHand}</td>
                        <td className="p-4 text-center text-raw-muted">{b.reserved}</td>
                        <td className="p-4 text-center text-raw-muted">{b.committed}</td>
                        <td className="p-4 text-center">
                          <span
                            className={`font-bold px-2 py-0.5 border text-xs ${
                              isLow
                                ? 'bg-raw-accent/20 border-raw-accent text-raw-accent'
                                : 'bg-raw-bg border-raw-border text-raw-cream'
                            }`}
                          >
                            {b.available}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedBalance(b);
                              setDelta('10');
                            }}
                            className="px-3 py-1.5 bg-raw-bg hover:bg-raw-border border border-raw-border text-raw-cream inline-flex items-center gap-1.5 uppercase text-[10px] tracking-wider"
                          >
                            <ArrowUpDown className="w-3 h-3" /> Adjust
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'movements' && (
        <div className="bg-raw-surface border border-raw-border overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-raw-border bg-raw-bg text-[10px] text-raw-muted uppercase tracking-wider">
                <th className="p-4">TIMESTAMP</th>
                <th className="p-4">SKU</th>
                <th className="p-4">MOVEMENT TYPE</th>
                <th className="p-4 text-center">QUANTITY DELTA</th>
                <th className="p-4 text-center">NEW ON HAND</th>
                <th className="p-4">REASON / NOTE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-raw-border">
              {movements.map((m) => (
                <tr key={m._id} className="hover:bg-raw-bg/50 transition-colors">
                  <td className="p-4 text-[10px] text-raw-muted">
                    {new Date(m.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                  </td>
                  <td className="p-4 font-bold text-raw-cream">{m.sku}</td>
                  <td className="p-4">
                    <span className="text-[10px] uppercase px-1.5 py-0.5 bg-raw-bg border border-raw-border text-raw-muted">
                      {m.movementType}
                    </span>
                  </td>
                  <td
                    className={`p-4 text-center font-bold ${
                      m.quantityDelta > 0 ? 'text-green-400' : 'text-raw-accent'
                    }`}
                  >
                    {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                  </td>
                  <td className="p-4 text-center text-raw-cream">{m.afterOnHand}</td>
                  <td className="p-4 text-raw-muted text-[11px]">{m.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Adjust Modal */}
      {selectedBalance && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border w-full max-w-md p-6 space-y-5 text-raw-cream">
            <div className="flex justify-between items-center border-b border-raw-border pb-3">
              <div>
                <span className="text-[10px] text-raw-accent uppercase font-bold tracking-widest block">
                  MANUAL INVENTORY ADJUSTMENT
                </span>
                <h3 className="font-display font-black text-xl uppercase tracking-tight">
                  {selectedBalance.sku}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBalance(null)}
                className="text-raw-muted hover:text-raw-cream"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-raw-accent/15 border border-raw-accent text-raw-accent text-xs">
                {error}
              </div>
            )}

            <div className="p-3 bg-raw-bg border border-raw-border text-[11px] text-raw-muted space-y-1">
              <p>
                <span className="text-raw-cream font-bold">{selectedBalance.productTitle}</span> (
                {selectedBalance.size} / {selectedBalance.colorName})
              </p>
              <p>Current On Hand: <span className="text-raw-cream font-bold">{selectedBalance.onHand}</span></p>
            </div>

            <form onSubmit={handleAdjust} className="space-y-4">
              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  QUANTITY DELTA (+ FOR REPLENISH, - FOR SCRAP) *
                </label>
                <input
                  type="number"
                  required
                  value={delta}
                  onChange={(e) => setDelta(e.target.value)}
                  placeholder="+10 or -5"
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent text-center font-bold text-base"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  ADJUSTMENT REASON / AUDIT NOTE *
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Physical inventory count correction"
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-raw-border">
                <button
                  type="button"
                  onClick={() => setSelectedBalance(null)}
                  className="px-4 py-2 bg-raw-bg hover:bg-raw-border border border-raw-border uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="px-5 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-1.5"
                >
                  {adjusting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  CONFIRM ADJUSTMENT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

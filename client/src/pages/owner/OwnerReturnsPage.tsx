import React, { useEffect, useState } from 'react';
import { RotateCcw, CheckCircle2, XCircle, Eye, Loader2, X, RefreshCw } from 'lucide-react';
import { apiRequest, formatINR } from '../../lib/api.js';

export const OwnerReturnsPage: React.FC = () => {
  const [returns, setReturns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedReturn, setSelectedReturn] = useState<any | null>(null);

  // Review Form
  const [reviewStatus, setReviewStatus] = useState('inspected');
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [restock, setRestock] = useState(true);
  const [refundRupees, setRefundRupees] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState('');

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const q = statusFilter ? `?status=${statusFilter}` : '';
      const res = await apiRequest(`/owner/returns${q}`);
      setReturns(res.returns || res.returnRequests || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch returns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, [statusFilter]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReturn) return;
    setReviewing(true);
    setError('');

    try {
      const refundPaise = refundRupees ? Math.round(parseFloat(refundRupees) * 100) : undefined;
      await apiRequest(`/owner/returns/${selectedReturn._id}/review`, {
        method: 'POST',
        body: JSON.stringify({
          status: reviewStatus,
          inspectionNotes,
          restock,
          refundAmountPaise: refundPaise,
        }),
      });
      setSelectedReturn(null);
      fetchReturns();
    } catch (err: any) {
      setError(err.message || 'Failed to update return request');
    } finally {
      setReviewing(false);
    }
  };

  const openReviewModal = (ret: any) => {
    setSelectedReturn(ret);
    setReviewStatus(ret.status === 'requested' ? 'approved' : 'inspected');
    setRefundRupees(((ret.refundAmountPaise || 0) / 100).toString() || '');
    setRestock(ret.restocked ?? true);
    setInspectionNotes(ret.inspectionNotes || '');
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-raw-accent font-bold block mb-1">
            AFTER-SALES & FABRIC INSPECTION
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
            RETURNS & EXCHANGES
          </h1>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none"
        >
          <option value="">ALL RETURN STATUSES</option>
          <option value="requested">REQUESTED (NEW)</option>
          <option value="approved">APPROVED FOR COURIER PICKUP</option>
          <option value="received">RECEIVED AT ATELIER</option>
          <option value="inspected">INSPECTED</option>
          <option value="restocked">RESTOCKED</option>
          <option value="refunded">REFUNDED</option>
          <option value="rejected">REJECTED</option>
        </select>
      </div>

      {/* Returns Table */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-raw-muted gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-raw-accent" />
          <p className="uppercase tracking-wider">Loading returns docket...</p>
        </div>
      ) : returns.length === 0 ? (
        <div className="py-16 text-center bg-raw-surface border border-raw-border text-raw-muted uppercase">
          No return requests currently found.
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-raw-border bg-raw-bg text-[10px] text-raw-muted uppercase tracking-wider">
                <th className="p-4">RETURN ID</th>
                <th className="p-4">ORDER REF</th>
                <th className="p-4">CUSTOMER</th>
                <th className="p-4">REASON</th>
                <th className="p-4 text-center">RESTOCKED?</th>
                <th className="p-4">STATUS</th>
                <th className="p-4 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-raw-border">
              {returns.map((ret) => (
                <tr key={ret._id} className="hover:bg-raw-bg/50 transition-colors">
                  <td className="p-4 font-bold text-raw-cream">
                    {ret._id.slice(-8).toUpperCase()}
                  </td>
                  <td className="p-4 text-raw-accent font-bold">
                    {ret.orderReference || ret.order?.orderReference || 'N/A'}
                  </td>
                  <td className="p-4 text-raw-muted">
                    {ret.customerEmail || ret.user?.email || 'Customer'}
                  </td>
                  <td className="p-4 text-raw-muted text-[11px] max-w-xs truncate">
                    <span className="uppercase text-raw-cream font-bold mr-1">[{ret.type || 'refund'}]</span>
                    {ret.reasonCategory?.replace('_', ' ')} {ret.customerNotes ? `— ${ret.customerNotes}` : ''}
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`text-[9px] uppercase px-1.5 py-0.5 border ${
                        ret.restocked
                          ? 'border-green-600 text-green-400'
                          : 'border-raw-border text-raw-muted'
                      }`}
                    >
                      {ret.restocked ? 'YES' : 'NO'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-[9px] uppercase px-2 py-0.5 border ${
                        ret.status === 'refunded' || ret.status === 'restocked'
                          ? 'border-green-600 text-green-400'
                          : ret.status === 'rejected'
                          ? 'border-raw-accent text-raw-accent'
                          : 'border-yellow-600 text-yellow-400'
                      }`}
                    >
                      {ret.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => openReviewModal(ret)}
                      className="px-3 py-1.5 bg-raw-bg hover:bg-raw-border border border-raw-border text-raw-cream inline-flex items-center gap-1.5 uppercase text-[10px] tracking-wider"
                    >
                      <Eye className="w-3 h-3" /> Inspect / Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal */}
      {selectedReturn && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border w-full max-w-lg p-6 space-y-5 text-raw-cream">
            <div className="flex justify-between items-center border-b border-raw-border pb-3">
              <div>
                <span className="text-[10px] text-raw-accent uppercase font-bold tracking-widest block">
                  INSPECTION VERDICT
                </span>
                <h3 className="font-display font-black text-xl uppercase tracking-tight">
                  {selectedReturn.type === 'exchange' ? 'EXCHANGE' : 'RETURN'} FOR {selectedReturn.orderReference || selectedReturn.order?.orderReference}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReturn(null)}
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
              <p>Category: <span className="text-raw-cream uppercase">{selectedReturn.reasonCategory}</span></p>
              {selectedReturn.customerNotes && <p>Notes: <span className="text-raw-cream">{selectedReturn.customerNotes}</span></p>}
              <p>Items involved: {selectedReturn.items?.length || 1} unit(s)</p>
              {selectedReturn.replacementOrderReference && (
                <p className="text-emerald-400">Replacement Ref: {selectedReturn.replacementOrderReference}</p>
              )}
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  NEW INSPECTION STATUS *
                </label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none"
                >
                  <option value="approved">APPROVED FOR RETURN</option>
                  <option value="received">RECEIVED AT ATELIER</option>
                  <option value="inspected">INSPECTED (TAGS INTACT)</option>
                  <option value="restocked">RESTOCKED (RETURN TO INVENTORY)</option>
                  <option value="refunded">REFUNDED TO SOURCE</option>
                  <option value="rejected">REJECTED (DAMAGED / VIOLATION)</option>
                </select>
              </div>

              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  INSPECTION AUDIT LOG / NOTES *
                </label>
                <textarea
                  rows={2}
                  required
                  value={inspectionNotes}
                  onChange={(e) => setInspectionNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  REFUND AMOUNT (INR ₹)
                </label>
                <input
                  type="number"
                  value={refundRupees}
                  onChange={(e) => setRefundRupees(e.target.value)}
                  placeholder="Optional refund value"
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div className="p-3 bg-raw-bg border border-raw-border flex items-center gap-2">
                <input
                  type="checkbox"
                  id="restockCheck"
                  checked={restock}
                  onChange={(e) => setRestock(e.target.checked)}
                  className="w-4 h-4 accent-raw-accent"
                />
                <label htmlFor="restockCheck" className="text-raw-cream cursor-pointer select-none">
                  Automatically restock returned units into available inventory
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-raw-border">
                <button
                  type="button"
                  onClick={() => setSelectedReturn(null)}
                  className="px-4 py-2 bg-raw-bg hover:bg-raw-border border border-raw-border uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewing}
                  className="px-5 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-1.5"
                >
                  {reviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                  COMMIT VERDICT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

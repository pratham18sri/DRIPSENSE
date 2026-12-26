import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  RotateCcw,
  Search,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Loader2,
  X,
  ExternalLink,
  DollarSign,
  ShieldAlert,
} from 'lucide-react';
import { apiRequest, formatINR } from '../../lib/api.js';

export const OwnerPaymentsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'captured' | 'attempts' | 'refunds'>('captured');
  const [payments, setPayments] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPayments, setTotalPayments] = useState(0);

  // Refund Modal State
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundOrderRef, setRefundOrderRef] = useState('');
  const [refundAmountRupees, setRefundAmountRupees] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [processingRefund, setProcessingRefund] = useState(false);

  // Detail Modal State
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await apiRequest(`/owner/payments?page=${page}&limit=15`);
      setPayments(res.payments || []);
      setAttempts(res.recentAttempts || []);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotalPayments(res.pagination?.total || 0);

      const refundsRes = await apiRequest('/owner/refunds');
      setRefunds(refundsRes.refunds || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load payments data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [page]);

  const handleIssueRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundOrderRef || !refundAmountRupees) return;
    const amountPaise = Math.round(Number(refundAmountRupees) * 100);
    if (isNaN(amountPaise) || amountPaise <= 0) {
      setError('Please provide a valid refund amount in Rupees.');
      return;
    }

    setProcessingRefund(true);
    setError('');
    setSuccess('');

    try {
      const res = await apiRequest(`/owner/orders/${refundOrderRef.trim().toUpperCase()}/refund`, {
        method: 'POST',
        body: JSON.stringify({
          amountPaise,
          reason: refundReason,
        }),
      });

      setSuccess(`Refund of ${formatINR(amountPaise)} issued successfully for ${refundOrderRef}`);
      setRefundModalOpen(false);
      setRefundOrderRef('');
      setRefundAmountRupees('');
      fetchPayments();
    } catch (err: any) {
      setError(err.message || 'Failed to process refund');
    } finally {
      setProcessingRefund(false);
    }
  };

  const totalCapturedPaise = payments.reduce((acc, p) => acc + (p.amountPaise || 0), 0);
  const totalRefundedPaise = refunds.reduce((acc, r) => acc + (r.amountPaise || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-raw-accent"></span>
            <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
              TREASURY & SETTLEMENTS
            </span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tighter text-raw-cream">
            PAYMENTS & REFUNDS
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1">
            Review captured customer transactions, authorization attempts, and process ledger refunds.
          </p>
        </div>

        <button
          onClick={() => {
            setError('');
            setRefundModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest transition-colors shadow-lg shadow-raw-accent/20"
        >
          <RotateCcw className="w-4 h-4" />
          <span>ISSUE REFUND</span>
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

      {/* Financial Health Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-raw-surface border border-raw-border">
          <span className="font-mono text-[10px] uppercase tracking-wider text-raw-muted block">
            CAPTURED ON CURRENT PAGE
          </span>
          <div className="font-display font-black text-2xl text-raw-cream mt-1">
            {formatINR(totalCapturedPaise)}
          </div>
          <span className="font-mono text-[10px] text-emerald-400 mt-1 block">
            {payments.length} transactions in view
          </span>
        </div>

        <div className="p-4 bg-raw-surface border border-raw-border">
          <span className="font-mono text-[10px] uppercase tracking-wider text-raw-muted block">
            TOTAL PAYMENTS RECORDED
          </span>
          <div className="font-display font-black text-2xl text-raw-cream mt-1">
            {totalPayments}
          </div>
          <span className="font-mono text-[10px] text-raw-muted mt-1 block">
            Across Razorpay & Sim
          </span>
        </div>

        <div className="p-4 bg-raw-surface border border-raw-border">
          <span className="font-mono text-[10px] uppercase tracking-wider text-raw-muted block">
            TOTAL REFUNDED VOLUME
          </span>
          <div className="font-display font-black text-2xl text-raw-accent mt-1">
            {formatINR(totalRefundedPaise)}
          </div>
          <span className="font-mono text-[10px] text-raw-muted mt-1 block">
            {refunds.length} total refund actions
          </span>
        </div>

        <div className="p-4 bg-raw-surface border border-raw-border">
          <span className="font-mono text-[10px] uppercase tracking-wider text-raw-muted block">
            GATEWAY HEALTH
          </span>
          <div className="font-display font-black text-2xl text-emerald-400 mt-1 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>OPERATIONAL</span>
          </div>
          <span className="font-mono text-[10px] text-raw-muted mt-1 block">
            Razorpay + Dev Simulator active
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-raw-border font-mono text-xs">
        <button
          onClick={() => setActiveTab('captured')}
          className={`px-5 py-3 font-bold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'captured'
              ? 'border-raw-accent text-raw-cream bg-raw-surface/50'
              : 'border-transparent text-raw-muted hover:text-raw-cream'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>CAPTURED PAYMENTS ({totalPayments})</span>
        </button>
        <button
          onClick={() => setActiveTab('attempts')}
          className={`px-5 py-3 font-bold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'attempts'
              ? 'border-raw-accent text-raw-cream bg-raw-surface/50'
              : 'border-transparent text-raw-muted hover:text-raw-cream'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>AUTHORIZATION ATTEMPTS ({attempts.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('refunds')}
          className={`px-5 py-3 font-bold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'refunds'
              ? 'border-raw-accent text-raw-cream bg-raw-surface/50'
              : 'border-transparent text-raw-muted hover:text-raw-cream'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>REFUND REGISTER ({refunds.length})</span>
        </button>
      </div>

      {/* Content by Tab */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
          <span className="text-xs uppercase tracking-widest">LOADING SETTLEMENT RECORDS...</span>
        </div>
      ) : activeTab === 'captured' ? (
        <div className="bg-raw-surface border border-raw-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">PAYMENT ID</th>
                  <th className="py-3 px-4">ORDER REF</th>
                  <th className="py-3 px-4">AMOUNT</th>
                  <th className="py-3 px-4">GATEWAY</th>
                  <th className="py-3 px-4">METHOD</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4">CAPTURED AT</th>
                  <th className="py-3 px-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-raw-border">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-raw-muted">
                      No captured payments found in database.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p._id} className="hover:bg-raw-bg/50 transition-colors">
                      <td className="py-3 px-4 font-mono text-raw-cream font-bold">
                        {p.paymentId || p.razorpayPaymentId || p._id}
                      </td>
                      <td className="py-3 px-4 font-bold text-raw-accent">
                        {p.orderReference}
                      </td>
                      <td className="py-3 px-4 font-bold text-raw-cream">
                        {formatINR(p.amountPaise)}
                      </td>
                      <td className="py-3 px-4 uppercase text-[11px] text-raw-muted">
                        {p.provider || 'razorpay'}
                      </td>
                      <td className="py-3 px-4 capitalize text-raw-muted">
                        {p.method || 'card / upi'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-emerald-950/60 text-emerald-400 border border-emerald-800 text-[10px] font-bold uppercase">
                          {p.status || 'captured'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-raw-muted text-[11px]">
                        {new Date(p.capturedAt || p.createdAt).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                        })}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setRefundOrderRef(p.orderReference);
                            setRefundAmountRupees((p.amountPaise / 100).toString());
                            setRefundModalOpen(true);
                          }}
                          className="px-2.5 py-1 border border-raw-border hover:border-raw-accent text-raw-accent hover:bg-red-950/20 text-[10px] font-bold uppercase tracking-wider transition-colors"
                        >
                          REFUND
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-raw-border flex items-center justify-between font-mono text-xs">
              <span className="text-raw-muted">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 border border-raw-border disabled:opacity-30 hover:border-raw-cream text-raw-cream"
                >
                  PREVIOUS
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 border border-raw-border disabled:opacity-30 hover:border-raw-cream text-raw-cream"
                >
                  NEXT
                </button>
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'attempts' ? (
        <div className="bg-raw-surface border border-raw-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">ORDER REF</th>
                  <th className="py-3 px-4">PAYMENT ID</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4">FAILURE REASON</th>
                  <th className="py-3 px-4">ERROR CODE</th>
                  <th className="py-3 px-4">TIMESTAMP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-raw-border">
                {attempts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-raw-muted">
                      No recent payment attempts recorded.
                    </td>
                  </tr>
                ) : (
                  attempts.map((att) => (
                    <tr key={att._id} className="hover:bg-raw-bg/50 transition-colors">
                      <td className="py-3 px-4 font-bold text-raw-cream">{att.orderReference}</td>
                      <td className="py-3 px-4 text-raw-muted font-mono">{att.paymentId || att._id}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${
                            att.status === 'success' || att.status === 'captured'
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                              : 'bg-red-950/60 text-raw-accent border-red-800'
                          }`}
                        >
                          {att.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-raw-muted">{att.errorDescription || 'None'}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-raw-muted">
                        {att.errorCode || '—'}
                      </td>
                      <td className="py-3 px-4 text-raw-muted text-[11px]">
                        {new Date(att.createdAt).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">REFUND ID</th>
                  <th className="py-3 px-4">ORDER REF</th>
                  <th className="py-3 px-4">AMOUNT</th>
                  <th className="py-3 px-4">REASON</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4">ISSUED AT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-raw-border">
                {refunds.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-raw-muted">
                      No refunds issued yet.
                    </td>
                  </tr>
                ) : (
                  refunds.map((r) => (
                    <tr key={r._id} className="hover:bg-raw-bg/50 transition-colors">
                      <td className="py-3 px-4 font-mono text-raw-cream">{r.refundId || r._id}</td>
                      <td className="py-3 px-4 font-bold text-raw-accent">{r.orderReference}</td>
                      <td className="py-3 px-4 font-bold text-raw-accent">
                        -{formatINR(r.amountPaise)}
                      </td>
                      <td className="py-3 px-4 text-raw-muted">{r.reason || 'Not specified'}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-yellow-950/60 text-yellow-400 border border-yellow-800 text-[10px] font-bold uppercase">
                          {r.status || 'processed'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-raw-muted text-[11px]">
                        {new Date(r.createdAt).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Issue Refund Modal */}
      {refundModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-raw-border flex items-center justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
                  TREASURY ACTION
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tighter text-raw-cream mt-0.5">
                  ISSUE REFUND
                </h2>
              </div>
              <button
                onClick={() => setRefundModalOpen(false)}
                className="text-raw-muted hover:text-raw-cream p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleIssueRefund} className="p-6 space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Order Reference *
                </label>
                <input
                  type="text"
                  value={refundOrderRef}
                  onChange={(e) => setRefundOrderRef(e.target.value.toUpperCase())}
                  placeholder="e.g. DS-20261119-XXXX"
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Refund Amount (₹ INR) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={refundAmountRupees}
                  onChange={(e) => setRefundAmountRupees(e.target.value)}
                  placeholder="e.g. 2490"
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Mandatory Audit Reason *
                </label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Explain why this refund is being granted..."
                  rows={3}
                  className="w-full bg-raw-bg border border-raw-border p-3 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none resize-none"
                  required
                />
              </div>

              <div className="pt-4 border-t border-raw-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRefundModalOpen(false)}
                  className="px-5 py-2.5 border border-raw-border hover:border-raw-cream text-raw-cream font-mono text-xs uppercase tracking-wider transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={processingRefund}
                  className="px-6 py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest transition-colors flex items-center gap-2"
                >
                  {processingRefund && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>DISBURSE REFUND</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

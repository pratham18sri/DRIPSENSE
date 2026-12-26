import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  X,
  MapPin,
  Send,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

export const OwnerCustomerRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRequests, setTotalRequests] = useState(0);

  // Selected Request Detail Modal
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [internalNotes, setInternalNotes] = useState('');
  const [customerResponse, setCustomerResponse] = useState('');
  const [savingAction, setSavingAction] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (statusFilter) q.set('status', statusFilter);
      if (typeFilter) q.set('requestType', typeFilter);
      if (search) q.set('search', search);
      q.set('page', page.toString());
      q.set('limit', '15');

      const res = await apiRequest(`/owner/customer-requests?${q.toString()}`);
      setRequests(res.requests || []);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotalRequests(res.pagination?.total || 0);
    } catch (err: any) {
      setError(err.message || 'Failed to load customer requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter, typeFilter, page]);

  const openDetail = (req: any) => {
    setSelectedRequest(req);
    setInternalNotes(req.internalNotes || '');
    setCustomerResponse(req.customerResponse || '');
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedRequest) return;
    setSavingAction(true);
    setError('');
    setSuccess('');

    try {
      const res = await apiRequest(`/owner/customer-requests/${selectedRequest._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: newStatus,
          internalNotes,
          customerResponse,
        }),
      });

      setSuccess(`Request status updated to ${newStatus.toUpperCase()}`);
      setSelectedRequest(res.request);
      fetchRequests();
    } catch (err: any) {
      setError(err.message || 'Failed to update request');
    } finally {
      setSavingAction(false);
    }
  };

  const handleApplyAddressChange = async () => {
    if (!selectedRequest) return;
    if (
      !confirm(
        `Are you sure you want to overwrite order ${selectedRequest.orderReference} shipping address with the proposed location?`
      )
    )
      return;

    setSavingAction(true);
    setError('');
    setSuccess('');

    try {
      const res = await apiRequest(`/owner/customer-requests/${selectedRequest._id}/apply-address`, {
        method: 'POST',
      });

      setSuccess(res.message || 'Address updated on order successfully!');
      setSelectedRequest(res.request);
      fetchRequests();
    } catch (err: any) {
      setError(err.message || 'Failed to apply address change to order');
    } finally {
      setSavingAction(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-950/60 text-yellow-400 border-yellow-800';
      case 'in_review':
        return 'bg-blue-950/60 text-blue-400 border-blue-800';
      case 'resolved':
        return 'bg-emerald-950/60 text-emerald-400 border-emerald-800';
      case 'rejected':
        return 'bg-red-950/60 text-raw-accent border-red-800';
      default:
        return 'bg-zinc-800 text-zinc-300 border-zinc-700';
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
              AFTER-SALES & SUPPORT
            </span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tighter text-raw-cream">
            CUSTOMER REQUESTS
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1">
            Resolve shopper queries, address alterations before dispatch, cancellations, and exchange petitions.
          </p>
        </div>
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

      {/* Filters Bar */}
      <div className="p-4 bg-raw-surface border border-raw-border flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* Status Pills */}
        <div className="flex gap-1 bg-raw-bg p-1 border border-raw-border overflow-x-auto w-full md:w-auto font-mono text-xs">
          {['', 'open', 'in_progress', 'awaiting_customer', 'resolved', 'closed'].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 font-bold uppercase transition-colors shrink-0 ${
                statusFilter === st ? 'bg-raw-accent text-white' : 'text-raw-muted hover:text-raw-cream'
              }`}
            >
              {st === '' ? 'ALL' : st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {/* Request Type Selector */}
        <div className="flex items-center gap-3 w-full md:w-auto font-mono text-xs">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="bg-raw-bg border border-raw-border px-3 py-2 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
          >
            <option value="">ALL REQUEST TYPES</option>
            <option value="order_query">ORDER ENQUIRY</option>
            <option value="product_availability">RESTOCK / AVAILABILITY</option>
            <option value="address_change">ADDRESS CHANGE</option>
            <option value="cancellation">CANCELLATION</option>
            <option value="size_exchange">SIZE EXCHANGE</option>
            <option value="return_refund">RETURN / REFUND</option>
          </select>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              fetchRequests();
            }}
            className="relative flex-1 md:w-64"
          >
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference..."
              className="w-full bg-raw-bg border border-raw-border pl-8 pr-3 py-2 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
            />
            <Search className="w-3.5 h-3.5 text-raw-muted absolute left-2.5 top-2.5" />
          </form>
        </div>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
          <span className="text-xs uppercase tracking-widest">LOADING SUPPORT REQUESTS...</span>
        </div>
      ) : requests.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-raw-border bg-raw-surface p-8">
          <MessageSquare className="w-10 h-10 text-raw-muted mx-auto mb-3 opacity-40" />
          <h3 className="font-display font-bold text-lg text-raw-cream uppercase">
            NO CUSTOMER REQUESTS FOUND
          </h3>
          <p className="font-mono text-xs text-raw-muted mt-1 max-w-md mx-auto">
            All customer enquiries, address change petitions, and returns have been processed.
          </p>
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">TYPE</th>
                  <th className="py-3 px-4">ORDER REF</th>
                  <th className="py-3 px-4">CUSTOMER QUERY</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4">SUBMITTED</th>
                  <th className="py-3 px-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-raw-border">
                {requests.map((r) => (
                  <tr key={r._id} className="hover:bg-raw-bg/50 transition-colors">
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-raw-bg border border-raw-border text-raw-cream font-bold text-[10px] uppercase">
                        {r.requestType?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-raw-accent">
                      {r.orderReference || 'GENERAL'}
                    </td>
                    <td className="py-3 px-4 text-raw-cream max-w-xs truncate">
                      {r.description || r.reason || 'No description provided'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${getStatusBadge(
                          r.status
                        )}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-raw-muted text-[11px]">
                      {new Date(r.createdAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => openDetail(r)}
                        className="px-3 py-1 bg-raw-bg border border-raw-border hover:border-raw-cream text-raw-cream text-[10px] font-bold uppercase tracking-wider transition-colors"
                      >
                        REVIEW
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-raw-border flex items-center justify-between font-mono text-xs">
              <span className="text-raw-muted">
                Showing {requests.length} of {totalRequests} requests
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
      )}

      {/* Detail / Review Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-raw-surface border border-raw-border w-full max-w-2xl my-8 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-raw-border flex items-center justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
                  {selectedRequest.requestType?.replace('_', ' ').toUpperCase()} REVIEW
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tighter text-raw-cream mt-0.5">
                  ORDER {selectedRequest.orderReference}
                </h2>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="text-raw-muted hover:text-raw-cream p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto font-mono text-xs">
              {/* Status and Timestamp Bar */}
              <div className="flex items-center justify-between p-3 bg-raw-bg border border-raw-border">
                <div className="flex items-center gap-2">
                  <span className="text-raw-muted text-[10px] uppercase">Current Status:</span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${getStatusBadge(
                      selectedRequest.status
                    )}`}
                  >
                    {selectedRequest.status}
                  </span>
                </div>
                <div className="text-raw-muted text-[11px]">
                  Submitted: {new Date(selectedRequest.createdAt).toLocaleString()}
                </div>
              </div>

              {/* Customer Inquiry/Reason */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-raw-muted block font-bold">
                  CUSTOMER STATEMENT / REASON
                </label>
                <div className="p-4 bg-raw-bg border border-raw-border text-raw-cream leading-relaxed whitespace-pre-wrap">
                  {selectedRequest.description || selectedRequest.reason}
                </div>
              </div>

              {/* Proposed Address Change Card */}
              {selectedRequest.requestType === 'address_change' && selectedRequest.proposedAddress && (
                <div className="p-4 bg-raw-bg border border-raw-accent/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-raw-accent uppercase text-[11px] flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      PROPOSED DESTINATION ADDRESS
                    </span>
                    {selectedRequest.status !== 'resolved' && (
                      <button
                        onClick={handleApplyAddressChange}
                        disabled={savingAction}
                        className="px-3 py-1.5 bg-raw-accent hover:bg-raw-accentHover text-white font-bold text-[10px] uppercase tracking-wider transition-colors flex items-center gap-1 shadow-md shadow-raw-accent/20"
                      >
                        {savingAction && <Loader2 className="w-3 h-3 animate-spin" />}
                        <span>APPLY ADDRESS CHANGE TO ORDER</span>
                      </button>
                    )}
                  </div>

                  <div className="p-3 bg-raw-surface border border-raw-border text-raw-cream space-y-1">
                    <p className="font-bold">{selectedRequest.proposedAddress.fullName || selectedRequest.proposedAddress.name}</p>
                    <p className="text-raw-muted">
                      {selectedRequest.proposedAddress.addressLine1 || selectedRequest.proposedAddress.line1}
                      {(selectedRequest.proposedAddress.addressLine2 || selectedRequest.proposedAddress.line2)
                        ? `, ${selectedRequest.proposedAddress.addressLine2 || selectedRequest.proposedAddress.line2}`
                        : ''}
                    </p>
                    <p className="text-raw-muted">
                      {selectedRequest.proposedAddress.city}, {selectedRequest.proposedAddress.state} -{' '}
                      {selectedRequest.proposedAddress.postalCode}
                    </p>
                    {selectedRequest.proposedAddress.landmark && (
                      <p className="text-raw-muted text-[11px] italic">
                        Near: {selectedRequest.proposedAddress.landmark}
                      </p>
                    )}
                    <p className="text-raw-muted text-[11px]">
                      Phone: {selectedRequest.proposedAddress.phone}
                    </p>
                  </div>
                </div>
              )}

              {/* Internal Notes */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-raw-muted block font-bold">
                  INTERNAL ATELIER NOTES (PRIVATE)
                </label>
                <textarea
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Record investigation notes or actions taken..."
                  rows={2}
                  className="w-full bg-raw-bg border border-raw-border p-3 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none resize-none"
                />
              </div>

              {/* Customer Response */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-raw-muted block font-bold">
                  CUSTOMER RESPONSE MESSAGE (VISIBLE TO CUSTOMER)
                </label>
                <textarea
                  value={customerResponse}
                  onChange={(e) => setCustomerResponse(e.target.value)}
                  placeholder="Draft resolution message sent to customer..."
                  rows={3}
                  className="w-full bg-raw-bg border border-raw-border p-3 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none resize-none"
                />
              </div>

              {/* Status Action Buttons */}
              <div className="pt-4 border-t border-raw-border flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 border border-raw-border hover:border-raw-cream text-raw-cream font-mono text-xs uppercase"
                >
                  CLOSE
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() => handleUpdateStatus('in_progress')}
                    className="px-3 py-2 bg-blue-950/40 border border-blue-700 text-blue-300 hover:bg-blue-900/60 font-bold uppercase text-[10px]"
                  >
                    IN PROGRESS
                  </button>
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() => handleUpdateStatus('awaiting_customer')}
                    className="px-3 py-2 bg-yellow-950/40 border border-yellow-700 text-yellow-300 hover:bg-yellow-900/60 font-bold uppercase text-[10px]"
                  >
                    WAIT FOR CUSTOMER
                  </button>
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() => handleUpdateStatus('resolved')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase text-xs shadow-md"
                  >
                    RESOLVE & CLOSE
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Search,
  Download,
  Eye,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Ban,
  Unlock,
  KeyRound,
} from 'lucide-react';
import { apiRequest, formatINR } from '../../lib/api.js';

export const OwnerCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters
  const [typeFilter, setTypeFilter] = useState<'all' | 'registered' | 'guest'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [hideDemo, setHideDemo] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Dossier Modal
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [dossierLoading, setDossierLoading] = useState(false);
  const [dossier, setDossier] = useState<any | null>(null);
  const [notesInput, setNotesInput] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Block Modal
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [securityActionLoading, setSecurityActionLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (typeFilter !== 'all') q.set('type', typeFilter);
      if (searchTerm) q.set('search', searchTerm);
      q.set('page', page.toString());
      q.set('limit', '15');

      const res = await apiRequest(`/owner/customers?${q.toString()}`);
      setCustomers(res.customers || []);
      setTotalPages(res.totalPages || res.pagination?.totalPages || 1);
      setTotalCount(res.total ?? res.pagination?.total ?? 0);
    } catch (err: any) {
      setError(err.message || 'Failed to load customer directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [typeFilter, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  const handleExportCsv = () => {
    window.open('/api/owner/customers/export/csv', '_blank');
  };

  const openDossier = async (id: string) => {
    setSelectedCustomerId(id);
    setDossierLoading(true);
    setDossier(null);
    setBlockModalOpen(false);
    setBlockReason('');
    try {
      const res = await apiRequest(`/owner/customers/${id}`);
      setDossier(res);
      setNotesInput(res.profile?.internalNotes || '');
    } catch (err: any) {
      setError(err.message || 'Failed to load customer dossier');
    } finally {
      setDossierLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedCustomerId || selectedCustomerId.startsWith('guest_')) return;
    setSavingNotes(true);
    try {
      await apiRequest(`/owner/customers/${selectedCustomerId}/notes`, {
        method: 'PATCH',
        body: JSON.stringify({ notes: notesInput }),
      });
      setSuccess('Customer notes updated.');
      if (dossier?.profile) {
        setDossier({
          ...dossier,
          profile: { ...dossier.profile, internalNotes: notesInput },
        });
      }
      fetchCustomers();
    } catch (err: any) {
      setError(err.message || 'Failed to update notes');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleBlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !blockReason.trim()) return;
    setSecurityActionLoading(true);
    setError('');
    try {
      await apiRequest(`/owner/customers/${selectedCustomerId}/block`, {
        method: 'POST',
        body: JSON.stringify({ reason: blockReason.trim() }),
      });
      setSuccess('Customer blocked and active sessions revoked.');
      setBlockModalOpen(false);
      setBlockReason('');
      await openDossier(selectedCustomerId);
      fetchCustomers();
    } catch (err: any) {
      setError(err.message || 'Failed to block customer');
    } finally {
      setSecurityActionLoading(false);
    }
  };

  const handleUnblock = async () => {
    if (!selectedCustomerId) return;
    setSecurityActionLoading(true);
    setError('');
    try {
      await apiRequest(`/owner/customers/${selectedCustomerId}/unblock`, {
        method: 'POST',
      });
      setSuccess('Customer account unblocked.');
      await openDossier(selectedCustomerId);
      fetchCustomers();
    } catch (err: any) {
      setError(err.message || 'Failed to unblock customer');
    } finally {
      setSecurityActionLoading(false);
    }
  };

  const handleTriggerPasswordReset = async () => {
    if (!selectedCustomerId || !dossier?.profile?.email) return;
    setSecurityActionLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/owner/customers/${selectedCustomerId}/reset-password`, {
        method: 'POST',
      });
      setSuccess(res.message || `Password reset flow triggered for ${dossier.profile.email}.`);
    } catch (err: any) {
      setError(err.message || 'Failed to initiate password reset');
    } finally {
      setSecurityActionLoading(false);
    }
  };

  const visibleCustomers = hideDemo ? customers.filter((c) => !c.isDemoData) : customers;
  const profile = dossier?.profile;
  const stats = dossier?.stats;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-raw-accent"></span>
            <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
              CLIENTELE REGISTER
            </span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tighter text-raw-cream">
            CUSTOMER DIRECTORY
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1">
            Unified registry of registered accounts and guest buyers, order history, and account controls.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-4 py-2.5 bg-raw-surface hover:bg-raw-bg border border-raw-border hover:border-raw-cream text-raw-cream font-mono text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <Download className="w-4 h-4 text-raw-accent" />
            <span>EXPORT CSV</span>
          </button>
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

      {/* Controls & Filter Bar */}
      <div className="p-4 bg-raw-surface border border-raw-border flex flex-col lg:flex-row gap-4 justify-between items-center">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex gap-1 bg-raw-bg p-1 border border-raw-border font-mono text-xs">
            <button
              onClick={() => {
                setTypeFilter('all');
                setPage(1);
              }}
              className={`px-3 py-1.5 font-bold uppercase transition-colors ${
                typeFilter === 'all' ? 'bg-raw-accent text-white' : 'text-raw-muted hover:text-raw-cream'
              }`}
            >
              ALL CLIENTS
            </button>
            <button
              onClick={() => {
                setTypeFilter('registered');
                setPage(1);
              }}
              className={`px-3 py-1.5 font-bold uppercase transition-colors ${
                typeFilter === 'registered' ? 'bg-raw-accent text-white' : 'text-raw-muted hover:text-raw-cream'
              }`}
            >
              REGISTERED
            </button>
            <button
              onClick={() => {
                setTypeFilter('guest');
                setPage(1);
              }}
              className={`px-3 py-1.5 font-bold uppercase transition-colors ${
                typeFilter === 'guest' ? 'bg-raw-accent text-white' : 'text-raw-muted hover:text-raw-cream'
              }`}
            >
              GUESTS
            </button>
          </div>

          <label className="flex items-center gap-2 font-mono text-[11px] text-raw-cream cursor-pointer select-none px-2.5 py-2 bg-raw-bg border border-raw-border">
            <input
              type="checkbox"
              checked={hideDemo}
              onChange={(e) => setHideDemo(e.target.checked)}
              className="accent-raw-accent"
            />
            <span>HIDE DEMO USERS</span>
          </label>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full lg:w-80">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, email, phone..."
              className="w-full bg-raw-bg border border-raw-border pl-8 pr-3 py-2 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
            />
            <Search className="w-3.5 h-3.5 text-raw-muted absolute left-2.5 top-3" />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-mono text-xs font-bold uppercase"
          >
            FIND
          </button>
        </form>
      </div>

      {/* Directory Table */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
          <span className="text-xs uppercase tracking-widest">LOADING CLIENT DIRECTORY...</span>
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">CLIENT NAME</th>
                  <th className="py-3 px-4">LOGIN / CONTACT</th>
                  <th className="py-3 px-4">PHONE</th>
                  <th className="py-3 px-4">ACCOUNT STATUS</th>
                  <th className="py-3 px-4">ORDERS</th>
                  <th className="py-3 px-4">CAPTURED SPEND</th>
                  <th className="py-3 px-4">JOINED</th>
                  <th className="py-3 px-4 text-right">DOSSIER</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-raw-border">
                {visibleCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-raw-muted">
                      No clientele found matching current criteria.
                    </td>
                  </tr>
                ) : (
                  visibleCustomers.map((c) => (
                    <tr key={c._id} className="hover:bg-raw-bg/50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-bold text-raw-cream block">{c.name || 'Guest Customer'}</span>
                        {c.isDemoData && (
                          <span className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700 text-zinc-300 text-[9px] uppercase">
                            DEMO / TEST DATA
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-raw-muted">{c.email}</td>
                      <td className="py-3 px-4 text-raw-cream font-mono">{c.phone || '—'}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${
                              c.isRegistered
                                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                                : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                            }`}
                          >
                            {c.isRegistered ? 'REGISTERED' : 'GUEST'}
                          </span>
                          {c.isBlocked && (
                            <span className="px-2 py-0.5 text-[10px] font-bold uppercase border bg-red-950/70 text-red-400 border-red-800">
                              BLOCKED
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-bold text-raw-cream">{c.orderCount || 0}</td>
                      <td className="py-3 px-4 font-bold text-raw-cream">
                        {formatINR(c.totalSpendPaise || 0)}
                      </td>
                      <td className="py-3 px-4 text-raw-muted text-[11px]">
                        {new Date(c.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => openDossier(c._id)}
                          className="px-2.5 py-1 border border-raw-border hover:border-raw-cream text-raw-cream hover:bg-raw-bg text-[10px] font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3 h-3 text-raw-accent" />
                          <span>DOSSIER</span>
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
                Showing {visibleCustomers.length} of {totalCount} records (Page {page} of {totalPages})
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

      {/* Customer Dossier Modal */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-raw-surface border border-raw-border w-full max-w-4xl my-8 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-raw-border flex items-center justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
                  CLIENT INTEL & HISTORY
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tighter text-raw-cream mt-0.5">
                  {profile?.name || 'CUSTOMER DOSSIER'}
                </h2>
              </div>
              <button
                onClick={() => setSelectedCustomerId(null)}
                className="text-raw-muted hover:text-raw-cream p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {dossierLoading ? (
              <div className="py-20 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
                <span className="text-xs uppercase tracking-widest">GATHERING PROFILE DOSSIER...</span>
              </div>
            ) : profile ? (
              <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto font-mono text-xs">
                {/* Profile Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-raw-bg border border-raw-border space-y-2">
                    <span className="text-[10px] uppercase text-raw-muted block font-bold">
                      LOGIN IDENTIFIER & CONTACT
                    </span>
                    <div className="flex items-center gap-2 text-raw-cream break-all">
                      <Mail className="w-3.5 h-3.5 text-raw-accent shrink-0" />
                      <span>{profile.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-raw-cream">
                      <Phone className="w-3.5 h-3.5 text-raw-accent shrink-0" />
                      <span>{profile.phone || 'No phone registered'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-raw-muted">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Joined: {new Date(profile.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="p-4 bg-raw-bg border border-raw-border space-y-2">
                    <span className="text-[10px] uppercase text-raw-muted block font-bold">
                      COMMERCE SUMMARY
                    </span>
                    <p className="text-raw-cream">
                      Total Orders: <strong className="text-sm">{stats?.orderCount || 0}</strong> ({stats?.capturedOrderCount || 0} paid)
                    </p>
                    <p className="text-raw-cream">
                      Captured Spend: <strong className="text-sm text-raw-accent">{formatINR(stats?.totalSpendPaise || 0)}</strong>
                    </p>
                    <p className="text-raw-muted text-[11px]">
                      Returns: {dossier.returns?.length || 0} // Support Requests: {dossier.requests?.length || 0}
                    </p>
                  </div>

                  <div className="p-4 bg-raw-bg border border-raw-border space-y-2.5">
                    <span className="text-[10px] uppercase text-raw-muted block font-bold">
                      ACCOUNT STATUS & ACCESS CONTROLS
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${
                          profile.isBlocked
                            ? 'bg-red-950/70 text-red-400 border-red-800'
                            : 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                        }`}
                      >
                        {profile.isBlocked ? 'BLOCKED ACCOUNT' : 'ACTIVE ACCOUNT'}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase border border-raw-border text-raw-muted">
                        {profile.isRegistered ? 'REGISTERED' : 'GUEST'}
                      </span>
                    </div>
                    {profile.isBlocked && profile.blockedReason && (
                      <p className="text-[11px] text-red-300 bg-red-950/30 p-2 border border-red-900/60">
                        Reason: {profile.blockedReason}
                      </p>
                    )}

                    {profile.isRegistered && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {profile.isBlocked ? (
                          <button
                            type="button"
                            disabled={securityActionLoading}
                            onClick={handleUnblock}
                            className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-bold uppercase flex items-center gap-1"
                          >
                            <Unlock className="w-3 h-3" /> Unblock Account
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={securityActionLoading}
                            onClick={() => setBlockModalOpen(!blockModalOpen)}
                            className="px-2.5 py-1.5 bg-red-950/60 border border-raw-accent text-raw-accent hover:bg-raw-accent hover:text-white text-[10px] font-bold uppercase flex items-center gap-1"
                          >
                            <Ban className="w-3 h-3" /> Block Account
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={securityActionLoading}
                          onClick={handleTriggerPasswordReset}
                          className="px-2.5 py-1.5 bg-raw-surface border border-raw-border hover:border-raw-cream text-raw-cream text-[10px] font-bold uppercase flex items-center gap-1"
                        >
                          <KeyRound className="w-3 h-3 text-raw-accent" /> Send Password Reset
                        </button>
                      </div>
                    )}
                    <p className="text-[10px] text-raw-muted">
                      Passwords and tokens are encrypted and never displayed.
                    </p>
                  </div>
                </div>

                {/* Inline Block Reason Form */}
                {blockModalOpen && profile.isRegistered && !profile.isBlocked && (
                  <form onSubmit={handleBlockSubmit} className="p-4 bg-red-950/20 border border-raw-accent space-y-3">
                    <label className="block text-[11px] uppercase font-bold text-raw-accent">
                      MANDATORY REASON FOR BLOCKING THIS CUSTOMER ACCOUNT (REVOKES ACTIVE SESSIONS)
                    </label>
                    <input
                      type="text"
                      required
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      placeholder="e.g. Repeated fake COD returns / abusive support conduct"
                      className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:outline-none focus:border-raw-accent"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setBlockModalOpen(false)}
                        className="px-3 py-1.5 border border-raw-border text-raw-cream text-[10px] uppercase"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={securityActionLoading}
                        className="px-4 py-1.5 bg-raw-accent hover:bg-raw-accentHover text-white font-bold text-[10px] uppercase"
                      >
                        {securityActionLoading ? 'BLOCKING...' : 'CONFIRM BLOCK & REVOKE SESSIONS'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Internal Notes Editor */}
                {profile.isRegistered && (
                  <div className="p-4 bg-raw-bg border border-raw-border space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold flex items-center gap-2">
                        <Edit3 className="w-3.5 h-3.5 text-raw-accent" />
                        <span>INTERNAL OWNER NOTES</span>
                      </label>
                      <button
                        onClick={handleSaveNotes}
                        disabled={savingNotes}
                        className="px-3 py-1 bg-raw-accent hover:bg-raw-accentHover text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                      >
                        {savingNotes && <Loader2 className="w-3 h-3 animate-spin" />}
                        <span>SAVE NOTES</span>
                      </button>
                    </div>
                    <textarea
                      value={notesInput}
                      onChange={(e) => setNotesInput(e.target.value)}
                      placeholder="Enter internal notes, sizing notes, or support follow-ups..."
                      rows={3}
                      className="w-full bg-raw-surface border border-raw-border p-3 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none resize-none"
                    />
                  </div>
                )}

                {/* Order History */}
                <div className="space-y-3">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold flex items-center gap-2">
                    <ShoppingBag className="w-3.5 h-3.5 text-raw-accent" />
                    <span>ORDER HISTORY ({dossier.orders?.length || 0})</span>
                  </h3>
                  <div className="border border-raw-border overflow-hidden">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3">ORDER REF</th>
                          <th className="py-2.5 px-3">ITEMS</th>
                          <th className="py-2.5 px-3">TOTAL</th>
                          <th className="py-2.5 px-3">PAYMENT / FULFILMENT</th>
                          <th className="py-2.5 px-3">DATE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-raw-border">
                        {!dossier.orders || dossier.orders.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-6 text-center text-raw-muted">
                              No orders placed yet.
                            </td>
                          </tr>
                        ) : (
                          dossier.orders.map((o: any) => (
                            <tr key={o._id} className="hover:bg-raw-bg/40">
                              <td className="py-2.5 px-3 font-bold text-raw-accent">
                                {o.orderReference}
                              </td>
                              <td className="py-2.5 px-3 text-raw-cream">
                                {o.items?.length || 0} item(s)
                              </td>
                              <td className="py-2.5 px-3 font-bold text-raw-cream">
                                {formatINR(o.totalPaise)}
                              </td>
                              <td className="py-2.5 px-3">
                                <span className="px-2 py-0.5 bg-zinc-800 text-zinc-200 text-[10px] font-bold uppercase mr-1">
                                  {o.paymentStatus}
                                </span>
                                <span className="px-2 py-0.5 border border-raw-border text-raw-muted text-[10px] font-bold uppercase">
                                  {o.fulfilmentStatus || o.orderStatus}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-raw-muted text-[11px]">
                                {new Date(o.createdAt).toLocaleDateString('en-IN')}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Saved Addresses */}
                {dossier.addresses && dossier.addresses.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-raw-accent" />
                      <span>SAVED DELIVERY ADDRESSES</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
                      {dossier.addresses.map((addr: any, idx: number) => (
                        <div key={idx} className="p-3 bg-raw-bg border border-raw-border space-y-1">
                          <span className="px-1.5 py-0.5 bg-zinc-800 text-raw-cream text-[9px] uppercase font-bold">
                            {addr.label || 'ADDRESS'}
                          </span>
                          <p className="font-bold text-raw-cream mt-1">{addr.fullName || addr.name}</p>
                          <p className="text-raw-muted text-[11px]">
                            {addr.addressLine1 || addr.line1}
                            {(addr.addressLine2 || addr.line2) ? `, ${addr.addressLine2 || addr.line2}` : ''},{' '}
                            {addr.city}, {addr.state} - {addr.postalCode}
                          </p>
                          {addr.landmark && (
                            <p className="text-raw-muted text-[10px] italic">Near: {addr.landmark}</p>
                          )}
                          <p className="text-raw-muted text-[10px]">Phone: {addr.phone}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

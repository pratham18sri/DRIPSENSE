import React, { useEffect, useState } from 'react';
import { ShieldAlert, RefreshCw, Loader2 } from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

export const OwnerAuditPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/owner/audit-logs');
      setLogs(res.logs || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch audit trail');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-raw-accent font-bold block mb-1">
            IMMUTABLE SECURITY TRAIL
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
            SYSTEM AUDIT LOGS
          </h1>
        </div>

        <button
          onClick={fetchLogs}
          className="px-4 py-2 bg-raw-surface hover:bg-raw-border border border-raw-border text-raw-cream flex items-center gap-2 uppercase tracking-wider self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" /> REFRESH TRAIL
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-raw-muted gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-raw-accent" />
          <p className="uppercase tracking-wider">Retrieving audit register...</p>
        </div>
      ) : logs.length === 0 ? (
        <div className="py-16 text-center bg-raw-surface border border-raw-border text-raw-muted uppercase">
          No audit records found in database.
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-raw-border bg-raw-bg text-[10px] text-raw-muted uppercase tracking-wider">
                <th className="p-4">TIMESTAMP</th>
                <th className="p-4">ACTION</th>
                <th className="p-4">ENTITY</th>
                <th className="p-4">ACTOR ROLE</th>
                <th className="p-4">IP / CONTEXT</th>
                <th className="p-4">DETAILS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-raw-border">
              {logs.map((l) => (
                <tr key={l._id} className="hover:bg-raw-bg/50 transition-colors">
                  <td className="p-4 text-[10px] text-raw-muted whitespace-nowrap">
                    {new Date(l.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                  </td>
                  <td className="p-4 font-bold text-raw-cream uppercase">{l.action}</td>
                  <td className="p-4 text-raw-muted uppercase text-[10px]">
                    {l.entityType}: {l.entityId ? String(l.entityId).slice(-6) : '—'}
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-[9px] uppercase px-1.5 py-0.5 border ${
                        l.actorRole === 'OWNER'
                          ? 'border-raw-accent text-raw-accent'
                          : 'border-raw-border text-raw-muted'
                      }`}
                    >
                      {l.actorRole || 'SYSTEM'}
                    </span>
                  </td>
                  <td className="p-4 text-raw-muted text-[10px]">{l.ipAddress || '127.0.0.1'}</td>
                  <td className="p-4 text-raw-muted text-[10px] max-w-xs truncate font-mono">
                    {l.details ? JSON.stringify(l.details) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

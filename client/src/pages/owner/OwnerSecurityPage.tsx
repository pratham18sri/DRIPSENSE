import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Key,
  Smartphone,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Copy,
  Eye,
  EyeOff,
  ShieldAlert,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.js';

export const OwnerSecurityPage: React.FC = () => {
  const { user } = useAuth();

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // MFA State
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [mfaStep, setMfaStep] = useState<'idle' | 'scanning' | 'activated'>('idle');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [mfaLoading, setMfaLoading] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);

  // Global Alerts
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Security Logs
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const fetchSecurityAudit = async () => {
    try {
      const res = await apiRequest('/owner/audit-logs');
      setAuditLogs((res.logs || []).slice(0, 10));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchSecurityAudit();
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setChangingPassword(true);
    setError('');
    setSuccess('');

    try {
      await apiRequest('/owner/security/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      setSuccess('Your owner credentials have been updated securely.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      fetchSecurityAudit();
    } catch (err: any) {
      setError(err.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleStartMfaSetup = async () => {
    setMfaLoading(true);
    setError('');
    try {
      const res = await apiRequest('/owner/security/mfa/generate', { method: 'POST' });
      setQrCodeUrl(res.qrCode);
      setSecretKey(res.secret);
      setMfaStep('scanning');
    } catch (err: any) {
      setError(err.message || 'Failed to initiate MFA enrollment');
    } finally {
      setMfaLoading(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode || totpCode.length < 6) {
      setError('Please enter the 6-digit code from your authenticator app.');
      return;
    }

    setMfaLoading(true);
    setError('');
    try {
      const res = await apiRequest('/owner/security/mfa/enable', {
        method: 'POST',
        body: JSON.stringify({ code: totpCode.trim() }),
      });

      setMfaEnabled(true);
      setRecoveryCodes(res.recoveryCodes || []);
      setMfaStep('activated');
      setSuccess('Two-factor authentication successfully activated.');
      fetchSecurityAudit();
    } catch (err: any) {
      setError(err.message || 'Invalid authentication code. Please check your authenticator.');
    } finally {
      setMfaLoading(false);
    }
  };

  const handleDisableMfa = async () => {
    if (!confirm('Are you sure you want to disable Two-Factor Authentication? Your account will rely only on password.')) {
      return;
    }

    setMfaLoading(true);
    setError('');
    try {
      await apiRequest('/owner/security/mfa/disable', { method: 'POST' });
      setMfaEnabled(false);
      setMfaStep('idle');
      setSuccess('Two-factor authentication disabled.');
      fetchSecurityAudit();
    } catch (err: any) {
      setError(err.message || 'Failed to disable MFA');
    } finally {
      setMfaLoading(false);
    }
  };

  const copyRecoveryCodes = () => {
    navigator.clipboard.writeText(recoveryCodes.join('\n'));
    setCopiedCodes(true);
    setTimeout(() => setCopiedCodes(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-raw-accent"></span>
            <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
              PRIVILEGED ACCESS & ENCRYPTION
            </span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tighter text-raw-cream">
            SECURITY & AUTHENTICATION
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1">
            Manage owner passwords, configure TOTP two-factor authentication, and monitor security events.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module 1: Change Password Form */}
        <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-raw-border pb-3">
            <Key className="w-4 h-4 text-raw-accent" />
            <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
              UPDATE OWNER PASSWORD
            </h2>
          </div>
          <p className="font-mono text-xs text-raw-muted">
            Passwords must be at least 8 characters. Hashed using Bcrypt with cost factor 12.
          </p>

          <form onSubmit={handleChangePassword} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-raw-muted uppercase text-[10px] mb-1">
                Current Password *
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-2.5 text-raw-muted hover:text-raw-cream"
                >
                  {showCurrent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-raw-muted uppercase text-[10px] mb-1">
                New Password *
              </label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-2.5 text-raw-muted hover:text-raw-cream"
                >
                  {showNew ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-raw-muted uppercase text-[10px] mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream focus:border-raw-accent outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="w-full py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
            >
              {changingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>UPDATE PASSWORD</span>
            </button>
          </form>
        </div>

        {/* Module 2: Two-Factor Authentication (TOTP) */}
        <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-raw-border pb-3">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-raw-accent" />
              <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
                TWO-FACTOR AUTHENTICATION (TOTP)
              </h2>
            </div>
            <span
              className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${
                mfaEnabled
                  ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                  : 'bg-zinc-800 text-zinc-300 border-zinc-700'
              }`}
            >
              {mfaEnabled ? 'ENABLED' : 'OPTIONAL'}
            </span>
          </div>

          <p className="font-mono text-xs text-raw-muted">
            Protect your owner account using standard authenticator apps (Google Authenticator, Microsoft Authenticator, 1Password, Authy).
          </p>

          {mfaStep === 'idle' && !mfaEnabled && (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 bg-raw-bg border border-raw-border mx-auto flex items-center justify-center">
                <Lock className="w-6 h-6 text-raw-accent" />
              </div>
              <p className="font-mono text-xs text-raw-cream">
                Two-factor authentication is currently not enabled for {user?.email}.
              </p>
              <button
                onClick={handleStartMfaSetup}
                disabled={mfaLoading}
                className="px-5 py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-2"
              >
                {mfaLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>BEGIN TOTP SETUP</span>
              </button>
            </div>
          )}

          {mfaStep === 'scanning' && (
            <form onSubmit={handleVerifyMfa} className="space-y-4 font-mono text-xs">
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-raw-bg p-4 border border-raw-border">
                {qrCodeUrl ? (
                  <img
                    src={qrCodeUrl}
                    alt="MFA QR Code"
                    className="w-32 h-32 bg-white p-1 border border-raw-border shrink-0"
                  />
                ) : (
                  <div className="w-32 h-32 bg-raw-surface flex items-center justify-center shrink-0">
                    <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
                  </div>
                )}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase text-raw-accent font-bold block">
                    STEP 1: SCAN QR CODE
                  </span>
                  <p className="text-raw-muted text-[11px] leading-relaxed">
                    Open your authenticator app and scan this barcode, or manually paste this secret:
                  </p>
                  <p className="font-bold text-raw-cream bg-black/50 px-2 py-1 text-[11px] select-all break-all">
                    {secretKey}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-raw-muted uppercase text-[10px] mb-1">
                  STEP 2: ENTER 6-DIGIT VERIFICATION CODE *
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="e.g. 849201"
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-center text-lg tracking-widest font-mono text-raw-cream focus:border-raw-accent outline-none font-bold"
                  required
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMfaStep('idle')}
                  className="w-1/3 py-2.5 border border-raw-border text-raw-cream uppercase text-xs"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={mfaLoading}
                  className="w-2/3 py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                >
                  {mfaLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>VERIFY & ACTIVATE</span>
                </button>
              </div>
            </form>
          )}

          {(mfaStep === 'activated' || mfaEnabled) && (
            <div className="space-y-4 font-mono text-xs">
              <div className="p-4 bg-emerald-950/30 border border-emerald-800 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-bold text-emerald-400 uppercase text-[11px] block">
                    TWO-FACTOR AUTHENTICATION IS ACTIVE
                  </span>
                  <p className="text-raw-muted text-[11px] mt-0.5">
                    Your session requires a TOTP code upon subsequent logins.
                  </p>
                </div>
              </div>

              {recoveryCodes.length > 0 && (
                <div className="p-4 bg-raw-bg border border-raw-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-raw-cream uppercase text-[11px]">
                      EMERGENCY RECOVERY CODES
                    </span>
                    <button
                      onClick={copyRecoveryCodes}
                      className="text-raw-accent hover:text-white text-[10px] font-bold uppercase flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedCodes ? 'COPIED!' : 'COPY CODES'}</span>
                    </button>
                  </div>
                  <p className="text-raw-muted text-[10px]">
                    Store these single-use codes safely. If you lose access to your authenticator, each code can be used once.
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] bg-black/40 p-2.5 border border-raw-border">
                    {recoveryCodes.map((code, idx) => (
                      <span key={idx} className="text-raw-cream font-bold">
                        {code}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleDisableMfa}
                disabled={mfaLoading}
                className="w-full py-2.5 border border-red-900/60 hover:border-raw-accent text-raw-accent hover:bg-red-950/20 font-mono text-xs uppercase font-bold transition-colors"
              >
                DISABLE TWO-FACTOR AUTHENTICATION
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Module 3: Security Audit Trail */}
      <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-raw-border pb-3">
          <ShieldAlert className="w-4 h-4 text-raw-accent" />
          <h2 className="font-mono text-xs uppercase tracking-wider text-raw-cream font-bold">
            SECURITY AUDIT STREAM
          </h2>
        </div>

        <div className="border border-raw-border overflow-hidden">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">EVENT ACTION</th>
                <th className="py-2.5 px-3">OPERATOR</th>
                <th className="py-2.5 px-3">RESOURCE TYPE</th>
                <th className="py-2.5 px-3">TIMESTAMP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-raw-border">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-raw-muted">
                    No recent security logs recorded.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-raw-bg/40">
                    <td className="py-2.5 px-3 font-bold text-raw-cream">{log.action}</td>
                    <td className="py-2.5 px-3 text-raw-muted">{log.actorEmail}</td>
                    <td className="py-2.5 px-3 text-raw-muted font-mono">{log.resourceType || 'System'}</td>
                    <td className="py-2.5 px-3 text-raw-muted text-[11px]">
                      {new Date(log.createdAt).toLocaleString('en-IN', {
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
    </div>
  );
};

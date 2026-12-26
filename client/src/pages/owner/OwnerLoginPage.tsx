import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, KeyRound, Loader2, Lock, ArrowRight } from 'lucide-react';
import { apiRequest } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.js';

export const OwnerLoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [requiresMfa, setRequiresMfa] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest<{ requiresMfa: boolean; user?: any }>('/owner/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (data.requiresMfa) {
        setRequiresMfa(true);
      } else {
        await refreshUser();
        navigate('/owner/overview');
      }
    } catch (err: any) {
      setError(err.message || 'Owner authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiRequest('/owner/auth/mfa/verify', {
        method: 'POST',
        body: JSON.stringify({ code: mfaCode }),
      });
      await refreshUser();
      navigate('/owner/overview');
    } catch (err: any) {
      setError(err.message || 'Invalid two-factor authentication code or recovery code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4 text-raw-cream selection:bg-raw-accent selection:text-white">
      <div className="w-full max-w-md bg-raw-surface border border-raw-border p-8 space-y-6 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-raw-border pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo/drip-sense-logo.png"
              alt="Drip sense"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-semibold block">
                RESTRICTED CONSOLE // 01
              </span>
              <h1 className="font-condensed font-semibold text-2xl tracking-tight uppercase text-raw-cream">
                DRIP SENSE DIRECTOR
              </h1>
            </div>
          </div>
          <div className="p-2.5 bg-raw-bg border border-raw-border text-raw-accent">
            <Lock className="w-5 h-5" />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-raw-accent/15 border border-raw-accent font-mono text-xs text-raw-accent flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!requiresMfa ? (
          <form onSubmit={handlePasswordLogin} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                OWNER IDENTITY (EMAIL) *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="director@dripsense.com"
                className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
              />
            </div>

            <div>
              <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                MASTER CREDENTIAL (PASSWORD) *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-extrabold text-sm tracking-widest uppercase transition-colors flex items-center justify-center gap-2 pt-3"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'AUTHENTICATE CREDENTIALS'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaVerify} className="space-y-4 font-mono text-xs">
            <div className="p-3 bg-raw-bg border border-raw-border space-y-1">
              <span className="text-raw-cream font-bold block flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-raw-accent" /> TWO-FACTOR TOTP REQUIRED
              </span>
              <p className="text-[11px] text-raw-muted">
                Enter the 6-digit code from your authenticator app (Google Authenticator / 1Password) or an emergency recovery code.
              </p>
            </div>

            <div>
              <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                VERIFICATION CODE *
              </label>
              <input
                type="text"
                required
                autoFocus
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.trim())}
                placeholder="123456 or ABCD-EFGH"
                className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream font-mono text-base tracking-widest focus:outline-none focus:border-raw-accent text-center"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-extrabold text-sm tracking-widest uppercase transition-colors flex items-center justify-center gap-2 pt-3"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'VERIFY & ENTER ATELIER'}
            </button>

            <button
              type="button"
              onClick={() => setRequiresMfa(false)}
              className="w-full py-2 text-center text-raw-muted hover:text-raw-cream text-xs uppercase underline"
            >
              Back to Password
            </button>
          </form>
        )}

        <div className="text-center pt-4 border-t border-raw-border font-mono text-[11px] text-raw-muted flex items-center justify-between">
          <span>SECURED ATELIER PORTAL</span>
          <a href="/" className="text-raw-cream hover:text-raw-accent flex items-center gap-1">
            Storefront <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { apiRequest } from '../lib/api.js';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [manualToken, setManualToken] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const performVerification = async (tok: string) => {
    setStatus('verifying');
    try {
      const res = await apiRequest<{ message: string }>('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token: tok }),
      });
      setStatus('success');
      setMessage(res.message || 'Email verified successfully.');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Verification token is invalid or has expired.');
    }
  };

  useEffect(() => {
    if (token) {
      performVerification(token);
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-raw-bg pt-28 pb-20 px-4 flex items-center justify-center text-raw-cream">
      <div className="w-full max-w-md bg-raw-surface border border-raw-border p-8 space-y-6">
        <div className="text-center space-y-2 border-b border-raw-border pb-4">
          <span className="font-mono text-xs uppercase tracking-widest text-raw-muted">
            SECURITY & AUTHENTICATION
          </span>
          <h1 className="font-display font-black text-3xl uppercase tracking-tight text-raw-cream">
            VERIFY EMAIL
          </h1>
        </div>

        {status === 'verifying' && (
          <div className="py-8 flex flex-col items-center justify-center gap-3 font-mono text-xs text-raw-muted">
            <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
            <p className="uppercase tracking-wider">Verifying your email token...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-green-950/40 border border-green-600/40 flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              <p className="font-mono text-xs text-green-300 uppercase tracking-wider">{message}</p>
            </div>
            <p className="font-mono text-xs text-raw-muted leading-relaxed">
              Your email is now verified. You have full access to your order history and account security settings.
            </p>
            <Link
              to="/account"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-extrabold text-sm tracking-widest uppercase transition-colors"
            >
              GO TO ACCOUNT <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-6">
            <div className="p-4 bg-raw-accent/15 border border-raw-accent flex flex-col items-center gap-2 text-center">
              <AlertCircle className="w-8 h-8 text-raw-accent" />
              <p className="font-mono text-xs text-raw-accent uppercase tracking-wider">{message}</p>
            </div>
            <p className="font-mono text-xs text-raw-muted text-center leading-relaxed">
              The link might have expired or was already used. Enter your verification token below manually or request a new one from your account page.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (manualToken.trim()) performVerification(manualToken.trim());
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="Paste verification token"
                className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream font-mono text-xs focus:outline-none focus:border-raw-accent"
              />
              <button
                type="submit"
                className="w-full py-3 bg-raw-border hover:bg-raw-borderStrong text-raw-cream font-display font-bold text-xs uppercase tracking-widest transition-colors"
              >
                VERIFY TOKEN
              </button>
            </form>
          </div>
        )}

        {status === 'idle' && !token && (
          <div className="space-y-4">
            <p className="font-mono text-xs text-raw-muted leading-relaxed">
              Please enter the verification token received in your email inbox to verify your account.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (manualToken.trim()) performVerification(manualToken.trim());
              }}
              className="space-y-4"
            >
              <div>
                <label className="block font-mono text-xs text-raw-muted uppercase tracking-wider mb-1.5">
                  VERIFICATION TOKEN *
                </label>
                <input
                  type="text"
                  required
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Paste 64-character token"
                  className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream font-mono text-xs focus:outline-none focus:border-raw-accent"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-extrabold text-sm tracking-widest uppercase transition-colors"
              >
                CONFIRM VERIFICATION
              </button>
            </form>
          </div>
        )}

        <div className="text-center pt-4 border-t border-raw-border font-mono text-xs text-raw-muted">
          <Link to="/login" className="text-raw-cream hover:text-raw-accent underline">
            Return to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

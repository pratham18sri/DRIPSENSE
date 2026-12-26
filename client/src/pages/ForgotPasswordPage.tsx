import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api.js';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-raw-bg pt-28 pb-20 px-4 flex items-center justify-center text-raw-cream">
      <div className="w-full max-w-md bg-raw-surface border border-raw-border p-8 space-y-6">
        <div className="text-center space-y-2 border-b border-raw-border pb-4">
          <span className="font-mono text-xs uppercase tracking-widest text-raw-muted">
            SECURITY & RECOVERY
          </span>
          <h1 className="font-display font-black text-3xl uppercase tracking-tight text-raw-cream">
            FORGOT PASSWORD
          </h1>
        </div>

        {error && (
          <div className="p-3 bg-raw-accent/15 border border-raw-accent font-mono text-xs text-raw-accent">
            {error}
          </div>
        )}

        {submitted ? (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-green-950/40 border border-green-600/40 flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              <p className="font-mono text-xs text-green-300 uppercase tracking-wider">
                Reset Link Dispatched
              </p>
            </div>
            <p className="font-mono text-xs text-raw-muted leading-relaxed">
              If an account is associated with <span className="text-raw-cream font-medium">{email}</span>,
              a password reset link has been dispatched to your inbox.
            </p>
            <div className="pt-2">
              <Link
                to="/reset-password"
                className="font-mono text-xs text-raw-accent hover:underline block"
              >
                Already have a reset token? Click here to set a new password →
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <p className="text-raw-muted leading-relaxed">
              Enter your account's registered email address. We will send a secure password reset link valid for 60 minutes.
            </p>
            <div>
              <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                EMAIL ADDRESS *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-extrabold text-sm tracking-widest uppercase transition-colors shadow-lg flex items-center justify-center gap-2 pt-3"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SEND RESET LINK'}
            </button>
          </form>
        )}

        <div className="text-center pt-4 border-t border-raw-border font-mono text-xs text-raw-muted">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-raw-cream hover:text-raw-accent">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

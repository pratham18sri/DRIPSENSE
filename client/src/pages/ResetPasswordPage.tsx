import React, { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Loader2, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api.js';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';

  const [token, setToken] = useState(tokenFromUrl);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password. The token may be expired.');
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
            CHOOSE NEW PASSWORD
          </h1>
        </div>

        {error && (
          <div className="p-3 bg-raw-accent/15 border border-raw-accent font-mono text-xs text-raw-accent">
            {error}
          </div>
        )}

        {success ? (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-green-950/40 border border-green-600/40 flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              <p className="font-mono text-xs text-green-300 uppercase tracking-wider">
                Password Successfully Reset
              </p>
            </div>
            <p className="font-mono text-xs text-raw-muted leading-relaxed">
              Your password has been updated. Redirecting you to the sign-in screen...
            </p>
            <Link
              to="/login"
              className="inline-block py-3 px-6 bg-raw-accent text-white font-display font-bold uppercase text-xs tracking-widest"
            >
              SIGN IN NOW
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                RESET TOKEN *
              </label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token from email"
                className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
              />
            </div>

            <div>
              <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                NEW PASSWORD *
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream pr-10 focus:outline-none focus:border-raw-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-raw-muted hover:text-raw-cream"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                CONFIRM NEW PASSWORD *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-extrabold text-sm tracking-widest uppercase transition-colors shadow-lg flex items-center justify-center gap-2 pt-3"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'UPDATE PASSWORD'}
            </button>
          </form>
        )}

        <div className="text-center pt-4 border-t border-raw-border font-mono text-xs text-raw-muted">
          <Link to="/login" className="text-raw-cream hover:text-raw-accent underline">
            Cancel and Return to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

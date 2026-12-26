import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!agreeTerms) {
      setError('You must accept the terms of service.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name,
        email,
        password,
        confirmPassword,
        agreeTerms,
        marketingConsent,
      });
      navigate('/account');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-raw-bg pt-28 pb-20 px-4 flex items-center justify-center text-raw-cream">
      <div className="w-full max-w-md bg-raw-surface border border-raw-border p-8 space-y-6">
        <div className="text-center space-y-2 border-b border-raw-border pb-4 flex flex-col items-center">
          <img src="/logo/drip-sense-logo.png" alt="Drip sense" className="h-16 w-auto object-contain mb-1" />
          <span className="font-mono text-xs uppercase tracking-widest text-raw-muted">
            CREATE ACCOUNT
          </span>
          <h1 className="font-condensed font-semibold text-3xl uppercase tracking-tight text-raw-cream">
            JOIN DRIP SENSE
          </h1>
        </div>

        {error && (
          <div className="p-3 bg-raw-accent/15 border border-raw-accent font-mono text-xs text-raw-accent">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              FULL NAME *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
            />
          </div>

          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              EMAIL ADDRESS *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
            />
          </div>

          <div>
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              PASSWORD (MIN 8 CHARS) *
            </label>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream pr-10 focus:outline-none focus:border-raw-accent"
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
            <label className="block text-raw-muted uppercase tracking-wider mb-1">
              CONFIRM PASSWORD *
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
            />
          </div>

          <div className="space-y-2 pt-2">
            <label className="flex items-start gap-2 cursor-pointer text-raw-muted">
              <input
                type="checkbox"
                required
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="accent-raw-accent mt-0.5"
              />
              <span className="text-[11px] uppercase">
                I AGREE TO THE <Link to="/policies" className="text-raw-cream underline">TERMS OF SERVICE</Link> AND PRIVACY POLICY.
              </span>
            </label>

            <label className="flex items-start gap-2 cursor-pointer text-raw-muted">
              <input
                type="checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="accent-raw-accent mt-0.5"
              />
              <span className="text-[11px] uppercase">
                DISPATCH SEASONAL LOOKBOOKS AND PRIVATE SALON INVITES.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-extrabold text-sm tracking-widest uppercase transition-colors shadow-lg flex items-center justify-center gap-2 pt-3"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'CREATE CUSTOMER ACCOUNT'}
          </button>
        </form>

        <div className="text-center pt-4 border-t border-raw-border font-mono text-xs text-raw-muted">
          <span>ALREADY REGISTERED? </span>
          <Link to="/login" className="text-raw-accent hover:underline font-bold">
            SIGN IN
          </Link>
        </div>
      </div>
    </div>
  );
};

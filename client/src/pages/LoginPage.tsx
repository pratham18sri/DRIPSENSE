import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login({ email, password });
      if (loggedInUser?.role === 'OWNER') {
        navigate('/owner');
      } else {
        navigate('/account');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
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
            CUSTOMER ACCESS
          </span>
          <h1 className="font-condensed font-semibold text-3xl uppercase tracking-tight text-raw-cream">
            SIGN IN TO DRIP SENSE
          </h1>
        </div>

        {error && (
          <div className="p-3 bg-raw-accent/15 border border-raw-accent font-mono text-xs text-raw-accent">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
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

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-raw-muted uppercase tracking-wider">PASSWORD *</label>
              <Link
                to="/forgot-password"
                className="text-raw-accent text-[11px] hover:underline"
              >
                FORGOT PASSWORD?
              </Link>
            </div>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-extrabold text-sm tracking-widest uppercase transition-colors shadow-lg flex items-center justify-center gap-2 pt-3"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SIGN IN'}
          </button>
        </form>

        <div className="text-center pt-4 border-t border-raw-border font-mono text-xs text-raw-muted">
          <span>DO NOT HAVE AN ACCOUNT? </span>
          <Link to="/register" className="text-raw-accent hover:underline font-bold">
            REGISTER HERE
          </Link>
        </div>
      </div>
    </div>
  );
};

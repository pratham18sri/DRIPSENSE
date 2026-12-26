import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, MapPin } from 'lucide-react';
import { apiRequest } from '../lib/api.js';

interface OwnerContact {
  name: string;
  phone: string;
  roleLabel?: string;
}

export const EditorialFooter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [brandName, setBrandName] = useState('Drip sense');
  const [locationSummary, setLocationSummary] = useState(
    'Operating from Hisar, Haryana & Agra, Uttar Pradesh.'
  );
  const [owners, setOwners] = useState<OwnerContact[]>([
    { name: 'Pratham', phone: '+91 70177 89326', roleLabel: 'Co-Founder' },
    { name: 'Priyanshu', phone: '+91 94859 04720', roleLabel: 'Co-Founder' },
  ]);
  const [instagramUrl, setInstagramUrl] = useState('');

  useEffect(() => {
    apiRequest<{ settings: any }>('/content/settings')
      .then((res) => {
        const s = res?.settings;
        if (!s) return;
        if (s.brandName) setBrandName(s.brandName);
        if (s.locationSummary) setLocationSummary(s.locationSummary);
        if (Array.isArray(s.owners) && s.owners.length > 0) setOwners(s.owners);
        if (s.socialLinks?.instagram) setInstagramUrl(s.socialLinks.instagram);
      })
      .catch(() => {});
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setStatus('loading');
    try {
      await apiRequest('/content/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <footer className="bg-raw-bg border-t border-raw-border mt-20 pt-16 pb-12 px-4 md:px-8 text-raw-cream">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Top Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-b border-raw-border pb-12">
          {/* Left Brand & Verified Contacts */}
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <img
                src="/logo/drip-sense-logo.png"
                alt={brandName}
                className="h-14 w-auto object-contain"
              />
              <div>
                <span className="font-condensed font-semibold text-2xl tracking-wider uppercase text-raw-cream block">
                  DRIP SENSE
                </span>
                <span className="font-serif italic text-sm text-raw-muted">streetwear &amp; drip culture</span>
              </div>
            </div>

            <div className="space-y-3 text-sm text-raw-muted">
              <p className="flex items-center gap-2 text-raw-cream">
                <MapPin className="w-4 h-4 text-raw-accent shrink-0" />
                <span>{locationSummary}</span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {owners.map((owner) => {
                  const digits = owner.phone.replace(/\D/g, '');
                  const telHref = `tel:+${digits}`;
                  const waHref = `https://wa.me/${digits}`;
                  return (
                    <div
                      key={owner.name}
                      className="border border-raw-border bg-raw-surface p-3 space-y-1.5"
                    >
                      <span className="font-semibold text-raw-cream text-sm block">
                        {owner.name}
                      </span>
                      <span className="font-mono text-xs text-raw-muted block">{owner.phone}</span>
                      <div className="flex items-center gap-3 pt-1 font-mono text-xs">
                        <a
                          href={telHref}
                          className="inline-flex items-center gap-1 text-raw-cream hover:text-raw-accent transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-raw-accent" /> Call
                        </a>
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Newsletter */}
          <div className="space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-raw-cream block">
              SUBSCRIBE FOR NEW DROPS &amp; UPDATES
            </span>
            <form onSubmit={handleSubscribe} className="relative flex items-center">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="w-full bg-transparent border-b-2 border-raw-accent py-2.5 text-sm text-raw-cream placeholder-raw-muted focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="absolute right-0 py-1 font-mono text-xs font-semibold text-raw-accent hover:text-white uppercase tracking-widest transition-colors"
              >
                {status === 'loading' ? 'SENDING...' : 'SEND'}
              </button>
            </form>
            {status === 'success' && (
              <p className="text-xs text-green-400">
                Thank you. You are subscribed to Drip sense drop updates.
              </p>
            )}
            {status === 'error' && (
              <p className="text-xs text-raw-accent">
                Subscription failed. Please check your email address.
              </p>
            )}
          </div>
        </div>

        {/* Row of Rectangular Outlined Navigation Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 font-mono text-xs tracking-wider uppercase text-center">
          <Link
            to="/shop"
            className="py-3 border border-raw-border bg-raw-surface hover:border-raw-accent hover:text-raw-accent transition-colors"
          >
            SHOP ALL
          </Link>
          <Link
            to="/drops"
            className="py-3 border border-raw-border bg-raw-surface hover:border-raw-accent hover:text-raw-accent transition-colors"
          >
            DROPS
          </Link>
          <Link
            to="/new"
            className="py-3 border border-raw-border bg-raw-surface hover:border-raw-accent hover:text-raw-accent transition-colors"
          >
            NEW
          </Link>
          <Link
            to="/sale"
            className="py-3 border border-raw-border bg-raw-surface hover:border-raw-accent hover:text-raw-accent transition-colors text-raw-accent"
          >
            SALE
          </Link>
          <Link
            to="/contact"
            className="py-3 border border-raw-border bg-raw-surface hover:border-raw-accent hover:text-raw-accent transition-colors"
          >
            CONTACT
          </Link>
          <Link
            to="/policies"
            className="py-3 border border-raw-border bg-raw-surface hover:border-raw-accent hover:text-raw-accent transition-colors"
          >
            POLICIES
          </Link>
        </div>

        {/* Bottom Metadata */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs text-raw-muted tracking-wider pt-6 border-t border-raw-border/40">
          <div className="flex items-center space-x-6">
            {instagramUrl && (
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="hover:text-raw-accent">
                INSTAGRAM
              </a>
            )}
            <span className="text-raw-accent">INR (₹)</span>
          </div>

          <div className="flex items-center gap-4">
            <span>© {new Date().getFullYear()} DRIP SENSE. ALL RIGHTS RESERVED.</span>
            <Link to="/owner/login" className="text-raw-muted hover:text-raw-accent transition-colors">
              OWNER PORTAL
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Loader2, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api.js';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    orderReference: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiRequest('/content/support', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccess(true);
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        orderReference: '',
      });
    } catch (err: any) {
      setError(err.message || 'Failed to submit inquiry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-raw-bg pt-28 pb-24 text-raw-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="border-b border-raw-border pb-8 mb-12">
          <span className="font-mono text-xs uppercase tracking-widest text-raw-accent block mb-2">
            [ ATELIER CONCIERGE ]
          </span>
          <h1 className="font-display font-black text-5xl sm:text-7xl uppercase tracking-tighter">
            GET IN TOUCH
          </h1>
          <p className="font-mono text-xs text-raw-muted uppercase tracking-wider mt-2">
            Order inquiries, sizing counsel, styling questions, and press liaisons.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Verified Operating Locations & Owner Contacts */}
          <div className="lg:col-span-5 space-y-6 text-sm">
            <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
              <h2 className="font-condensed font-semibold text-xl uppercase tracking-wider text-raw-cream pb-2 border-b border-raw-border">
                OPERATING LOCATIONS
              </h2>
              <div className="flex items-start gap-3 text-raw-muted">
                <MapPin className="w-4 h-4 text-raw-accent shrink-0 mt-1" />
                <div>
                  <p className="text-raw-cream font-medium">
                    Operating from Hisar, Haryana &amp; Agra, Uttar Pradesh.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
              <h2 className="font-condensed font-semibold text-xl uppercase tracking-wider text-raw-cream pb-2 border-b border-raw-border">
                DIRECT OWNER CONTACTS
              </h2>
              {[
                { name: 'Pratham', phone: '+91 70177 89326' },
                { name: 'Priyanshu', phone: '+91 94859 04720' },
              ].map((owner) => {
                const digits = owner.phone.replace(/\D/g, '');
                return (
                  <div key={owner.name} className="p-3 bg-raw-bg border border-raw-border flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-raw-cream block">{owner.name}</span>
                      <span className="font-mono text-xs text-raw-muted">{owner.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <a
                        href={`tel:+${digits}`}
                        className="px-3 py-1.5 border border-raw-border hover:border-raw-accent text-raw-cream inline-flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5 text-raw-accent" /> Call
                      </a>
                      <a
                        href={`https://wa.me/${digits}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white inline-flex items-center gap-1"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-raw-surface border border-raw-border p-6 space-y-3">
              <h3 className="font-condensed font-semibold text-base uppercase text-raw-cream">
                ORDER SUPPORT NOTE
              </h3>
              <p className="text-raw-muted leading-relaxed text-xs sm:text-sm">
                For order inquiries or sizing questions, include your Order Reference (e.g. <span className="text-raw-cream font-mono">FRM-1A2B3C</span>) in the form or WhatsApp message.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7 bg-raw-surface border border-raw-border p-8">
            <h2 className="font-display font-black text-2xl uppercase tracking-wider mb-6 pb-3 border-b border-raw-border">
              DISPATCH A MESSAGE
            </h2>

            {error && (
              <div className="mb-6 p-3 bg-raw-accent/15 border border-raw-accent font-mono text-xs text-raw-accent">
                {error}
              </div>
            )}

            {success ? (
              <div className="p-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto" />
                <h3 className="font-display font-bold text-xl uppercase tracking-wider text-green-300">
                  MESSAGE DELIVERED
                </h3>
                <p className="font-mono text-xs text-raw-muted max-w-md mx-auto leading-relaxed">
                  Thank you for reaching out. A studio representative will review your dispatch and reply via email within 24 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSuccess(false)}
                  className="mt-4 px-6 py-2.5 bg-raw-border hover:bg-raw-borderStrong text-raw-cream font-mono text-xs uppercase tracking-wider"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                      YOUR NAME *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Jane Doe"
                      className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                      EMAIL ADDRESS *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="jane@example.com"
                      className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                      SUBJECT *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Sizing Advice / Custom Order"
                      className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                      ORDER REFERENCE (OPTIONAL)
                    </label>
                    <input
                      type="text"
                      value={formData.orderReference}
                      onChange={(e) => setFormData({ ...formData, orderReference: e.target.value.toUpperCase() })}
                      placeholder="FRM-XXXXXX"
                      className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                    MESSAGE CONTENT *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Provide details about your query..."
                    className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-black text-sm tracking-widest uppercase transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SEND INQUIRY'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

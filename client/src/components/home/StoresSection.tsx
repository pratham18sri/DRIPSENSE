import React from 'react';
import { Phone, MessageCircle, MapPin } from 'lucide-react';

export const StoresSection: React.FC = () => {
  const locations = [
    {
      city: 'HISAR',
      region: 'Haryana, India',
      note: 'Operating Base · Streetwear Studio',
    },
    {
      city: 'AGRA',
      region: 'Uttar Pradesh, India',
      note: 'Operating Base · Fulfilment & Support',
    },
  ];

  const contacts = [
    { name: 'Pratham', phone: '+91 70177 89326' },
    { name: 'Priyanshu', phone: '+91 94859 04720' },
  ];

  return (
    <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto border-b border-raw-border">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-raw-border pb-3 mb-8 gap-2">
        <h2 className="flex items-baseline gap-2">
          <span className="font-serif italic text-raw-cream text-2xl md:text-3xl lowercase">
            direct
          </span>
          <span className="font-condensed font-semibold text-3xl md:text-5xl uppercase text-raw-accent tracking-tight">
            LOCATIONS &amp; CONTACT
          </span>
        </h2>
        <span className="font-mono text-xs uppercase tracking-widest text-raw-muted">
          Operating from Hisar, Haryana &amp; Agra, Uttar Pradesh.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {locations.map((loc) => (
          <div
            key={loc.city}
            className="p-6 bg-raw-surface border border-raw-border flex flex-col justify-between space-y-4 hover:border-raw-accent transition-colors"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-condensed font-semibold text-3xl uppercase text-raw-cream">
                  {loc.city}
                </h3>
                <p className="font-serif italic text-raw-cream text-lg">{loc.region}</p>
              </div>
              <MapPin className="w-5 h-5 text-raw-accent shrink-0" />
            </div>
            <p className="text-sm text-raw-muted border-t border-raw-border/40 pt-4">
              {loc.note}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
        {contacts.map((c) => {
          const digits = c.phone.replace(/\D/g, '');
          return (
            <div
              key={c.name}
              className="p-6 bg-raw-surface border border-raw-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-raw-accent block">
                  OWNER CONTACT
                </span>
                <h4 className="font-condensed font-semibold text-2xl text-raw-cream mt-0.5">
                  {c.name}
                </h4>
                <span className="font-mono text-sm text-raw-muted">{c.phone}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <a
                  href={`tel:+${digits}`}
                  className="px-4 py-2.5 border border-raw-border bg-raw-bg hover:border-raw-accent text-raw-cream inline-flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-raw-accent" /> CALL
                </a>
                <a
                  href={`https://wa.me/${digits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WHATSAPP
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

import React from 'react';
import { EditorialSectionTitle } from '../EditorialSectionTitle.js';

export const BrandBenefits: React.FC = () => {
  const benefits = [
    {
      number: '01',
      title: 'HEAVYWEIGHT NATURAL FIBERS',
      desc: '100% GOTS certified cotton, high-twist poplin, and virgin Melton wool tailored for lifelong wear.',
    },
    {
      number: '02',
      title: 'COMPLIMENTARY SHIPPING',
      desc: 'Free insured door-to-door transit across India on all orders exceeding ₹2,000.',
    },
    {
      number: '03',
      title: '14-DAY ATELIER RETURNS',
      desc: 'Hassle-free return and same-price size exchanges inspected directly at our studio.',
    },
    {
      number: '04',
      title: 'LIMITED STUDIO RUNS',
      desc: 'Small-batch production ensuring structural precision and zero deadstock waste.',
    },
  ];

  return (
    <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto border-b border-raw-border">
      <EditorialSectionTitle italicPrefix="why" title="DRIP SENSE" />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-8">
        {benefits.map((b) => (
          <div
            key={b.number}
            className="p-6 bg-raw-surface border border-raw-border flex flex-col justify-between space-y-4 hover:border-raw-accent transition-colors group"
          >
            <span className="font-mono text-xs font-bold text-raw-accent tracking-widest">
              {b.number}
            </span>
            <div className="space-y-2">
              <h4 className="font-display font-extrabold text-lg uppercase tracking-tight text-raw-cream group-hover:text-raw-accent transition-colors">
                {b.title}
              </h4>
              <p className="font-mono text-xs text-raw-muted uppercase leading-relaxed tracking-wider">
                {b.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

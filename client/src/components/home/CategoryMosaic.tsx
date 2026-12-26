import React from 'react';
import { Link } from 'react-router-dom';

interface CategoryMosaicProps {
  products?: any[];
}

export const CategoryMosaic: React.FC<CategoryMosaicProps> = ({ products = [] }) => {
  // Build category tiles strictly from active non-demo products in the approved collection
  const active = (products || []).filter(
    (p) => p && p.status === 'active' && !p.isDemoData && Number(p.basePricePaise) > 0
  );

  const categoryDefs = [
    { slug: 't-shirts', title: 'T-SHIRTS & JERSEYS', subtitle: 'GRAPHIC TEES & PANELLED JERSEYS' },
    { slug: 'hoodies', title: 'HOODIES', subtitle: 'HEAVYWEIGHT ZIP HOODIES' },
    { slug: 'pants', title: 'LOWERS & PANTS', subtitle: 'WIDE-LEG FLEECE LOWERS' },
    { slug: 'jackets', title: 'JACKETS', subtitle: 'OUTERWEAR SILHOUETTES' },
    { slug: 'shirts', title: 'SHIRTS', subtitle: 'CUT & SEW SHIRTS' },
    { slug: 'jeans', title: 'JEANS', subtitle: 'DENIM PIECES' },
  ];

  const activeCategories = categoryDefs
    .map((def) => {
      const matching = active.filter((p) => (p.category || '').toLowerCase() === def.slug);
      if (matching.length === 0) return null;
      return {
        ...def,
        count: matching.length,
        href: `/shop?category=${def.slug}`,
        image: matching[0].cutoutImage || matching[0].coverImage,
      };
    })
    .filter(Boolean) as {
    slug: string;
    title: string;
    subtitle: string;
    count: number;
    href: string;
    image: string;
  }[];

  if (activeCategories.length === 0) {
    return null;
  }

  return (
    <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto border-b border-raw-border">
      <div className="flex items-baseline justify-between border-b border-raw-border pb-3 mb-6">
        <h2 className="font-condensed font-semibold text-3xl md:text-5xl uppercase text-raw-accent tracking-tight">
          CATEGORIES
        </h2>
        <Link
          to="/shop"
          className="font-mono text-xs uppercase tracking-widest text-raw-cream hover:text-raw-accent transition-colors flex items-center gap-1"
        >
          <span>SHOP ALL</span>
          <span className="text-raw-accent">↗</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeCategories.map((cat) => (
          <Link
            key={cat.slug}
            to={cat.href}
            className="group relative bg-raw-surface border border-raw-border aspect-[4/5] sm:aspect-[16/11] overflow-hidden flex flex-col justify-end p-6 md:p-8"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent z-10" />
            <img
              src={cat.image}
              alt={cat.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="relative z-20 space-y-1">
              <span className="font-mono text-xs text-raw-accent font-semibold block">
                {cat.count} {cat.count === 1 ? 'ARTICLE' : 'ARTICLES'}
              </span>
              <h3 className="font-condensed font-semibold text-2xl md:text-4xl uppercase text-raw-cream group-hover:text-raw-accent transition-colors">
                {cat.title}
              </h3>
              <p className="text-xs sm:text-sm text-raw-muted">{cat.subtitle}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

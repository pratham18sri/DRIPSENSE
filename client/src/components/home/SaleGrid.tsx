import React from 'react';
import { EditorialSectionTitle } from '../EditorialSectionTitle.js';
import { RawProductCard } from '../RawProductCard.js';

interface SaleGridProps {
  products: any[];
}

export const SaleGrid: React.FC<SaleGridProps> = ({ products }) => {
  // Strictly show active, non-demo products with a genuine active markdown
  const saleProducts = (products || [])
    .filter(
      (p) =>
        p &&
        p.status === 'active' &&
        !p.isDemoData &&
        Number(p.basePricePaise) > 0 &&
        Number(p.compareAtPricePaise) > Number(p.basePricePaise)
    )
    .slice(0, 8);

  if (saleProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto border-b border-raw-border">
      <EditorialSectionTitle
        italicPrefix="seasonal"
        title="SALE"
        viewAllLink="/sale"
        viewAllText="VIEW ALL SALE"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-6">
        {saleProducts.map((product) => (
          <RawProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
};

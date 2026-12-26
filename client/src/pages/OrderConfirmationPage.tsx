import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CheckCircle2, Package, ArrowRight, Loader2 } from 'lucide-react';
import { apiRequest, formatINR } from '../lib/api.js';

export const OrderConfirmationPage: React.FC = () => {
  const { reference } = useParams<{ reference: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const data = await apiRequest<{ order: any }>(`/orders/${reference}`);
        setOrder(data.order);
        // Fire confetti celebration
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FF1717', '#F0EFDA', '#2C2C2C'],
        });
      } catch (err) {
        console.error('Error loading order confirmation:', err);
      } finally {
        setLoading(false);
      }
    }

    if (reference) fetchOrder();
  }, [reference]);

  if (loading) {
    return (
      <div className="min-h-screen bg-raw-bg flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-raw-accent animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-raw-bg pt-28 px-4 text-center">
        <h2 className="font-display font-bold text-3xl uppercase text-raw-cream mb-4">
          ORDER RECORD NOT ACCESSIBLE
        </h2>
        <Link to="/" className="text-raw-accent font-mono text-xs uppercase hover:underline">
          RETURN TO HOME
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-raw-bg pt-24 pb-20 px-4 md:px-8 text-raw-cream max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="text-center space-y-4 border-b border-raw-border pb-12">
        <div className="inline-flex p-3 bg-raw-accent/15 border border-raw-accent text-raw-accent mb-2">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <span className="font-mono text-xs uppercase tracking-widest text-raw-muted block">
          PAYMENT VERIFIED &amp; COMMITTED
        </span>
        <h1 className="font-display font-black text-4xl sm:text-5xl uppercase tracking-tight text-raw-cream">
          ORDER CONFIRMED
        </h1>
        <p className="font-mono text-sm uppercase text-raw-accent font-bold">
          REFERENCE: {order.orderReference}
        </p>
        <p className="font-mono text-xs uppercase tracking-wider text-raw-muted max-w-md mx-auto">
          A receipt and dispatch notification will be transmitted to{' '}
          <strong className="text-raw-cream">{order.customerEmail}</strong>.
        </p>
      </div>

      {/* Order Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-10 font-mono text-xs">
        {/* Shipping Address Snapshot */}
        <div className="p-6 bg-raw-surface border border-raw-border space-y-3">
          <span className="text-raw-muted uppercase tracking-widest block font-bold border-b border-raw-border pb-2">
            DELIVERY RECIPIENT
          </span>
          <p className="text-raw-cream font-bold text-sm">{order.shippingAddress.fullName}</p>
          <p className="text-raw-cream/80">{order.shippingAddress.addressLine1}</p>
          <p className="text-raw-cream/80">
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
          </p>
          <p className="text-raw-cream/80">{order.shippingAddress.country}</p>
          <p className="text-raw-muted pt-2">PHONE: {order.shippingAddress.phone}</p>
        </div>

        {/* Order Status & Totals */}
        <div className="p-6 bg-raw-surface border border-raw-border space-y-3">
          <span className="text-raw-muted uppercase tracking-widest block font-bold border-b border-raw-border pb-2">
            ORDER STATUS &amp; AUDIT
          </span>
          <div className="flex justify-between">
            <span className="text-raw-muted">STATUS:</span>
            <span className="text-raw-accent font-bold uppercase">{order.orderStatus}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-raw-muted">PAYMENT:</span>
            <span className="text-green-400 font-bold uppercase">{order.paymentStatus}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-raw-muted">FULFILMENT:</span>
            <span className="text-raw-cream uppercase">{order.fulfilmentStatus}</span>
          </div>
          <div className="flex justify-between border-t border-raw-border/50 pt-2 font-bold text-sm text-raw-cream">
            <span>TOTAL PAID:</span>
            <span className="text-raw-accent">{formatINR(order.totalPaise)}</span>
          </div>
        </div>
      </div>

      {/* Item Snapshots */}
      <div className="border border-raw-border bg-raw-surface p-6 space-y-4 mb-10">
        <span className="font-mono text-xs uppercase tracking-widest text-raw-muted block border-b border-raw-border pb-2">
          COMMITTED ITEMS ({order.items.length})
        </span>

        <div className="divide-y divide-raw-border/30">
          {order.items.map((item: any) => (
            <div key={item.sku} className="py-3 flex items-center justify-between gap-4 font-mono text-xs">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-raw-bg p-1 border border-raw-border flex-shrink-0">
                  <img src={item.image} alt={item.title} className="w-full h-full object-contain" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm uppercase text-raw-cream truncate">
                    {item.title}
                  </h4>
                  <span className="text-raw-muted text-[11px]">
                    SIZE: {item.size} · SKU: {item.sku} · QTY: {item.quantity}
                  </span>
                </div>
              </div>
              <span className="font-bold text-raw-cream">{formatINR(item.lineTotalPaise)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/shop"
          className="px-8 py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-sm uppercase tracking-wider text-center transition-colors"
        >
          CONTINUE EXPLORING
        </Link>
        <Link
          to="/account"
          className="px-8 py-3.5 border border-raw-border bg-raw-surface hover:border-raw-accent text-raw-cream font-mono text-xs uppercase tracking-wider text-center transition-colors"
        >
          VIEW IN CUSTOMER ACCOUNT
        </Link>
      </div>
    </div>
  );
};

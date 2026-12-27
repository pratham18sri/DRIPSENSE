import React, { useState } from 'react';
import { ShieldCheck, Truck, RefreshCw, FileText } from 'lucide-react';

export const PoliciesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'shipping' | 'returns' | 'privacy' | 'terms'>('shipping');

  return (
    <div className="min-h-screen pt-28 pb-24 text-raw-cream">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="border-b border-raw-border pb-8 mb-10">
          <span className="font-mono text-xs uppercase tracking-widest text-raw-accent block mb-2">
            [ ATELIER POLICIES ]
          </span>
          <h1 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl uppercase tracking-tighter break-words">
            LEGAL & OPERATIONS
          </h1>
          <p className="font-mono text-xs text-raw-muted uppercase tracking-wider mt-2">
            Clear guidelines on domestic logistics, complimentary exchanges, and consumer rights.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-10 border-b border-raw-border pb-4">
          <button
            onClick={() => setActiveTab('shipping')}
            className={`px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors flex items-center gap-2 border ${
              activeTab === 'shipping'
                ? 'border-raw-accent bg-raw-accent text-white font-bold'
                : 'border-raw-border bg-raw-surface text-raw-muted hover:text-raw-cream'
            }`}
          >
            <Truck className="w-3.5 h-3.5" /> Shipping & Delivery
          </button>
          <button
            onClick={() => setActiveTab('returns')}
            className={`px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors flex items-center gap-2 border ${
              activeTab === 'returns'
                ? 'border-raw-accent bg-raw-accent text-white font-bold'
                : 'border-raw-border bg-raw-surface text-raw-muted hover:text-raw-cream'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Returns & Exchanges
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors flex items-center gap-2 border ${
              activeTab === 'privacy'
                ? 'border-raw-accent bg-raw-accent text-white font-bold'
                : 'border-raw-border bg-raw-surface text-raw-muted hover:text-raw-cream'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Privacy & Data
          </button>
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors flex items-center gap-2 border ${
              activeTab === 'terms'
                ? 'border-raw-accent bg-raw-accent text-white font-bold'
                : 'border-raw-border bg-raw-surface text-raw-muted hover:text-raw-cream'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Terms of Service
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-raw-surface border border-raw-border p-8 font-mono text-xs text-raw-muted leading-relaxed space-y-6">
          {activeTab === 'shipping' && (
            <div className="space-y-6">
              <h2 className="font-display font-black text-2xl uppercase tracking-wider text-raw-cream">
                DOMESTIC & REGIONAL SHIPPING
              </h2>
              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  1. Dispatch Timeline
                </h3>
                <p>
                  Orders placed before 14:00 IST Monday through Friday are processed and dispatched within 24 to 48 hours from our New Delhi atelier. Orders placed over weekends or national holidays will dispatch on the next standard working business day.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  2. Shipping Rates & Delivery Times
                </h3>
                <p>
                  We offer complimentary express shipping on all domestic orders exceeding ₹3,000. Orders below this threshold incur a flat ₹200 logistics charge. Standard transit times are 2–4 business days for major metropolitan hubs (Delhi NCR, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata) and 4–7 business days for regional and tier-2/3 destinations.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  3. Real-Time Tracking
                </h3>
                <p>
                  Upon handover to our logistics partners (BlueDart, Delhivery, or DTDC), an encrypted tracking link is generated and sent via email and SMS. You can also monitor your consignment status directly via the Order Confirmation page.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-6">
              <h2 className="font-display font-black text-2xl uppercase tracking-wider text-raw-cream">
                RETURNS, EXCHANGES & RESTOCKING
              </h2>
              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  1. 7-Day Inspection Window
                </h3>
                <p>
                  We accept returns and size exchanges within 7 calendar days of confirmed courier delivery. To qualify, garments must remain unworn, unwashed, unaltered, and equipped with all original security tags, custom dust packaging, and branded labels.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  2. How to Initiate
                </h3>
                <p>
                  Registered customers can initiate a return or exchange directly from the "Order History" section in their Account portal. Guests can initiate by emailing <span className="text-raw-cream">concierge@dripsense.com</span> with their Order Reference and photograph of the garment.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  3. Restocking & Refunds
                </h3>
                <p>
                  Once the returned item is delivered back to our atelier, our quality team inspects the fabric weave and tags within 48 hours. Approved refunds are credited back to the original payment source within 5–7 banking days.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <h2 className="font-display font-black text-2xl uppercase tracking-wider text-raw-cream">
                PRIVACY & SECURITY POLICY
              </h2>
              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  1. Data Collection
                </h3>
                <p>
                  Drip sense collects essential customer identification data: name, delivery address, phone number, and email. We do not store sensitive payment card details or net-banking credentials on our servers; all transaction tokens are processed by PCI-DSS Level 1 compliant gateway partners.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  2. Session Cookies & Storage
                </h3>
                <p>
                  We utilize secure HTTP-only cookies and local storage tokens strictly to maintain your active shopping session, persist cart items, and authenticate customer logins. We do not sell or monetize personal customer analytics to third-party ad networks.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-6">
              <h2 className="font-display font-black text-2xl uppercase tracking-wider text-raw-cream">
                TERMS OF SERVICE
              </h2>
              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  1. General Conditions
                </h3>
                <p>
                  By accessing and utilizing the Drip sense platform, you agree to comply with and be bound by all operating terms and policies outlined herein. All intellectual property, streetwear cuts, photography, and graphic assets remain the exclusive property of DRIP SENSE STUDIO PVT LTD.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-sm text-raw-cream mb-1 uppercase tracking-wide">
                  2. Product Availability & Price Adjustments
                </h3>
                <p>
                  All drops are produced in strictly capped quantities. We reserve the right to correct typographical errors regarding inventory counts or pricing before dispatching confirmed orders. If an item becomes oversold or unavailable, the full transaction amount is promptly refunded.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

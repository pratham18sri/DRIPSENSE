import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  RotateCcw,
  PackageCheck,
  RefreshCw,
  ArrowUpRight,
  Users,
  CreditCard,
  Truck,
  MessageSquare,
  Boxes,
} from 'lucide-react';
import { apiRequest, formatINR } from '../../lib/api.js';

export const OwnerOverviewPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchOverview = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      let dateParam = '';
      const now = new Date();
      if (range === '7d') {
        const d = new Date();
        d.setDate(now.getDate() - 7);
        dateParam = `?startDate=${d.toISOString()}`;
      } else if (range === '30d') {
        const d = new Date();
        d.setDate(now.getDate() - 30);
        dateParam = `?startDate=${d.toISOString()}`;
      } else if (range === '90d') {
        const d = new Date();
        d.setDate(now.getDate() - 90);
        dateParam = `?startDate=${d.toISOString()}`;
      }
      const res = await apiRequest(`/owner/analytics/overview${dateParam}`);
      setData(res);
      setError('');
    } catch (err: any) {
      if (!silent) setError(err.message || 'Failed to load analytics.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [range]);

  // Polling for live dashboard refresh every 10 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchOverview(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [autoRefresh, range]);

  if (loading && !data) {
    return (
      <div className="py-20 flex flex-col items-center justify-center font-mono text-xs text-raw-muted gap-3">
        <RefreshCw className="w-5 h-5 animate-spin text-raw-accent" />
        <p className="uppercase tracking-wider">Aggregating atelier operational metrics...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 bg-raw-accent/15 border border-raw-accent font-mono text-xs text-raw-accent">
        {error}
      </div>
    );
  }

  // Calculate max daily trend for SVG chart
  const dailyTrends = data?.dailyTrends || [];
  const maxTrend = Math.max(...dailyTrends.map((d: any) => d.grossSalesPaise || 0), 10000);

  return (
    <div className="space-y-8 font-mono text-xs">
      {/* Page Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-raw-accent font-bold block mb-1">
            EXECUTIVE DASHBOARD
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
            ATELIER OVERVIEW
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Date range filter */}
          <div className="flex items-center border border-raw-border bg-raw-surface">
            {(['7d', '30d', '90d', 'all'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 uppercase text-[10px] tracking-wider transition-colors ${
                  range === r ? 'bg-raw-accent text-white font-bold' : 'text-raw-muted hover:text-raw-cream'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Auto-refresh indicator */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            title="Toggle 10-second automatic background polling"
            className={`px-3 py-1.5 border border-raw-border text-[10px] uppercase tracking-wider flex items-center gap-1.5 ${
              autoRefresh ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/50' : 'text-raw-muted bg-raw-surface'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? 'bg-emerald-400 animate-pulse' : 'bg-raw-muted'}`}></span>
            {autoRefresh ? 'LIVE POLLING' : 'PAUSED'}
          </button>

          <button
            onClick={() => fetchOverview(false)}
            className="p-1.5 bg-raw-surface hover:bg-raw-border border border-raw-border text-raw-cream"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Financial KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Merchandise Sales */}
        <div className="bg-raw-surface border border-raw-border p-5">
          <div className="flex justify-between items-start text-raw-muted mb-2">
            <span className="uppercase text-[11px] tracking-wider">GROSS SALES</span>
            <TrendingUp className="w-4 h-4 text-raw-muted" />
          </div>
          <div className="font-display font-black text-3xl text-raw-cream">
            {formatINR(data.grossMerchandiseSalesPaise || 0)}
          </div>
          <p className="text-[10px] text-raw-muted mt-2">Before discounts & customer refunds</p>
        </div>

        {/* Total Discounts */}
        <div className="bg-raw-surface border border-raw-border p-5">
          <div className="flex justify-between items-start text-raw-muted mb-2">
            <span className="uppercase text-[11px] tracking-wider">DISCOUNTS GIVEN</span>
            <span className="text-raw-accent font-bold">%</span>
          </div>
          <div className="font-display font-black text-3xl text-raw-accent">
            -{formatINR(data.totalDiscountsPaise || 0)}
          </div>
          <p className="text-[10px] text-raw-muted mt-2">Promo codes & bundle allowances</p>
        </div>

        {/* Refunds Issued */}
        <div className="bg-raw-surface border border-raw-border p-5">
          <div className="flex justify-between items-start text-raw-muted mb-2">
            <span className="uppercase text-[11px] tracking-wider">REFUNDS PROCESSED</span>
            <RotateCcw className="w-4 h-4 text-raw-muted" />
          </div>
          <div className="font-display font-black text-3xl text-raw-muted">
            {formatINR(data.merchandiseRefundsPaise || 0)}
          </div>
          <p className="text-[10px] text-raw-muted mt-2">After returns & cancellation inspection</p>
        </div>

        {/* Net Merchandise Sales */}
        <div className="bg-raw-surface border border-emerald-900/60 p-5 bg-gradient-to-b from-raw-surface to-[#0f1912]">
          <div className="flex justify-between items-start text-emerald-400 mb-2">
            <span className="uppercase text-[11px] tracking-wider font-bold">NET SALES</span>
            <PackageCheck className="w-4 h-4" />
          </div>
          <div className="font-display font-black text-3xl text-emerald-400">
            {formatINR(data.netMerchandiseSalesPaise || 0)}
          </div>
          <p className="text-[10px] text-emerald-600 mt-2">Gross Sales - Discounts - Refunds</p>
        </div>
      </div>

      {/* Incomplete Draft Products & Isolated Demo/Test Data Notices */}
      {(data.draftProductsCount > 0 || data.demoOrdersCount > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {data.draftProductsCount > 0 && (
            <div className="bg-yellow-950/20 border border-yellow-700/60 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-yellow-400 font-semibold uppercase tracking-wider">
                  NEW ARTICLES AWAITING COMMERCIAL DETAILS ({data.draftProductsCount})
                </span>
                <Link to="/owner/products" className="text-raw-cream hover:text-raw-accent underline text-xs">
                  EDIT IN PRODUCTS →
                </Link>
              </div>
              <div className="space-y-1 text-xs text-raw-muted">
                {(data.draftProducts || []).map((dp: any) => (
                  <div key={dp._id} className="flex items-center justify-between gap-2">
                    <span className="text-raw-cream truncate">{dp.title}</span>
                    <span className="text-yellow-400/90 shrink-0">
                      Missing: {(dp.missingCommercialFields || []).join(', ') || 'price/stock'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.demoOrdersCount > 0 && (
            <div className="bg-raw-surface border border-raw-border p-4 flex flex-col justify-between gap-3">
              <div>
                <span className="inline-block px-2 py-0.5 bg-zinc-800 border border-zinc-600 text-zinc-200 text-[10px] font-bold uppercase mb-1.5">
                  DEMO / TEST DATA (ISOLATED)
                </span>
                <p className="text-xs text-raw-muted">
                  {data.demoOrdersCount} legacy test orders exist in the database and are strictly excluded from all real revenue, refund, and customer metrics above.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm('Remove ONLY tagged DEMO / TEST records from the database? Real records remain untouched.')) return;
                  await apiRequest('/owner/demo-data/cleanup', { method: 'POST' });
                  fetchOverview(false);
                }}
                className="self-start px-3 py-1.5 border border-raw-border hover:border-raw-accent text-raw-cream text-xs uppercase"
              >
                CLEAN TAGGED DEMO DATA
              </button>
            </div>
          )}
        </div>
      )}

      {/* Operational Fulfilment Flow Counter Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-raw-surface border border-raw-border p-4">
          <span className="text-[10px] text-raw-muted uppercase tracking-wider block mb-1">ALL ORDERS</span>
          <span className="font-display font-black text-2xl text-raw-cream">{data.ordersPlaced || 0}</span>
        </div>
        <div className="bg-raw-surface border border-raw-border p-4">
          <span className="text-[10px] text-raw-muted uppercase tracking-wider block mb-1">VERIFIED PAID</span>
          <span className="font-display font-black text-2xl text-emerald-400">{data.paidOrdersCount || 0}</span>
        </div>
        <div className="bg-raw-surface border border-raw-border p-4">
          <span className="text-[10px] text-raw-muted uppercase tracking-wider block mb-1">AWAITING PACK</span>
          <span className="font-display font-black text-2xl text-amber-400">{data.awaitingPackingCount || 0}</span>
        </div>
        <div className="bg-raw-surface border border-raw-border p-4">
          <span className="text-[10px] text-raw-muted uppercase tracking-wider block mb-1">DISPATCHED</span>
          <span className="font-display font-black text-2xl text-blue-400">{data.shippedOrdersCount || 0}</span>
        </div>
        <div className="bg-raw-surface border border-raw-border p-4">
          <span className="text-[10px] text-raw-muted uppercase tracking-wider block mb-1">DELIVERED</span>
          <span className="font-display font-black text-2xl text-purple-400">{data.deliveredOrdersCount || 0}</span>
        </div>
        <div className="bg-raw-surface border border-raw-border p-4">
          <span className="text-[10px] text-raw-muted uppercase tracking-wider block mb-1">CUSTOMERS</span>
          <span className="font-display font-black text-2xl text-raw-cream">{data.totalCustomers || 0}</span>
        </div>
      </div>

      {/* Sales Trend Chart */}
      {dailyTrends.length > 0 && (
        <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-raw-border pb-3">
            <h3 className="font-display font-black text-lg uppercase tracking-tight text-raw-cream">
              SALES REVENUE TIMELINE
            </h3>
            <span className="text-raw-muted text-[10px] uppercase">PAID SALES PER DAY (INR)</span>
          </div>
          <div className="h-44 w-full flex items-end gap-2 pt-6">
            {dailyTrends.map((trend: any) => {
              const heightPercent = Math.max(8, Math.round(((trend.grossSalesPaise || 0) / maxTrend) * 100));
              return (
                <div key={trend._id} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <span className="text-[9px] text-raw-accent opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    ₹{((trend.grossSalesPaise || 0) / 100).toLocaleString('en-IN')}
                  </span>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full bg-raw-accent/80 hover:bg-raw-accent transition-colors"
                  />
                  <span className="text-[9px] text-raw-muted truncate w-full text-center">
                    {trend._id.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Two-Column Workspace: Live Orders & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Paid / Incoming Orders */}
        <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-raw-border pb-3">
            <h3 className="font-display font-black text-lg uppercase tracking-tight text-raw-cream flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-raw-accent" /> RECENT ORDERS FEED
            </h3>
            <Link
              to="/owner/orders"
              className="text-raw-accent hover:underline flex items-center gap-1 uppercase tracking-wider text-[11px]"
            >
              All Orders <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {data.recentOrders?.length === 0 ? (
            <p className="text-raw-muted py-8 text-center">No orders recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentOrders?.slice(0, 5).map((order: any) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between p-3 bg-raw-bg border border-raw-border"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-raw-cream">{order.orderReference}</span>
                      <span
                        className={`px-1.5 py-0.5 text-[9px] uppercase font-bold ${
                          order.paymentStatus === 'captured'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : 'bg-amber-950 text-amber-400 border border-amber-800'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>
                    <p className="text-[10px] text-raw-muted">
                      {order.customerName} • {order.items?.length || 0} items
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-display font-bold text-sm text-raw-cream">
                      {formatINR(order.totalPaise)}
                    </span>
                    <span className="block text-[9px] text-raw-muted">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Operational Inventory & Requests Alerts */}
        <div className="space-y-6">
          {/* Top Selling Products */}
          {data.topProducts?.length > 0 && (
            <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-raw-border pb-3">
                <h3 className="font-display font-black text-lg uppercase tracking-tight text-raw-cream flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" /> TOP SELLING GARMENTS
                </h3>
              </div>
              <div className="space-y-2">
                {data.topProducts.map((p: any) => (
                  <div key={p._id} className="flex items-center justify-between p-2.5 bg-raw-bg border border-raw-border">
                    <div className="flex items-center gap-3">
                      {p.image && <img src={p.image} alt={p.title} className="w-8 h-8 object-cover border border-raw-border" />}
                      <span className="font-bold text-raw-cream text-xs truncate max-w-[200px]">{p.title}</span>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <span className="text-emerald-400 font-bold">{p.unitsSold} units</span>
                      <span className="block text-[10px] text-raw-muted">{formatINR(p.revenuePaise)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Low Stock Watchlist */}
          <div className="bg-raw-surface border border-raw-border p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-raw-border pb-3">
              <h3 className="font-display font-black text-lg uppercase tracking-tight text-raw-cream flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> INVENTORY THRESHOLD ALERTS
              </h3>
              <Link
                to="/owner/inventory"
                className="text-raw-accent hover:underline flex items-center gap-1 uppercase tracking-wider text-[11px]"
              >
                Manage <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {data.lowStockVariantsCount === 0 ? (
              <p className="text-emerald-500 py-4 text-center font-bold">
                ✓ All garment variant stocks are healthy and above minimum thresholds.
              </p>
            ) : (
              <div className="space-y-2">
                {data.lowStockList?.map((item: any) => {
                  const available = Math.max(0, item.onHand - item.reserved - item.committed - item.unavailable);
                  return (
                    <div
                      key={item._id}
                      className="flex items-center justify-between p-2.5 bg-raw-bg border border-raw-border"
                    >
                      <div>
                        <span className="font-bold text-raw-cream">{item.product?.title}</span>
                        <p className="text-[10px] text-raw-muted">
                          {item.variant?.size} / {item.variant?.colorName} • SKU: {item.sku}
                        </p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold ${
                            available === 0 ? 'bg-raw-accent text-white' : 'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}
                        >
                          {available === 0 ? 'OUT OF STOCK' : `${available} UNITS`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

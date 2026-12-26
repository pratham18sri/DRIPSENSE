import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Truck,
  CheckCircle2,
  XCircle,
  Eye,
  Loader2,
  X,
  ExternalLink,
} from 'lucide-react';
import { apiRequest, formatINR } from '../../lib/api.js';

export const OwnerOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [excludeDemo, setExcludeDemo] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // Ship modal
  const [shippingModalOpen, setShippingModalOpen] = useState(false);
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (statusFilter) q.set('status', statusFilter);
      if (search) q.set('search', search);
      if (excludeDemo) q.set('excludeDemo', 'true');
      q.set('page', page.toString());
      q.set('limit', '15');

      const res = await apiRequest(`/owner/orders?${q.toString()}`);
      setOrders(res.orders || []);
      setTotalPages(res.totalPages || res.pagination?.pages || 1);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, excludeDemo, page]);

  const handleRecordShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setActionLoading(true);
    setError('');

    try {
      await apiRequest(`/owner/orders/${selectedOrder.orderReference}/ship`, {
        method: 'POST',
        body: JSON.stringify({ courierName, trackingNumber, trackingUrl }),
      });
      setShippingModalOpen(false);
      setSelectedOrder(null);
      fetchOrders();
    } catch (err: any) {
      setError(err.message || 'Failed to record shipment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkDelivered = async (orderRef: string) => {
    if (!confirm(`Mark order ${orderRef} as DELIVERED to recipient?`)) return;
    setActionLoading(true);
    try {
      await apiRequest(`/owner/orders/${orderRef}/deliver`, { method: 'POST' });
      fetchOrders();
      if (selectedOrder) {
        const updated = await apiRequest(`/owner/orders/${orderRef}`);
        setSelectedOrder(updated.order);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to mark delivered');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelOrder = async (orderRef: string) => {
    const reason = prompt('Please enter cancellation reason (releases inventory back to on-hand):');
    if (!reason) return;
    setActionLoading(true);
    try {
      await apiRequest(`/owner/orders/${orderRef}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      fetchOrders();
      if (selectedOrder) setSelectedOrder(null);
    } catch (err: any) {
      alert(err.message || 'Failed to cancel order');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-raw-accent font-bold block mb-1">
            FULFILMENT & CONSIGNMENT
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-raw-cream">
            ORDERS WORKSPACE
          </h1>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-raw-surface border border-raw-border p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            fetchOrders();
          }}
          className="relative flex-1 w-full"
        >
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-raw-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order reference, customer, phone, tracking, product, SKU..."
            className="w-full pl-9 pr-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <label className="flex items-center gap-2 text-[11px] text-raw-cream cursor-pointer select-none px-2.5 py-2 bg-raw-bg border border-raw-border">
            <input
              type="checkbox"
              checked={excludeDemo}
              onChange={(e) => {
                setExcludeDemo(e.target.checked);
                setPage(1);
              }}
              className="accent-raw-accent"
            />
            <span>HIDE DEMO / TEST ORDERS</span>
          </label>

          <Filter className="w-4 h-4 text-raw-muted" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none"
          >
            <option value="">ALL STATUSES</option>
            <option value="confirmed">CONFIRMED (AWAITING FULFILMENT)</option>
            <option value="processing">PROCESSING</option>
            <option value="shipped">SHIPPED</option>
            <option value="delivered">DELIVERED</option>
            <option value="cancelled">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-raw-muted gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-raw-accent" />
          <p className="uppercase tracking-wider">Loading orders register...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="py-16 text-center bg-raw-surface border border-raw-border text-raw-muted uppercase">
          No orders match current criteria.
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-raw-border bg-raw-bg text-[10px] text-raw-muted uppercase tracking-wider">
                <th className="p-4">REFERENCE</th>
                <th className="p-4">DATE & TIME</th>
                <th className="p-4">CUSTOMER</th>
                <th className="p-4 text-center">ITEMS</th>
                <th className="p-4">TOTAL</th>
                <th className="p-4">ORDER STATUS</th>
                <th className="p-4">FULFILMENT</th>
                <th className="p-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-raw-border">
              {orders.map((ord) => (
                <tr key={ord._id} className="hover:bg-raw-bg/50 transition-colors">
                  <td className="p-4 font-bold text-raw-cream">
                    <span>{ord.orderReference}</span>
                    {ord.isDemoData && (
                      <span className="block mt-1 w-fit px-1.5 py-0.5 bg-zinc-800 border border-zinc-700 text-zinc-300 text-[9px] uppercase">
                        DEMO / TEST
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-[10px] text-raw-muted">
                    {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="p-4">
                    <span className="text-raw-cream block font-medium">
                      {ord.shippingAddress?.fullName || 'Guest Customer'}
                    </span>
                    <span className="text-[10px] text-raw-muted">{ord.customerEmail}</span>
                  </td>
                  <td className="p-4 text-center text-raw-cream">
                    {ord.items?.length || 0}
                  </td>
                  <td className="p-4 font-bold text-raw-cream">
                    {formatINR(ord.totalPaise)}
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-[9px] uppercase px-1.5 py-0.5 border ${
                        ord.orderStatus === 'delivered'
                          ? 'border-green-600 text-green-400'
                          : ord.orderStatus === 'cancelled'
                          ? 'border-raw-accent text-raw-accent'
                          : 'border-yellow-600 text-yellow-400'
                      }`}
                    >
                      {ord.orderStatus}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-[10px] uppercase text-raw-muted block">
                      {ord.fulfilmentStatus} // Pay: {ord.paymentStatus}
                    </span>
                    {ord.trackingNumber && (
                      <span className="text-[9px] text-raw-accent truncate max-w-[140px] block">
                        {ord.courierName}: {ord.trackingNumber}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="px-3 py-1.5 bg-raw-bg hover:bg-raw-border border border-raw-border text-raw-cream inline-flex items-center gap-1.5 uppercase text-[10px] tracking-wider"
                    >
                      <Eye className="w-3 h-3" /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center bg-raw-surface border border-raw-border p-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 bg-raw-bg border border-raw-border text-raw-muted disabled:opacity-40 uppercase"
          >
            ← Previous
          </button>
          <span className="text-raw-muted text-[11px]">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 bg-raw-bg border border-raw-border text-raw-muted disabled:opacity-40 uppercase"
          >
            Next →
          </button>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-raw-surface border border-raw-border w-full max-w-2xl my-8 p-6 space-y-6 max-h-[90vh] overflow-y-auto text-raw-cream">
            <div className="flex justify-between items-start border-b border-raw-border pb-4">
              <div>
                <span className="text-[10px] text-raw-accent uppercase font-bold tracking-widest block">
                  ORDER SPECIFICATION
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tight">
                  {selectedOrder.orderReference}
                </h2>
                <p className="text-[10px] text-raw-muted">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-raw-muted hover:text-raw-cream"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Address Details */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-raw-bg border border-raw-border text-[11px]">
              <div>
                <span className="text-raw-muted uppercase block text-[9px]">CUSTOMER</span>
                <p className="text-raw-cream font-bold">{selectedOrder.shippingAddress?.fullName}</p>
                <p className="text-raw-muted">{selectedOrder.customerEmail}</p>
                <p className="text-raw-muted">{selectedOrder.shippingAddress?.phone}</p>
              </div>
              <div>
                <span className="text-raw-muted uppercase block text-[9px]">DELIVERY DESTINATION</span>
                <p className="text-raw-muted">
                  {selectedOrder.shippingAddress?.line1}, {selectedOrder.shippingAddress?.city},{' '}
                  {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.postalCode},{' '}
                  {selectedOrder.shippingAddress?.country}
                </p>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-2">
              <h3 className="font-display font-bold text-base uppercase text-raw-cream border-b border-raw-border pb-1">
                CONSIGNMENT LINE ITEMS
              </h3>
              {selectedOrder.items?.map((item: any, i: number) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-raw-bg border border-raw-border text-[11px]"
                >
                  <div>
                    <span className="font-bold text-raw-cream block">{item.title}</span>
                    <span className="text-raw-muted text-[10px]">
                      SKU: {item.sku} // Size: {item.size} // Color: {item.colorName} // Qty: {item.quantity}
                    </span>
                  </div>
                  <span className="font-bold text-raw-cream">
                    {formatINR(item.unitPricePaise * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="p-3 bg-raw-bg border border-raw-border space-y-1 text-[11px] text-right">
              <div className="flex justify-between text-raw-muted">
                <span>Subtotal</span>
                <span>{formatINR(selectedOrder.subtotalPaise)}</span>
              </div>
              {selectedOrder.discountPaise > 0 && (
                <div className="flex justify-between text-raw-accent">
                  <span>Discount</span>
                  <span>-{formatINR(selectedOrder.discountPaise)}</span>
                </div>
              )}
              <div className="flex justify-between text-raw-muted">
                <span>Shipping</span>
                <span>{formatINR(selectedOrder.shippingPaise)}</span>
              </div>
              <div className="flex justify-between font-bold text-raw-cream text-sm pt-2 border-t border-raw-border">
                <span>Total Collected</span>
                <span>{formatINR(selectedOrder.totalPaise)}</span>
              </div>
            </div>

            {/* Shipment Status & Actions */}
            <div className="p-4 bg-raw-bg border border-raw-border space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold uppercase text-raw-cream">FULFILMENT STATUS</span>
                <span className="uppercase text-raw-accent font-bold">
                  {selectedOrder.fulfilmentStatus}
                </span>
              </div>

              {selectedOrder.shipment ? (
                <div className="text-[11px] text-raw-muted space-y-1">
                  <p>Carrier: <span className="text-raw-cream font-bold">{selectedOrder.shipment.courierName}</span></p>
                  <p>Tracking Number: <span className="text-raw-cream font-bold">{selectedOrder.shipment.trackingNumber}</span></p>
                  {selectedOrder.shipment.trackingUrl && (
                    <a
                      href={selectedOrder.shipment.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-raw-accent hover:underline flex items-center gap-1"
                    >
                      Open Live Courier Tracking <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-raw-muted">No shipment recorded yet.</p>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-raw-border">
                {selectedOrder.fulfilmentStatus !== 'delivered' && selectedOrder.orderStatus !== 'cancelled' && (
                  <button
                    onClick={() => {
                      setTrackingNumber(`BLUEDART-${Math.floor(100000 + Math.random() * 900000)}`);
                      setTrackingUrl(`https://track.bluedart.com/track?ref=${selectedOrder.orderReference}`);
                      setShippingModalOpen(true);
                    }}
                    className="px-4 py-2 bg-raw-accent hover:bg-raw-accentHover text-white uppercase text-[10px] tracking-wider flex items-center gap-1.5"
                  >
                    <Truck className="w-3.5 h-3.5" /> Dispatch / Record Shipment
                  </button>
                )}

                {selectedOrder.fulfilmentStatus === 'shipped' && (
                  <button
                    onClick={() => handleMarkDelivered(selectedOrder.orderReference)}
                    className="px-4 py-2 bg-green-700 hover:bg-green-600 text-white uppercase text-[10px] tracking-wider flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Delivered
                  </button>
                )}

                {selectedOrder.orderStatus !== 'cancelled' && selectedOrder.fulfilmentStatus !== 'delivered' && (
                  <button
                    onClick={() => handleCancelOrder(selectedOrder.orderReference)}
                    className="px-4 py-2 bg-raw-bg hover:bg-raw-border border border-raw-border text-raw-accent uppercase text-[10px] tracking-wider flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel Order & Release Stock
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Record Shipment Sub-Modal */}
      {shippingModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border w-full max-w-md p-6 space-y-4 text-raw-cream">
            <div className="flex justify-between items-center border-b border-raw-border pb-3">
              <h3 className="font-display font-black text-xl uppercase">
                DISPATCH {selectedOrder.orderReference}
              </h3>
              <button
                onClick={() => setShippingModalOpen(false)}
                className="text-raw-muted hover:text-raw-cream"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordShipment} className="space-y-4">
              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  COURIER / LOGISTICS PARTNER *
                </label>
                <input
                  type="text"
                  required
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="BlueDart / Delhivery / DTDC"
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  CONSIGNMENT AIR WAYBILL / TRACKING NUMBER *
                </label>
                <input
                  type="text"
                  required
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="AWB-8392019"
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  DIRECT TRACKING URL (OPTIONAL)
                </label>
                <input
                  type="url"
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                  placeholder="https://track.bluedart.com/..."
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-raw-border">
                <button
                  type="button"
                  onClick={() => setShippingModalOpen(false)}
                  className="px-4 py-2 bg-raw-bg hover:bg-raw-border border border-raw-border uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-1.5"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                  CONFIRM DISPATCH
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

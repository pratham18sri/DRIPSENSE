import React, { useEffect, useState } from 'react';
import {
  Truck,
  MessageCircle,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
  Phone,
  Edit2,
  Check,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

type DeliveryTab = '' | 'unfulfilled' | 'shipped' | 'delivered';
type TemplateType = 'order_confirmation' | 'dispatch' | 'tracking' | 'estimated_delivery' | 'delivery_follow_up';

export const OwnerDeliveryPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Tabs & Filters
  const [fulfilmentTab, setFulfilmentTab] = useState<DeliveryTab>('');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [courierFilter, setCourierFilter] = useState('');
  const [excludeDemo, setExcludeDemo] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Shipment Modal
  const [shipModalOpen, setShipModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [savingShipment, setSavingShipment] = useState(false);

  // Delivery Estimate Modal
  const [estimateModalOpen, setEstimateModalOpen] = useState(false);
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState('');
  const [estimatedDeliveryRange, setEstimatedDeliveryRange] = useState('');
  const [estimateNotes, setEstimateNotes] = useState('');
  const [savingEstimate, setSavingEstimate] = useState(false);

  // WhatsApp Modal
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [templateType, setTemplateType] = useState<TemplateType>('dispatch');
  const [draftData, setDraftData] = useState<{
    recipientPhone?: string;
    phone?: string;
    digitsOnly?: string;
    message?: string;
    messageBody?: string;
    waMeUrl?: string;
    waUrl?: string;
    logId: string;
  } | null>(null);
  const [customDraftText, setCustomDraftText] = useState('');
  const [pastLogs, setPastLogs] = useState<any[]>([]);
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [markingAction, setMarkingAction] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (fulfilmentTab) q.set('fulfilmentStatus', fulfilmentTab);
      if (search.trim()) q.set('search', search.trim());
      if (cityFilter.trim()) q.set('city', cityFilter.trim());
      if (courierFilter.trim()) q.set('courierName', courierFilter.trim());
      if (excludeDemo) q.set('excludeDemo', 'true');
      q.set('page', page.toString());
      q.set('limit', '20');

      const res = await apiRequest(`/owner/orders?${q.toString()}`);
      setOrders(res.orders || []);
      setTotalPages(res.totalPages || 1);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch delivery queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fulfilmentTab, excludeDemo, page]);

  const openShipModal = (order: any) => {
    setSelectedOrder(order);
    setCourierName(order.courierName || '');
    setTrackingNumber(order.trackingNumber || '');
    setTrackingUrl(order.trackingUrl || '');
    setShipModalOpen(true);
  };

  const handleRecordShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingShipment(true);
    setError('');
    setSuccess('');

    try {
      await apiRequest(`/owner/orders/${selectedOrder.orderReference}/ship`, {
        method: 'POST',
        body: JSON.stringify({ courierName, trackingNumber, trackingUrl }),
      });

      setSuccess(`Shipment recorded for ${selectedOrder.orderReference}`);
      setShipModalOpen(false);
      fetchOrders();
    } catch (err: any) {
      setError(err.message || 'Failed to record shipment');
    } finally {
      setSavingShipment(false);
    }
  };

  const openEstimateModal = (order: any) => {
    setSelectedOrder(order);
    setEstimatedDeliveryDate(
      order.estimatedDeliveryDate ? order.estimatedDeliveryDate.substring(0, 10) : ''
    );
    setEstimatedDeliveryRange(order.estimatedDeliveryRange || '');
    setEstimateNotes(order.internalNotes || '');
    setEstimateModalOpen(true);
  };

  const handleSaveEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingEstimate(true);
    setError('');
    setSuccess('');

    try {
      await apiRequest(`/owner/orders/${selectedOrder.orderReference}/delivery-estimate`, {
        method: 'PATCH',
        body: JSON.stringify({
          estimatedDeliveryDate: estimatedDeliveryDate || undefined,
          estimatedDeliveryRange,
          internalNotes: estimateNotes,
        }),
      });

      setSuccess(`Delivery estimate saved for ${selectedOrder.orderReference}`);
      setEstimateModalOpen(false);
      fetchOrders();
    } catch (err: any) {
      setError(err.message || 'Failed to update delivery estimate');
    } finally {
      setSavingEstimate(false);
    }
  };

  const handleMarkDelivered = async (orderRef: string) => {
    if (!confirm(`Mark order ${orderRef} as DELIVERED to recipient?`)) return;
    try {
      await apiRequest(`/owner/orders/${orderRef}/deliver`, { method: 'POST' });
      setSuccess(`Order ${orderRef} marked as delivered.`);
      fetchOrders();
    } catch (err: any) {
      setError(err.message || 'Failed to mark delivered');
    }
  };

  const generateDraftForOrder = async (order: any, nextTemplate: TemplateType) => {
    setGeneratingDraft(true);
    setError('');
    try {
      const draft = await apiRequest(`/owner/orders/${order.orderReference}/whatsapp-draft`, {
        method: 'POST',
        body: JSON.stringify({
          templateType: nextTemplate,
          deliveryEstimate: order.estimatedDeliveryRange || undefined,
        }),
      });
      setDraftData(draft);
      setCustomDraftText(draft.messageBody || draft.message || '');

      const logsRes = await apiRequest(`/owner/orders/${order.orderReference}/communications`);
      setPastLogs(logsRes.logs || []);
    } catch (err: any) {
      setDraftData(null);
      setError(err.message || 'Failed to generate WhatsApp dispatch draft');
    } finally {
      setGeneratingDraft(false);
    }
  };

  const openWhatsAppModal = async (order: any) => {
    setSelectedOrder(order);
    setDraftData(null);
    setWhatsappModalOpen(true);

    const defaultTpl: TemplateType =
      order.fulfilmentStatus === 'delivered'
        ? 'delivery_follow_up'
        : order.trackingNumber
        ? 'tracking'
        : order.fulfilmentStatus === 'shipped'
        ? 'dispatch'
        : 'order_confirmation';

    setTemplateType(defaultTpl);
    await generateDraftForOrder(order, defaultTpl);
  };

  const handleTemplateChange = async (nextTpl: TemplateType) => {
    setTemplateType(nextTpl);
    if (selectedOrder) {
      await generateDraftForOrder(selectedOrder, nextTpl);
    }
  };

  const handleOpenWhatsAppChat = async () => {
    if (!draftData || !selectedOrder) return;
    const rawNumber = draftData.digitsOnly || (draftData.phone || draftData.recipientPhone || '').replace(/\D/g, '');
    const dynamicUrl = `https://wa.me/${rawNumber}?text=${encodeURIComponent(customDraftText)}`;
    window.open(dynamicUrl, '_blank');

    try {
      await apiRequest(`/owner/orders/${selectedOrder.orderReference}/whatsapp-mark-opened`, {
        method: 'POST',
        body: JSON.stringify({ logId: draftData.logId }),
      });
      const logsRes = await apiRequest(`/owner/orders/${selectedOrder.orderReference}/communications`);
      setPastLogs(logsRes.logs || []);
    } catch {
      // background logging failure does not interrupt chat open
    }
  };

  const handleMarkWhatsAppSent = async () => {
    if (!draftData || !selectedOrder) return;
    setMarkingAction(true);
    try {
      await apiRequest(`/owner/orders/${selectedOrder.orderReference}/whatsapp-mark-sent`, {
        method: 'POST',
        body: JSON.stringify({ logId: draftData.logId }),
      });
      setSuccess('WhatsApp notification logged as sent.');
      const logsRes = await apiRequest(`/owner/orders/${selectedOrder.orderReference}/communications`);
      setPastLogs(logsRes.logs || []);
    } catch (err: any) {
      setError(err.message || 'Failed to mark WhatsApp as sent');
    } finally {
      setMarkingAction(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-raw-accent"></span>
            <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
              LOGISTICS & DISPATCH
            </span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tighter text-raw-cream">
            DELIVERY & WHATSAPP
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1">
            Manage To Pack, Shipped, and Delivered orders, courier tracking, and WhatsApp dispatch updates.
          </p>
        </div>

        <label className="flex items-center gap-2 font-mono text-xs text-raw-cream cursor-pointer select-none px-3 py-2 bg-raw-surface border border-raw-border self-start">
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
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 bg-red-950/40 border border-raw-accent text-raw-accent font-mono text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500 text-emerald-400 font-mono text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs & Filters */}
      <div className="p-4 bg-raw-surface border border-raw-border space-y-3">
        <div className="flex flex-wrap gap-1 bg-raw-bg p-1 border border-raw-border w-full lg:w-fit font-mono text-xs">
          {[
            { label: 'ALL ORDERS', val: '' as DeliveryTab },
            { label: 'TO PACK (UNFULFILLED)', val: 'unfulfilled' as DeliveryTab },
            { label: 'SHIPPED', val: 'shipped' as DeliveryTab },
            { label: 'DELIVERED', val: 'delivered' as DeliveryTab },
          ].map((item) => (
            <button
              key={item.val || 'all'}
              onClick={() => {
                setFulfilmentTab(item.val);
                setPage(1);
              }}
              className={`px-3 py-1.5 font-bold uppercase transition-colors shrink-0 ${
                fulfilmentTab === item.val ? 'bg-raw-accent text-white' : 'text-raw-muted hover:text-raw-cream'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            fetchOrders();
          }}
          className="grid grid-cols-1 sm:grid-cols-4 gap-3 font-mono text-xs"
        >
          <div className="relative sm:col-span-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ref, customer, phone, tracking, or SKU..."
              className="w-full bg-raw-bg border border-raw-border pl-8 pr-3 py-2 text-xs text-raw-cream focus:border-raw-accent outline-none"
            />
            <Search className="w-3.5 h-3.5 text-raw-muted absolute left-2.5 top-2.5" />
          </div>
          <input
            type="text"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            placeholder="Filter city..."
            className="bg-raw-bg border border-raw-border px-3 py-2 text-xs text-raw-cream focus:border-raw-accent outline-none"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={courierFilter}
              onChange={(e) => setCourierFilter(e.target.value)}
              placeholder="Filter courier..."
              className="flex-1 bg-raw-bg border border-raw-border px-3 py-2 text-xs text-raw-cream focus:border-raw-accent outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-bold uppercase"
            >
              FILTER
            </button>
          </div>
        </form>
      </div>

      {/* Orders Fulfilment Table */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
          <span className="text-xs uppercase tracking-widest">LOADING DISPATCH ROSTER...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-raw-border bg-raw-surface p-8">
          <Truck className="w-10 h-10 text-raw-muted mx-auto mb-3 opacity-40" />
          <h3 className="font-display font-bold text-lg text-raw-cream uppercase">
            NO ORDERS IN THIS DELIVERY STAGE
          </h3>
          <p className="font-mono text-xs text-raw-muted mt-1 max-w-md mx-auto">
            No live customer orders match the selected fulfilment tab or search filters.
          </p>
        </div>
      ) : (
        <div className="bg-raw-surface border border-raw-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">ORDER REF</th>
                  <th className="py-3 px-4">RECIPIENT & PHONE</th>
                  <th className="py-3 px-4">DESTINATION & ITEMS</th>
                  <th className="py-3 px-4">PAYMENT / STAGE</th>
                  <th className="py-3 px-4">CARRIER & TRACKING</th>
                  <th className="py-3 px-4">ESTIMATE / DELIVERED</th>
                  <th className="py-3 px-4 text-right">DISPATCH ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-raw-border">
                {orders.map((o) => {
                  const stage = o.fulfilmentStatus || o.orderStatus || 'unfulfilled';
                  const recipientName = o.shippingAddress?.fullName || o.customerName || 'Customer';
                  const recipientPhone = o.shippingAddress?.phone || o.customerPhone || 'No phone';
                  return (
                    <tr key={o._id} className="hover:bg-raw-bg/50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-bold text-raw-accent block">{o.orderReference}</span>
                        {o.isDemoData && (
                          <span className="px-1.5 py-0.5 bg-zinc-800 text-zinc-300 text-[9px] uppercase">
                            DEMO
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-raw-cream">{recipientName}</div>
                        <div className="text-raw-muted text-[11px] font-mono flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-raw-accent" />
                          <span>{recipientPhone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-raw-muted max-w-xs">
                        <div className="truncate text-raw-cream">
                          {o.shippingAddress?.city}, {o.shippingAddress?.state} ({o.shippingAddress?.postalCode})
                        </div>
                        <div className="text-[10px] truncate">
                          {(o.items || []).map((it: any) => `${it.quantity}x ${it.title}`).join(', ')}
                        </div>
                      </td>
                      <td className="py-3 px-4 space-y-1">
                        <span
                          className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase border ${
                            stage === 'delivered'
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                              : stage === 'shipped'
                              ? 'bg-blue-950/60 text-blue-400 border-blue-800'
                              : 'bg-yellow-950/60 text-yellow-400 border-yellow-800'
                          }`}
                        >
                          {stage}
                        </span>
                        <span className="block text-[10px] uppercase text-raw-muted">
                          Pay: {o.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {o.trackingNumber ? (
                          <div>
                            <span className="font-bold text-raw-cream block">{o.courierName || 'Courier'}</span>
                            <span className="text-[11px] text-raw-muted font-mono block">{o.trackingNumber}</span>
                            {o.trackingUrl && (
                              <a
                                href={o.trackingUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] text-raw-accent hover:underline inline-flex items-center gap-1"
                              >
                                Track <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-raw-muted italic text-[11px]">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {o.deliveredAt ? (
                          <div className="text-emerald-400 text-[11px] font-bold">
                            Delivered {new Date(o.deliveredAt).toLocaleDateString('en-IN')}
                          </div>
                        ) : (
                          <div className="text-raw-cream">
                            {o.estimatedDeliveryRange ||
                              (o.estimatedDeliveryDate
                                ? new Date(o.estimatedDeliveryDate).toLocaleDateString('en-IN')
                                : 'Unscheduled')}
                          </div>
                        )}
                        <button
                          onClick={() => openEstimateModal(o)}
                          className="text-[10px] text-raw-accent hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <Edit2 className="w-2.5 h-2.5" />
                          <span>Set Estimate</span>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openWhatsAppModal(o)}
                            className="px-2.5 py-1 bg-emerald-950/40 border border-emerald-600 hover:bg-emerald-900/60 text-emerald-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
                          >
                            <MessageCircle className="w-3 h-3 text-emerald-400" />
                            <span>WHATSAPP</span>
                          </button>

                          {stage !== 'shipped' && stage !== 'delivered' && o.orderStatus !== 'cancelled' && (
                            <button
                              onClick={() => openShipModal(o)}
                              className="px-2.5 py-1 bg-raw-bg border border-raw-border hover:border-raw-cream text-raw-cream text-[10px] font-bold uppercase tracking-wider transition-colors"
                            >
                              DISPATCH
                            </button>
                          )}

                          {stage === 'shipped' && (
                            <button
                              onClick={() => handleMarkDelivered(o.orderReference)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              <span>DELIVER</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="p-4 border-t border-raw-border flex justify-between items-center font-mono text-xs">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 border border-raw-border text-raw-cream disabled:opacity-40"
              >
                PREVIOUS
              </button>
              <span className="text-raw-muted">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 border border-raw-border text-raw-cream disabled:opacity-40"
              >
                NEXT
              </button>
            </div>
          )}
        </div>
      )}

      {/* Record Shipment Modal */}
      {shipModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-raw-border flex items-center justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
                  FULFILMENT DISPATCH
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tighter text-raw-cream mt-0.5">
                  RECORD COURIER DISPATCH
                </h2>
              </div>
              <button onClick={() => setShipModalOpen(false)} className="text-raw-muted hover:text-raw-cream p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordShipment} className="p-6 space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Courier Carrier *
                </label>
                <input
                  type="text"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="e.g. Blue Dart, Delhivery, DTDC"
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Waybill / Tracking Number *
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Direct Tracking URL (Optional)
                </label>
                <input
                  type="url"
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div className="pt-4 border-t border-raw-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShipModalOpen(false)}
                  className="px-5 py-2.5 border border-raw-border hover:border-raw-cream text-raw-cream font-mono text-xs uppercase"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={savingShipment}
                  className="px-6 py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2"
                >
                  {savingShipment && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>CONFIRM SHIPMENT</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set Delivery Estimate Modal */}
      {estimateModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-raw-border flex items-center justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
                  DELIVERY SCHEDULE
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tighter text-raw-cream mt-0.5">
                  SET ESTIMATED DELIVERY
                </h2>
              </div>
              <button onClick={() => setEstimateModalOpen(false)} className="text-raw-muted hover:text-raw-cream p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEstimate} className="p-6 space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Target Delivery Date
                </label>
                <input
                  type="date"
                  value={estimatedDeliveryDate}
                  onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Estimated Delivery Window / Range
                </label>
                <input
                  type="text"
                  value={estimatedDeliveryRange}
                  onChange={(e) => setEstimatedDeliveryRange(e.target.value)}
                  placeholder="Enter confirmed courier window"
                  className="w-full bg-raw-bg border border-raw-border px-3 py-2.5 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                  Internal Logistics Notes
                </label>
                <textarea
                  value={estimateNotes}
                  onChange={(e) => setEstimateNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-raw-bg border border-raw-border p-3 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none resize-none"
                />
              </div>

              <div className="pt-4 border-t border-raw-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEstimateModalOpen(false)}
                  className="px-5 py-2.5 border border-raw-border hover:border-raw-cream text-raw-cream font-mono text-xs uppercase"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={savingEstimate}
                  className="px-6 py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2"
                >
                  {savingEstimate && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>SAVE ESTIMATE</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Communication Generator Modal */}
      {whatsappModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-raw-surface border border-raw-border w-full max-w-2xl my-8 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-raw-border flex items-center justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  WHATSAPP DISPATCH WORKSPACE
                </span>
                <h2 className="font-display font-black text-2xl uppercase tracking-tighter text-raw-cream mt-0.5">
                  {selectedOrder.orderReference} NOTIFICATION
                </h2>
              </div>
              <button onClick={() => setWhatsappModalOpen(false)} className="text-raw-muted hover:text-raw-cream p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-4">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-raw-muted mb-1.5">
                MESSAGE TEMPLATE
              </label>
              <select
                value={templateType}
                onChange={(e) => handleTemplateChange(e.target.value as TemplateType)}
                className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-xs font-mono text-raw-cream focus:border-emerald-500 outline-none"
              >
                <option value="order_confirmation">ORDER CONFIRMATION</option>
                <option value="dispatch">DISPATCH NOTIFICATION</option>
                <option value="tracking">TRACKING LINK UPDATE</option>
                <option value="estimated_delivery">ESTIMATED DELIVERY DATE (REQUIRES ESTIMATE)</option>
                <option value="delivery_follow_up">DELIVERY FOLLOW-UP</option>
              </select>
            </div>

            {generatingDraft ? (
              <div className="py-16 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                <span className="text-xs uppercase tracking-widest">GENERATING WHATSAPP DRAFT...</span>
              </div>
            ) : draftData ? (
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto font-mono text-xs">
                <div className="p-3 bg-raw-bg border border-raw-border flex items-center justify-between">
                  <div>
                    <span className="text-raw-muted text-[10px] uppercase block">
                      NORMALIZED RECIPIENT PHONE
                    </span>
                    <span className="font-bold text-raw-cream text-sm mt-0.5 block">
                      {draftData.phone || draftData.recipientPhone}
                    </span>
                  </div>
                  <span className="px-2 py-1 bg-emerald-950/60 text-emerald-400 border border-emerald-800 text-[10px] font-bold uppercase">
                    wa.me ready
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase text-raw-muted block font-bold">
                      MESSAGE PREVIEW (EDITABLE BEFORE OPENING)
                    </label>
                    <span className="text-[10px] text-raw-muted">{customDraftText.length} chars</span>
                  </div>
                  <textarea
                    value={customDraftText}
                    onChange={(e) => setCustomDraftText(e.target.value)}
                    rows={8}
                    className="w-full bg-raw-bg border border-raw-border p-3 text-xs font-mono text-raw-cream focus:border-emerald-500 outline-none resize-none leading-relaxed"
                  />
                </div>

                <div className="p-4 bg-emerald-950/20 border border-emerald-800/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-[11px] text-raw-muted">
                    Opens customer WhatsApp Web/App chat with your edited message.
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handleOpenWhatsAppChat}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>OPEN WHATSAPP</span>
                    </button>
                    <button
                      onClick={handleMarkWhatsAppSent}
                      disabled={markingAction}
                      className="px-3 py-2 bg-raw-bg border border-raw-border hover:border-raw-cream text-raw-cream font-bold text-xs uppercase tracking-wider flex items-center gap-1"
                    >
                      {markingAction && <Loader2 className="w-3 h-3 animate-spin" />}
                      <span>MARK SENT</span>
                    </button>
                  </div>
                </div>

                {/* Past Communication History */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase text-raw-muted block font-bold">
                    COMMUNICATIONS AUDIT TRAIL
                  </span>
                  <div className="border border-raw-border overflow-hidden">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="bg-raw-bg border-b border-raw-border text-raw-muted uppercase text-[9px]">
                        <tr>
                          <th className="py-2 px-3">CHANNEL</th>
                          <th className="py-2 px-3">STATUS</th>
                          <th className="py-2 px-3">DISPATCHER</th>
                          <th className="py-2 px-3">TIMESTAMP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-raw-border">
                        {pastLogs.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-4 text-center text-raw-muted">
                              No prior communications logged.
                            </td>
                          </tr>
                        ) : (
                          pastLogs.map((log) => (
                            <tr key={log._id} className="hover:bg-raw-bg/40">
                              <td className="py-2 px-3 uppercase text-raw-cream font-bold">{log.channel}</td>
                              <td className="py-2 px-3">
                                <span
                                  className={`px-1.5 py-0.5 text-[9px] font-bold uppercase border ${
                                    log.status === 'marked_sent'
                                      ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                                      : log.status === 'opened'
                                      ? 'bg-blue-950/60 text-blue-400 border-blue-800'
                                      : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                                  }`}
                                >
                                  {log.status}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-raw-muted">{log.actorEmail || 'System'}</td>
                              <td className="py-2 px-3 text-raw-muted">
                                {new Date(log.createdAt).toLocaleString('en-IN')}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 font-mono text-xs text-raw-muted">
                Select an eligible template or non-demo order to generate the WhatsApp message.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Package, MapPin, User, LogOut, ArrowRight, RotateCcw, Plus, Trash2, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { apiRequest, formatINR } from '../lib/api.js';
import { EditorialSectionTitle } from '../components/EditorialSectionTitle.js';

export const AccountPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'returns'>('orders');
  const [orders, setOrders] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Return modal state
  const [returnOrder, setReturnOrder] = useState<any | null>(null);
  const [returnReason, setReturnReason] = useState('size_fit');
  const [returnNotes, setReturnNotes] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);
  const [returnSuccess, setReturnSuccess] = useState(false);

  // Customer Support / Address Change modal state
  const [supportOrder, setSupportOrder] = useState<any | null>(null);
  const [supportType, setSupportType] = useState<'address_change' | 'cancellation' | 'size_exchange' | 'question'>('address_change');
  const [supportDescription, setSupportDescription] = useState('');
  const [proposedAddress, setProposedAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110001',
    country: 'India',
  });
  const [submittingSupport, setSubmittingSupport] = useState(false);
  const [supportSuccess, setSupportSuccess] = useState(false);

  // New address state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    addressLine1: '',
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110001',
    country: 'India',
    isDefault: false,
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    async function loadData() {
      try {
        const [ordersRes, addrRes] = await Promise.all([
          apiRequest<{ orders: any[] }>('/orders/customer'),
          apiRequest<{ addresses: any[] }>('/auth/addresses'),
        ]);
        setOrders(ordersRes.orders || []);
        setAddresses(addrRes.addresses || []);
      } catch (err) {
        console.error('Error loading account data:', err);
      } finally {
        setLoadingOrders(false);
      }
    }

    loadData();
  }, [user, navigate]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await apiRequest<{ address: any }>('/auth/addresses', {
        method: 'POST',
        body: JSON.stringify(newAddress),
      });
      setAddresses([data.address, ...addresses]);
      setShowAddressForm(false);
    } catch (err: any) {
      alert(err.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await apiRequest(`/auth/addresses/${id}`, { method: 'DELETE' });
      setAddresses(addresses.filter((a) => a._id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrder) return;
    setSubmittingReturn(true);
    try {
      const itemsToReturn = returnOrder.items.map((i: any) => ({
        variantId: i.variantId,
        quantity: i.quantity,
        reason: returnNotes || 'Size fit adjustment',
      }));

      await apiRequest('/orders/returns', {
        method: 'POST',
        body: JSON.stringify({
          orderReference: returnOrder.orderReference,
          customerEmail: user?.email,
          reasonCategory: returnReason,
          customerNotes: returnNotes,
          type: 'refund',
          items: itemsToReturn,
        }),
      });

      setReturnSuccess(true);
      setTimeout(() => {
        setReturnOrder(null);
        setReturnSuccess(false);
      }, 2000);
    } catch (err: any) {
      alert(err.message || 'Failed to create return request');
    } finally {
      setSubmittingReturn(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportOrder) return;
    setSubmittingSupport(true);
    try {
      await apiRequest(`/orders/${supportOrder.orderReference}/requests`, {
        method: 'POST',
        body: JSON.stringify({
          customerName: user?.name,
          customerEmail: user?.email,
          customerPhone: user?.phone || proposedAddress.phone,
          requestType: supportType,
          description: supportDescription,
          proposedAddress: supportType === 'address_change' ? proposedAddress : undefined,
        }),
      });

      setSupportSuccess(true);
      setTimeout(() => {
        setSupportOrder(null);
        setSupportSuccess(false);
        setSupportDescription('');
      }, 2500);
    } catch (err: any) {
      alert(err.message || 'Failed to submit support request');
    } finally {
      setSubmittingSupport(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-raw-bg pt-24 pb-20 px-4 md:px-8 text-raw-cream max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline border-b border-raw-border pb-6 mb-8 gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-raw-muted block mb-1">
            VERIFIED CLIENT PORTAL
          </span>
          <h1 className="font-display font-black text-4xl uppercase tracking-tight text-raw-cream">
            WELCOME, {user.name}
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1 uppercase">
            {user.email} · {user.isEmailVerified ? 'EMAIL VERIFIED' : 'PENDING VERIFICATION'}
          </p>
        </div>

        <button
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
          className="flex items-center gap-2 px-4 py-2 border border-raw-border text-raw-muted hover:text-raw-accent hover:border-raw-accent font-mono text-xs uppercase tracking-wider transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>SIGN OUT</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-raw-border mb-8 font-mono text-xs uppercase tracking-wider">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 flex items-center gap-2 border-b-2 font-bold transition-colors ${
            activeTab === 'orders'
              ? 'border-raw-accent text-raw-accent'
              : 'border-transparent text-raw-muted hover:text-raw-cream'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>ORDERS &amp; DISPATCHES ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('addresses')}
          className={`pb-3 px-4 flex items-center gap-2 border-b-2 font-bold transition-colors ${
            activeTab === 'addresses'
              ? 'border-raw-accent text-raw-accent'
              : 'border-transparent text-raw-muted hover:text-raw-cream'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>SAVED ATELIER ADDRESSES ({addresses.length})</span>
        </button>
      </div>

      {/* TAB 1: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {loadingOrders ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
            </div>
          ) : orders.length === 0 ? (
            <div className="py-20 text-center border border-raw-border bg-raw-surface p-8 space-y-4">
              <p className="font-mono text-xs uppercase tracking-widest text-raw-muted">
                NO ACQUISITIONS RECORDED YET.
              </p>
              <Link
                to="/shop"
                className="inline-block px-6 py-2.5 bg-raw-accent text-white font-mono text-xs uppercase tracking-wider hover:bg-raw-accentHover"
              >
                EXPLORE CATALOG
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord._id}
                className="p-6 bg-raw-surface border border-raw-border space-y-6 font-mono text-xs"
              >
                <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-raw-border/60 pb-4 gap-2">
                  <div>
                    <span className="font-bold text-sm text-raw-cream block uppercase">
                      REF: {ord.orderReference}
                    </span>
                    <span className="text-raw-muted text-[11px]">
                      PLACED ON {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 bg-raw-bg border border-raw-border text-raw-accent uppercase font-bold text-[10px]">
                      STATUS: {ord.orderStatus}
                    </span>
                    <span className="px-2.5 py-1 bg-raw-bg border border-raw-border text-green-400 uppercase font-bold text-[10px]">
                      {ord.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ord.items.map((it: any) => (
                    <div key={it.sku} className="flex gap-3 items-center bg-raw-bg p-3 border border-raw-border/40">
                      <div className="w-14 h-14 bg-raw-surface p-1 flex-shrink-0">
                        <img src={it.image} alt={it.title} className="w-full h-full object-contain" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-display font-bold text-xs uppercase text-raw-cream truncate">
                          {it.title}
                        </h4>
                        <span className="text-raw-muted text-[11px] block">
                          SIZE: {it.size} · QTY: {it.quantity}
                        </span>
                        <span className="font-bold text-raw-cream">
                          {formatINR(it.lineTotalPaise)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tracking & Return Action */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 border-t border-raw-border/50 gap-4">
                  <div>
                    {ord.trackingNumber ? (
                      <span className="text-raw-cream">
                        DISPATCHED VIA <strong className="text-raw-accent">{ord.courierName}</strong> · TRACKING: {ord.trackingNumber}
                      </span>
                    ) : (
                      <span className="text-raw-muted">PREPARING DISPATCH AT ATELIER</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
                    <button
                      onClick={() => {
                        setSupportOrder(ord);
                        setProposedAddress({
                          fullName: ord.shippingAddress?.fullName || user?.name || '',
                          phone: ord.shippingAddress?.phone || user?.phone || '',
                          addressLine1: ord.shippingAddress?.addressLine1 || '',
                          addressLine2: ord.shippingAddress?.addressLine2 || '',
                          landmark: ord.shippingAddress?.landmark || '',
                          city: ord.shippingAddress?.city || 'New Delhi',
                          state: ord.shippingAddress?.state || 'Delhi',
                          postalCode: ord.shippingAddress?.postalCode || '110001',
                          country: 'India',
                        });
                      }}
                      className="px-3 py-2 border border-raw-border bg-raw-bg hover:border-raw-accent text-raw-muted hover:text-raw-cream uppercase tracking-wider text-[11px] font-bold transition-colors"
                    >
                      SUPPORT / CHANGE ADDRESS
                    </button>
                    {['delivered', 'shipped'].includes(ord.orderStatus) && (
                      <button
                        onClick={() => setReturnOrder(ord)}
                        className="px-3 py-2 border border-raw-accent text-raw-accent hover:bg-raw-accent hover:text-white uppercase tracking-wider text-[11px] font-bold transition-colors flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>RETURN / EXCHANGE</span>
                      </button>
                    )}
                    <Link
                      to={`/order-confirmation/${ord.orderReference}`}
                      className="px-3 py-2 border border-raw-border bg-raw-bg text-raw-cream hover:border-raw-cream uppercase tracking-wider text-[11px]"
                    >
                      VIEW RECEIPT
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: Addresses */}
      {activeTab === 'addresses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <span className="font-mono text-xs uppercase tracking-widest text-raw-muted">
              SAVED SHIPPING LOCATIONS
            </span>
            <button
              onClick={() => setShowAddressForm(!showAddressForm)}
              className="px-4 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-mono text-xs uppercase tracking-wider flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ADD NEW ADDRESS</span>
            </button>
          </div>

          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="p-6 bg-raw-surface border border-raw-accent space-y-4 font-mono text-xs max-w-xl">
              <h3 className="font-display font-bold text-lg uppercase text-raw-cream">NEW ADDRESS</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <input
                    type="text"
                    required
                    placeholder="FULL NAME"
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                  />
                </div>
                <div>
                  <input
                    type="tel"
                    required
                    placeholder="PHONE NUMBER"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="PIN CODE"
                    value={newAddress.postalCode}
                    onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="text"
                    required
                    placeholder="STREET ADDRESS LINE"
                    value={newAddress.addressLine1}
                    onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="CITY"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="STATE"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2 bg-raw-accent text-white font-mono text-xs uppercase"
                >
                  SAVE ADDRESS
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="px-4 py-2 border border-raw-border text-raw-muted"
                >
                  CANCEL
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
            {addresses.map((a) => (
              <div key={a._id} className="p-5 bg-raw-surface border border-raw-border space-y-2 relative group">
                <button
                  onClick={() => handleDeleteAddress(a._id)}
                  className="absolute top-4 right-4 text-raw-muted hover:text-raw-accent"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <p className="font-bold text-raw-cream">{a.fullName}</p>
                <p className="text-raw-muted">{a.addressLine1}</p>
                <p className="text-raw-muted">{a.city}, {a.state} {a.postalCode}</p>
                <p className="text-raw-muted">PHONE: {a.phone}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Return Request Modal */}
      {returnOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border p-6 max-w-lg w-full space-y-4 font-mono text-xs">
            <h3 className="font-display font-bold text-xl uppercase text-raw-cream">
              REQUEST ATELIER RETURN / EXCHANGE
            </h3>
            <p className="text-raw-muted">
              ORDER REFERENCE: {returnOrder.orderReference}
            </p>

            {returnSuccess ? (
              <div className="p-6 text-center space-y-2 text-green-400">
                <Check className="w-8 h-8 mx-auto" />
                <p className="font-bold">RETURN INQUIRY SUBMITTED SUCCESSFULLY</p>
                <p className="text-raw-muted text-[11px]">
                  Our studio team will review your request within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReturnSubmit} className="space-y-4">
                <div>
                  <label className="block text-raw-muted uppercase mb-1">REASON CATEGORY</label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                  >
                    <option value="size_fit">SIZE / PROPORTION FIT</option>
                    <option value="damaged">DAMAGED IN TRANSIT</option>
                    <option value="defective">TEXTILE / STITCH DEFECT</option>
                    <option value="not_as_pictured">SHADE / COLOR DIFFERENCE</option>
                    <option value="other">OTHER ATELIER REASON</option>
                  </select>
                </div>

                <div>
                  <label className="block text-raw-muted uppercase mb-1">SPECIFIC NOTES</label>
                  <textarea
                    rows={3}
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                    placeholder="Provide details on requested exchange size or reason for return..."
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submittingReturn}
                    className="flex-1 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold uppercase tracking-wider"
                  >
                    {submittingReturn ? 'TRANSMITTING...' : 'SUBMIT RETURN REQUEST'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReturnOrder(null)}
                    className="px-6 py-3 border border-raw-border text-raw-muted"
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Customer Support & Address Change Modal */}
      {supportOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-raw-surface border border-raw-border max-w-xl w-full my-8 p-6 space-y-4 font-mono text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-raw-border pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase text-raw-accent font-bold block">
                  ORDER ASSISTANCE
                </span>
                <h3 className="font-display font-bold text-xl uppercase text-raw-cream">
                  REQUEST SUPPORT FOR {supportOrder.orderReference}
                </h3>
              </div>
              <button
                onClick={() => setSupportOrder(null)}
                className="text-raw-muted hover:text-raw-cream text-lg"
              >
                ✕
              </button>
            </div>

            {supportSuccess ? (
              <div className="py-8 text-center space-y-2 text-emerald-400">
                <Check className="w-10 h-10 mx-auto" />
                <p className="font-bold text-sm uppercase">PETITION RECORDED SUCCESSFULLY</p>
                <p className="text-raw-muted text-xs">
                  Your inquiry has been relayed to the atelier directors for prompt action.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSupportSubmit} className="space-y-4">
                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">
                    REQUEST TYPE *
                  </label>
                  <select
                    value={supportType}
                    onChange={(e) => setSupportType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream outline-none focus:border-raw-accent"
                  >
                    <option value="address_change">CHANGE DELIVERY ADDRESS (PRE-DISPATCH)</option>
                    <option value="cancellation">CANCEL ORDER (BEFORE SHIPMENT)</option>
                    <option value="size_exchange">SIZE EXCHANGE INQUIRY</option>
                    <option value="question">GENERAL QUESTION / SPECIAL INSTRUCTION</option>
                  </select>
                </div>

                {/* Proposed Address fields if address change */}
                {supportType === 'address_change' && (
                  <div className="p-4 bg-raw-bg border border-raw-border space-y-3">
                    <span className="text-raw-accent font-bold text-[10px] uppercase block">
                      PROPOSED NEW SHIPPING DESTINATION
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2">
                        <input
                          type="text"
                          required
                          placeholder="Recipient Full Name"
                          value={proposedAddress.fullName}
                          onChange={(e) =>
                            setProposedAddress({ ...proposedAddress, fullName: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-raw-surface border border-raw-border text-raw-cream text-xs"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="tel"
                          required
                          placeholder="Contact Phone (+91 ...)"
                          value={proposedAddress.phone}
                          onChange={(e) =>
                            setProposedAddress({ ...proposedAddress, phone: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-raw-surface border border-raw-border text-raw-cream text-xs"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="text"
                          required
                          placeholder="Street Address Line 1"
                          value={proposedAddress.addressLine1}
                          onChange={(e) =>
                            setProposedAddress({ ...proposedAddress, addressLine1: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-raw-surface border border-raw-border text-raw-cream text-xs"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="text"
                          placeholder="Landmark (Optional)"
                          value={proposedAddress.landmark}
                          onChange={(e) =>
                            setProposedAddress({ ...proposedAddress, landmark: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-raw-surface border border-raw-border text-raw-cream text-xs"
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          required
                          placeholder="City"
                          value={proposedAddress.city}
                          onChange={(e) =>
                            setProposedAddress({ ...proposedAddress, city: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-raw-surface border border-raw-border text-raw-cream text-xs"
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          required
                          placeholder="State"
                          value={proposedAddress.state}
                          onChange={(e) =>
                            setProposedAddress({ ...proposedAddress, state: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-raw-surface border border-raw-border text-raw-cream text-xs"
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          required
                          placeholder="Postal Code"
                          value={proposedAddress.postalCode}
                          onChange={(e) =>
                            setProposedAddress({ ...proposedAddress, postalCode: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-raw-surface border border-raw-border text-raw-cream text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-raw-muted uppercase text-[10px] mb-1">
                    EXPLANATION / DETAILS *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={supportDescription}
                    onChange={(e) => setSupportDescription(e.target.value)}
                    placeholder="Describe your request in detail..."
                    className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream outline-none focus:border-raw-accent resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submittingSupport}
                    className="flex-1 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                  >
                    {submittingSupport && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>SUBMIT INQUIRY</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupportOrder(null)}
                    className="px-6 py-3 border border-raw-border text-raw-muted hover:text-raw-cream"
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

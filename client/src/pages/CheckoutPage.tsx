import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Check,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  MapPin,
  Navigation,
  CreditCard,
  Truck,
  Building,
  Home,
  Briefcase,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { useAuth } from '../context/AuthContext.js';
import { apiRequest, formatINR } from '../lib/api.js';

export const CheckoutPage: React.FC = () => {
  const { cart, refreshCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geocodingLoading, setGeocodingLoading] = useState(false);
  const [geoSuccessNotice, setGeoSuccessNotice] = useState<string | null>(null);

  // Form State
  const [contact, setContact] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110001',
    country: 'India',
    label: 'home' as 'home' | 'work' | 'other',
    instructions: '',
    coordinates: undefined as { lat: number; lng: number } | undefined,
  });

  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'simulator' | 'cod' | 'razorpay'>('simulator');
  const [simulatedOutcome, setSimulatedOutcome] = useState<'success' | 'failure' | 'cancel'>('success');

  // Populate logged in user details if available
  useEffect(() => {
    if (user) {
      setContact((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-raw-bg pt-28 px-4 text-center">
        <h2 className="font-display font-bold text-2xl uppercase text-raw-cream mb-4">
          YOUR BAG IS EMPTY
        </h2>
        <Link to="/shop" className="text-raw-accent hover:underline font-mono text-xs">
          RETURN TO SHOP
        </Link>
      </div>
    );
  }

  // Geolocation Handler
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setGeocodingLoading(true);
    setError(null);
    setGeoSuccessNotice(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          const res = await apiRequest<{
            success: boolean;
            address: {
              line1: string;
              city: string;
              state: string;
              postalCode: string;
              country: string;
              formatted: string;
            };
          }>('/location/reverse-geocode', {
            method: 'POST',
            body: JSON.stringify({ lat, lng }),
          });

          if (res.success && res.address) {
            setAddress((prev) => ({
              ...prev,
              addressLine1: res.address.line1 || prev.addressLine1,
              city: res.address.city || prev.city,
              state: res.address.state || prev.state,
              postalCode: res.address.postalCode || prev.postalCode,
              country: res.address.country || 'India',
              coordinates: { lat, lng },
            }));
            setGeoSuccessNotice(
              `GPS location detected: ${res.address.formatted}. Please confirm or enter your flat/building number.`
            );
          } else {
            setError('Could not resolve your street address from GPS. Please fill manually.');
          }
        } catch (err: any) {
          setError(err.message || 'Reverse-geocoding service unavailable. Please enter address manually.');
        } finally {
          setGeocodingLoading(false);
        }
      },
      (geoError) => {
        setGeocodingLoading(false);
        setError(`Location access error: ${geoError.message}. Please enter address manually.`);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleSelectSavedAddress = (saved: any) => {
    setAddress({
      fullName: saved.name || contact.name,
      phone: saved.phone || contact.phone,
      addressLine1: saved.line1,
      addressLine2: saved.line2 || '',
      landmark: saved.landmark || '',
      city: saved.city,
      state: saved.state,
      postalCode: saved.postalCode,
      country: saved.country || 'India',
      label: saved.label || 'home',
      instructions: saved.instructions || '',
      coordinates: saved.coordinates,
    });
    setContact((prev) => ({
      ...prev,
      name: saved.name || prev.name,
      phone: saved.phone || prev.phone,
    }));
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      const orderPayload = {
        customerName: contact.name || address.fullName,
        customerEmail: contact.email,
        customerPhone: contact.phone || address.phone,
        shippingAddress: {
          fullName: address.fullName,
          phone: address.phone || contact.phone,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          landmark: address.landmark,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
          label: address.label,
          instructions: address.instructions,
          coordinates: address.coordinates,
        },
        deliveryOption,
        paymentMethod,
        notes: address.instructions,
      };

      // 1. Initiate order and reserve stock atomically
      const initResult = await apiRequest<{
        order: { orderReference: string };
        paymentAttempt: any;
        cartId: string;
      }>('/checkout/create', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });

      const orderRef = initResult.order.orderReference;

      if (paymentMethod === 'simulator') {
        // Run simulator outcome
        const simResult = await apiRequest<{ success: boolean; message: string; order: any }>(
          '/payments/simulate',
          {
            method: 'POST',
            body: JSON.stringify({
              orderReference: orderRef,
              outcome: simulatedOutcome,
              cartId: initResult.cartId,
            }),
          }
        );

        if (!simResult.success) {
          throw new Error(simResult.message || 'Payment simulation failed.');
        }

        await refreshCart();
        navigate(`/order-confirmation/${orderRef}`);
      } else if (paymentMethod === 'cod') {
        await refreshCart();
        navigate(`/order-confirmation/${orderRef}`);
      } else {
        // Razorpay integration
        alert('Razorpay payment gateway initialized in test environment.');
        await refreshCart();
        navigate(`/order-confirmation/${orderRef}`);
      }
    } catch (err: any) {
      setError(err.message || 'Checkout failed. Please review your details.');
    } finally {
      setLoading(false);
    }
  };

  // Delivery fee calculation
  const deliveryFeePaise =
    deliveryOption === 'express'
      ? 35000
      : cart.subtotalPaise >= 200000
      ? 0
      : 15000;

  const totalCalculatedPaise = cart.subtotalPaise - (cart.discountPaise || 0) + deliveryFeePaise;

  return (
    <div className="min-h-screen bg-raw-bg pt-20 pb-20 px-4 md:px-8 text-raw-cream max-w-6xl mx-auto">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-raw-muted hover:text-raw-accent transition-colors mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>BACK TO BAG</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Form (Cols 7) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Stepper Progress */}
          <div className="flex items-center border-b border-raw-border pb-4 font-mono text-xs uppercase tracking-wider">
            <button
              onClick={() => setStep(1)}
              className={step >= 1 ? 'text-raw-accent font-bold cursor-pointer' : 'text-raw-muted'}
            >
              01. SHIPPING
            </button>
            <span className="mx-3 text-raw-border">›</span>
            <button
              onClick={() => {
                if (contact.email && address.addressLine1 && contact.phone) setStep(2);
              }}
              className={step >= 2 ? 'text-raw-accent font-bold cursor-pointer' : 'text-raw-muted'}
            >
              02. DELIVERY
            </button>
            <span className="mx-3 text-raw-border">›</span>
            <span className={step >= 3 ? 'text-raw-accent font-bold' : 'text-raw-muted'}>
              03. REVIEW &amp; PAY
            </span>
          </div>

          {error && (
            <div className="p-4 bg-red-950/40 border border-raw-accent text-raw-accent font-mono text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {geoSuccessNotice && (
            <div className="p-4 bg-emerald-950/40 border border-emerald-500 text-emerald-400 font-mono text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{geoSuccessNotice}</span>
            </div>
          )}

          {/* STEP 1: Shipping Address & Contact */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-display font-bold text-2xl uppercase tracking-wider text-raw-cream">
                  CONTACT &amp; DELIVERY ADDRESS
                </h3>

                {/* GPS Current Location Button */}
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={geocodingLoading}
                  className="px-3 py-2 bg-raw-surface hover:bg-raw-bg border border-raw-border hover:border-raw-accent text-raw-cream font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                >
                  {geocodingLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-raw-accent" />
                  ) : (
                    <Navigation className="w-3.5 h-3.5 text-raw-accent" />
                  )}
                  <span>USE MY CURRENT LOCATION</span>
                </button>
              </div>

              {/* Saved Addresses for Authenticated Customers */}
              {user?.addresses && user.addresses.length > 0 && (
                <div className="p-4 bg-raw-surface border border-raw-border space-y-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-raw-muted font-bold block">
                    SAVED DESTINATIONS
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
                    {user.addresses.map((saved: any, idx: number) => (
                      <div
                        key={idx}
                        onClick={() => handleSelectSavedAddress(saved)}
                        className="p-3 bg-raw-bg border border-raw-border hover:border-raw-accent cursor-pointer transition-colors space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-raw-cream uppercase">{saved.label || 'Home'}</span>
                          <span className="text-[10px] text-raw-accent uppercase">SELECT</span>
                        </div>
                        <p className="text-raw-muted text-[11px] truncate">
                          {saved.line1}, {saved.city}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    FULL NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={contact.name}
                    onChange={(e) => {
                      setContact({ ...contact, name: e.target.value });
                      setAddress({ ...address, fullName: e.target.value });
                    }}
                    placeholder="Recipient's legal or preferred name"
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    type="email"
                    required
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="order-updates@domain.com"
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    TELEPHONE (MANDATORY FOR WHATSAPP/COURIER) *
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 bg-raw-bg border border-r-0 border-raw-border text-raw-muted text-xs font-mono font-bold">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={contact.phone.replace(/^\+91/, '').trim()}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const fullPhone = raw.startsWith('+') ? raw : `+91 ${raw}`;
                        setContact({ ...contact, phone: fullPhone });
                        setAddress({ ...address, phone: fullPhone });
                      }}
                      className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent font-bold"
                    />
                  </div>
                </div>

                {/* Address Label Pills */}
                <div className="sm:col-span-2">
                  <label className="block text-raw-muted uppercase tracking-wider mb-1.5">
                    ADDRESS LABEL
                  </label>
                  <div className="flex gap-2">
                    {(['home', 'work', 'other'] as const).map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setAddress({ ...address, label: lbl })}
                        className={`px-3 py-1.5 font-bold uppercase border transition-colors flex items-center gap-1.5 ${
                          address.label === lbl
                            ? 'bg-raw-accent text-white border-raw-accent'
                            : 'bg-raw-surface text-raw-muted border-raw-border hover:border-raw-cream'
                        }`}
                      >
                        {lbl === 'home' && <Home className="w-3 h-3" />}
                        {lbl === 'work' && <Briefcase className="w-3 h-3" />}
                        {lbl === 'other' && <Building className="w-3 h-3" />}
                        <span>{lbl}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    STREET ADDRESS LINE 1 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Apartment, suite, unit, building, street address"
                    value={address.addressLine1}
                    onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    ADDRESS LINE 2 (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    placeholder="Floor, wing, cross road"
                    value={address.addressLine2}
                    onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })}
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    LANDMARK (RECOMMENDED)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Opposite Metro Station, Behind City Mall"
                    value={address.landmark}
                    onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">CITY *</label>
                  <input
                    type="text"
                    required
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">STATE *</label>
                  <input
                    type="text"
                    required
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    POSTAL CODE (PIN) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="6-digit PIN code"
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent font-bold"
                  />
                </div>

                <div>
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">COUNTRY</label>
                  <input
                    type="text"
                    disabled
                    value="India"
                    className="w-full px-3 py-2.5 bg-raw-bg border border-raw-border text-raw-muted"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-raw-muted uppercase tracking-wider mb-1">
                    COURIER DELIVERY INSTRUCTIONS (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ring doorbell twice, Leave with society security desk"
                    value={address.instructions}
                    onChange={(e) => setAddress({ ...address, instructions: e.target.value })}
                    className="w-full px-3 py-2.5 bg-raw-surface border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!contact.email || !address.addressLine1 || !contact.phone || !address.postalCode) {
                    setError('Please complete all mandatory contact, phone, and destination fields.');
                    return;
                  }
                  setError(null);
                  setStep(2);
                }}
                className="w-full py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-sm tracking-widest uppercase transition-colors"
              >
                CONTINUE TO DELIVERY OPTIONS
              </button>
            </div>
          )}

          {/* STEP 2: Delivery Option */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in">
              <h3 className="font-display font-bold text-2xl uppercase tracking-wider text-raw-cream">
                SELECT DELIVERY OPTION
              </h3>

              <div className="space-y-3 font-mono text-xs">
                <label
                  onClick={() => setDeliveryOption('standard')}
                  className={`p-4 border flex items-center justify-between cursor-pointer transition-colors ${
                    deliveryOption === 'standard'
                      ? 'border-raw-accent bg-raw-accent/10'
                      : 'border-raw-border bg-raw-surface hover:border-raw-borderStrong'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="font-bold text-raw-cream block uppercase">
                      STANDARD ATELIER DELIVERY (3-5 BUSINESS DAYS)
                    </span>
                    <span className="text-raw-muted text-[11px]">
                      Complimentary on orders above ₹2,000
                    </span>
                  </div>
                  <span className="font-bold text-raw-cream">
                    {cart.subtotalPaise >= 200000 ? 'FREE' : '₹150'}
                  </span>
                </label>

                <label
                  onClick={() => setDeliveryOption('express')}
                  className={`p-4 border flex items-center justify-between cursor-pointer transition-colors ${
                    deliveryOption === 'express'
                      ? 'border-raw-accent bg-raw-accent/10'
                      : 'border-raw-border bg-raw-surface hover:border-raw-borderStrong'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="font-bold text-raw-cream block uppercase">
                      EXPRESS PRIORITY DISPATCH (1-2 BUSINESS DAYS)
                    </span>
                    <span className="text-raw-muted text-[11px]">
                      Dedicated fast-track carrier routing
                    </span>
                  </div>
                  <span className="font-bold text-raw-cream">₹350</span>
                </label>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 py-3.5 border border-raw-border text-raw-cream hover:border-raw-cream font-mono text-xs uppercase tracking-wider"
                >
                  PREVIOUS
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-2/3 py-3.5 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-sm tracking-widest uppercase transition-colors"
                >
                  CONTINUE TO ORDER REVIEW &amp; PAYMENT
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Order Review & Secure Payment */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in">
              <h3 className="font-display font-bold text-2xl uppercase tracking-wider text-raw-cream">
                ORDER REVIEW &amp; PAYMENT
              </h3>

              {/* Order Review Card */}
              <div className="p-5 bg-raw-surface border border-raw-border space-y-4 font-mono text-xs">
                <div className="border-b border-raw-border pb-3 flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider text-raw-cream flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-raw-accent" />
                    DESTINATION SNAPSHOT
                  </span>
                  <button
                    onClick={() => setStep(1)}
                    className="text-[10px] text-raw-accent hover:underline uppercase"
                  >
                    Edit
                  </button>
                </div>

                <div className="text-raw-cream/90 space-y-1 text-[11px]">
                  <p className="font-bold text-raw-cream text-xs">{address.fullName} ({address.label.toUpperCase()})</p>
                  <p>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</p>
                  {address.landmark && <p className="text-raw-muted italic">Near: {address.landmark}</p>}
                  <p>{address.city}, {address.state} - {address.postalCode}, India</p>
                  <p className="text-raw-accent font-bold mt-1">Phone: {contact.phone}</p>
                  {address.instructions && (
                    <p className="text-raw-muted text-[10px] pt-1">Note: "{address.instructions}"</p>
                  )}
                </div>

                <div className="border-t border-raw-border pt-3 flex items-center justify-between">
                  <span className="text-raw-muted text-[11px] uppercase">Service:</span>
                  <span className="font-bold text-raw-cream text-[11px]">
                    {deliveryOption === 'express' ? 'Express Priority (1-2 Days)' : 'Standard Delivery (3-5 Days)'}
                  </span>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-4 font-mono text-xs">
                <label className="block text-raw-muted uppercase tracking-wider font-bold">
                  PAYMENT SELECTION
                </label>

                {/* Development Simulator Option */}
                <div
                  onClick={() => setPaymentMethod('simulator')}
                  className={`p-4 border cursor-pointer transition-colors space-y-3 ${
                    paymentMethod === 'simulator'
                      ? 'border-raw-accent bg-raw-accent/10'
                      : 'border-raw-border bg-raw-surface hover:border-raw-borderStrong'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-raw-accent" />
                      <span className="font-bold text-raw-cream uppercase">
                        ATELIER SIMULATOR (DEV TEST MODE)
                      </span>
                    </div>
                    <span className="px-2 py-0.5 bg-raw-accent text-white text-[9px] font-bold uppercase">
                      Recommended
                    </span>
                  </div>
                  <p className="text-raw-muted text-[11px]">
                    Simulate real-time authorization without entering physical credit card or UPI details.
                  </p>

                  {paymentMethod === 'simulator' && (
                    <div className="pt-2 border-t border-raw-border/60">
                      <label className="block text-[10px] text-raw-muted uppercase mb-1">
                        Test Outcome Simulation:
                      </label>
                      <select
                        value={simulatedOutcome}
                        onChange={(e) => setSimulatedOutcome(e.target.value as any)}
                        className="w-full bg-raw-bg border border-raw-border px-3 py-2 text-raw-cream text-xs font-mono outline-none"
                      >
                        <option value="success">Payment Authorised &amp; Captured (Success)</option>
                        <option value="failure">Card Declined / Gateway Rejection</option>
                        <option value="cancel">Session Expired / User Cancelled</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Razorpay Gateway */}
                <div
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'razorpay'
                      ? 'border-raw-accent bg-raw-accent/10'
                      : 'border-raw-border bg-raw-surface hover:border-raw-borderStrong'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-raw-cream uppercase">
                      RAZORPAY (CARDS, UPI, NETBANKING)
                    </span>
                    <span className="text-raw-muted text-[10px]">Production Gateway</span>
                  </div>
                </div>

                {/* Cash on Delivery */}
                <div
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-raw-accent bg-raw-accent/10'
                      : 'border-raw-border bg-raw-surface hover:border-raw-borderStrong'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-raw-cream uppercase">
                      CASH ON DELIVERY (COD)
                    </span>
                    <span className="text-raw-muted text-[10px]">Pay on delivery</span>
                  </div>
                </div>
              </div>

              {/* Pay and Place Order Button */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-1/3 py-4 border border-raw-border text-raw-cream hover:border-raw-cream font-mono text-xs uppercase tracking-wider"
                >
                  PREVIOUS
                </button>
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="w-2/3 py-4 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-sm tracking-widest uppercase transition-colors flex items-center justify-center gap-2 shadow-xl shadow-raw-accent/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>COMMITTING ORDER...</span>
                    </>
                  ) : (
                    <span>CONFIRM &amp; PAY {formatINR(totalCalculatedPaise)}</span>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Summary Sidebar (Cols 5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-raw-surface border border-raw-border p-6 space-y-6">
            <h4 className="font-display font-bold text-lg uppercase tracking-wider text-raw-cream border-b border-raw-border pb-3">
              YOUR ATELIER BAG ({cart.items.length})
            </h4>

            {/* Cart Items List */}
            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {cart.items.map((item, index) => (
                <div key={index} className="flex gap-3 text-xs font-mono">
                  <div className="w-14 h-18 bg-[#121212] border border-raw-border shrink-0 overflow-hidden p-1">
                    {item.cutoutImage || item.image ? (
                      <img
                        src={item.cutoutImage || item.image}
                        alt={item.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[9px] text-raw-muted">
                        IMG
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-raw-cream truncate">{item.title}</p>
                    <p className="text-raw-muted text-[11px] mt-0.5">
                      Size: {item.size} • Color: {item.colorName}
                    </p>
                    <p className="text-raw-muted text-[11px]">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right font-bold text-raw-cream">
                    {formatINR(item.unitPricePaise * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Calculation Breakdown */}
            <div className="border-t border-raw-border pt-4 space-y-2 font-mono text-xs">
              <div className="flex justify-between text-raw-muted">
                <span>SUBTOTAL</span>
                <span className="text-raw-cream">{formatINR(cart.subtotalPaise)}</span>
              </div>

              {cart.discountPaise > 0 && (
                <div className="flex justify-between text-raw-accent">
                  <span>DISCOUNT</span>
                  <span>-{formatINR(cart.discountPaise)}</span>
                </div>
              )}

              <div className="flex justify-between text-raw-muted">
                <span>ESTIMATED DELIVERY</span>
                <span className="text-raw-cream">
                  {deliveryFeePaise === 0 ? 'COMPLIMENTARY' : formatINR(deliveryFeePaise)}
                </span>
              </div>

              <div className="flex justify-between text-raw-muted text-[11px]">
                <span>INCLUDED GST (12%)</span>
                <span>{formatINR(Math.round(cart.subtotalPaise * 0.12))}</span>
              </div>

              <div className="border-t border-raw-border pt-3 flex justify-between font-display font-black text-xl text-raw-cream">
                <span>TOTAL</span>
                <span className="text-raw-accent">{formatINR(totalCalculatedPaise)}</span>
              </div>
            </div>

            <div className="p-3 bg-raw-bg border border-raw-border text-[11px] font-mono text-raw-muted space-y-1">
              <div className="flex items-center gap-1.5 text-raw-cream font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-raw-accent" />
                <span>ATELIER GUARANTEE</span>
              </div>
              <p>
                Each garment undergoes manual quality inspection before sealing in protective editorial packaging.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

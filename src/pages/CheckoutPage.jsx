import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CreditCard,
  Info,
  Lock,
  ShieldCheck,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/format';
import { persistOrder } from '../lib/supabase';

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    cart,
    totals,
    appliedCoupon,
    applyCouponCode,
    removeCouponCode,
    clearCart,
  } = useStore();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    deliveryMethod: 'express',
    paymentMethod: 'razorpay_test',
  });

  const [errors, setErrors] = useState({});
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [razorpayModalOpen, setRazorpayModalOpen] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  const deliveryFee =
    cart.length === 0
      ? 0
      : form.deliveryMethod === 'express' && totals.subtotal < 10000
      ? 450
      : form.deliveryMethod === 'priority'
      ? 750
      : 0;

  const finalTotal = Math.max(0, totals.subtotal - totals.discount + deliveryFee);

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit phone number.';
    }
    if (!form.addressLine.trim()) nextErrors.addressLine = 'Street address is required.';
    if (!form.city.trim()) nextErrors.city = 'City is required.';
    if (!form.state.trim()) nextErrors.state = 'State is required.';
    if (!form.postalCode.trim() || !/^\d{6}$/.test(form.postalCode.trim())) {
      nextErrors.postalCode = 'Enter a 6-digit PIN code.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePlaceOrderSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setRazorpayModalOpen(true);
  };

  const completeSimulatedPayment = async (outcome = 'success') => {
    if (outcome === 'cancel') {
      setRazorpayModalOpen(false);
      return;
    }

    setProcessingPayment(true);
    await new Promise((r) => setTimeout(r, 900));

    const orderNumber = `KLR-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderRecord = {
      orderNumber,
      createdAt: new Date().toISOString(),
      paymentMode: 'Razorpay Test Mode (Simulated)',
      paymentStatus: 'Simulated Test Payment Completed',
      paymentMethod: form.paymentMethod,
      customer: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      },
      shipping: {
        addressLine: form.addressLine.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
        deliveryMethod: form.deliveryMethod,
      },
      items: cart,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingFee: deliveryFee,
      total: finalTotal,
      coupon: appliedCoupon?.code || null,
    };

    await persistOrder(orderRecord);
    clearCart();
    setProcessingPayment(false);
    setRazorpayModalOpen(false);
    navigate('/order-confirmation', { state: { order: orderRecord } });
  };

  const handleCoupon = (e) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    if (!res.ok) {
      setCouponMsg(res.message);
    } else {
      setCouponMsg('');
      setCouponInput('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-serif text-4xl text-[#171717]">Your Shopping Bag Is Empty</h1>
        <p className="text-sm text-[#5A554E] max-w-md mx-auto">
          Add an eyewear frame to your bag before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em]"
        >
          <ArrowLeft className="w-4 h-4" /> Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F1E9] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#111111]/15 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6E5432]">
              KLARA Atelier Dispatch
            </p>
            <h1 className="font-serif text-4xl text-[#111111] mt-1">Checkout</h1>
          </div>
          <Link
            to="/shop"
            className="text-xs font-medium uppercase tracking-[0.18em] text-[#3E3A35] hover:text-[#111111] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
          </Link>
        </div>

        {/* Honest Test Mode Notice */}
        <div className="mb-8 p-4 bg-[#FFFFFF] border border-[#6E5432]/45 flex items-start gap-3 text-xs text-[#3E3A35]">
          <Info className="w-4 h-4 text-[#6E5432] shrink-0 mt-0.5" />
          <p>
            <strong className="text-[#111111]">Razorpay Test Mode Notice:</strong> This checkout demonstrates the end-to-end
            KLARA purchase flow in simulated test mode. No real financial transaction or charge is
            processed.
          </p>
        </div>

        <form
          onSubmit={handlePlaceOrderSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          {/* Left: Form Details */}
          <div className="lg:col-span-7 space-y-8">
            {/* Customer Information */}
            <section className="bg-[#FFFFFF] border border-[#171717]/10 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#171717]">1. Client Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#5A554E] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Ananya Sharma"
                    className="w-full px-3.5 py-3 bg-[#F5F1E9] border border-[#171717]/15 text-sm focus:outline-none focus:border-[#B69A72]"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-[#9e3f35] mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#5A554E] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="ananya@example.com"
                    className="w-full px-3.5 py-3 bg-[#F5F1E9] border border-[#171717]/15 text-sm focus:outline-none focus:border-[#B69A72]"
                  />
                  {errors.email && <p className="text-xs text-[#9e3f35] mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#5A554E] mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-3 bg-[#F5F1E9] border border-[#171717]/15 text-sm focus:outline-none focus:border-[#B69A72]"
                  />
                  {errors.phone && <p className="text-xs text-[#9e3f35] mt-1">{errors.phone}</p>}
                </div>
              </div>
            </section>

            {/* Shipping Address */}
            <section className="bg-[#FFFFFF] border border-[#171717]/10 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#171717]">2. Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#5A554E] mb-1.5">
                    Street Address & Apartment
                  </label>
                  <input
                    type="text"
                    value={form.addressLine}
                    onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                    placeholder="14 Lavelle Road, Indiranagar"
                    className="w-full px-3.5 py-3 bg-[#F5F1E9] border border-[#171717]/15 text-sm focus:outline-none focus:border-[#B69A72]"
                  />
                  {errors.addressLine && (
                    <p className="text-xs text-[#9e3f35] mt-1">{errors.addressLine}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#5A554E] mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Bengaluru"
                    className="w-full px-3.5 py-3 bg-[#F5F1E9] border border-[#171717]/15 text-sm focus:outline-none focus:border-[#B69A72]"
                  />
                  {errors.city && <p className="text-xs text-[#9e3f35] mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#5A554E] mb-1.5">
                    State
                  </label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="Karnataka"
                    className="w-full px-3.5 py-3 bg-[#F5F1E9] border border-[#171717]/15 text-sm focus:outline-none focus:border-[#B69A72]"
                  />
                  {errors.state && <p className="text-xs text-[#9e3f35] mt-1">{errors.state}</p>}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#5A554E] mb-1.5">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    placeholder="560001"
                    className="w-full px-3.5 py-3 bg-[#F5F1E9] border border-[#171717]/15 text-sm font-mono focus:outline-none focus:border-[#B69A72]"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-[#9e3f35] mt-1">{errors.postalCode}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Delivery & Payment */}
            <section className="bg-[#FFFFFF] border border-[#171717]/10 p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <h2 className="font-serif text-2xl text-[#171717]">3. Delivery & Payment</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`p-4 border cursor-pointer transition-colors flex items-start gap-3 ${
                      form.deliveryMethod === 'express'
                        ? 'border-[#171717] bg-[#F5F1E9]'
                        : 'border-[#171717]/15'
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      checked={form.deliveryMethod === 'express'}
                      onChange={() => setForm({ ...form, deliveryMethod: 'express' })}
                      className="mt-1 accent-[#171717]"
                    />
                    <div className="text-xs space-y-1">
                      <p className="font-medium text-[#171717] flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-[#B69A72]" /> Express Insured (2–4 Days)
                      </p>
                      <p className="text-[#5A554E]">
                        {totals.subtotal >= 10000 ? 'Complimentary' : formatINR(450)}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`p-4 border cursor-pointer transition-colors flex items-start gap-3 ${
                      form.deliveryMethod === 'priority'
                        ? 'border-[#171717] bg-[#F5F1E9]'
                        : 'border-[#171717]/15'
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      checked={form.deliveryMethod === 'priority'}
                      onChange={() => setForm({ ...form, deliveryMethod: 'priority' })}
                      className="mt-1 accent-[#171717]"
                    />
                    <div className="text-xs space-y-1">
                      <p className="font-medium text-[#171717]">White-Glove Courier (24–48h)</p>
                      <p className="text-[#5A554E]">{formatINR(750)}</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#171717]/10">
                <p className="text-xs uppercase tracking-[0.16em] text-[#5A554E]">
                  Payment Method (Test Mode)
                </p>
                <div className="space-y-2.5">
                  {[
                    {
                      id: 'razorpay_test',
                      label: 'Razorpay Test Gateway (Card / Netbanking)',
                      note: 'Simulated test mode dialog',
                    },
                    {
                      id: 'upi_test',
                      label: 'UPI Test Flow (Simulated)',
                      note: 'Instant demo verification',
                    },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`p-4 border cursor-pointer flex items-center justify-between gap-3 ${
                        form.paymentMethod === opt.id
                          ? 'border-[#171717] bg-[#F5F1E9]'
                          : 'border-[#171717]/15'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={form.paymentMethod === opt.id}
                          onChange={() => setForm({ ...form, paymentMethod: opt.id })}
                          className="accent-[#171717]"
                        />
                        <div>
                          <p className="text-xs sm:text-sm font-medium text-[#171717]">
                            {opt.label}
                          </p>
                          <p className="text-[11px] text-[#5A554E]">{opt.note}</p>
                        </div>
                      </div>
                      <CreditCard className="w-4 h-4 text-[#B69A72] shrink-0" />
                    </label>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FFFFFF] border border-[#171717]/10 p-6 sm:p-8 space-y-6">
            <h2 className="font-serif text-2xl text-[#171717] border-b border-[#171717]/10 pb-4">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantName}`}
                  className="flex gap-3.5 items-center"
                >
                  <div className="w-16 h-16 bg-[#EBE5D9] shrink-0 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-lg text-[#171717] truncate">{item.name}</p>
                    <p className="text-xs text-[#5A554E]">
                      {item.variantName} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-medium tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between px-3 py-2 bg-[#F5F1E9] border border-[#B69A72]/40 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#B69A72]" />
                  <strong>{appliedCoupon.code}</strong>
                </span>
                <button
                  type="button"
                  onClick={removeCouponCode}
                  className="underline text-[#5A554E] hover:text-[#171717]"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      setCouponMsg('');
                    }}
                    placeholder="Promo code (KLARA10)"
                    className="flex-1 px-3 py-2 bg-[#F5F1E9] border border-[#171717]/15 text-xs focus:outline-none focus:border-[#B69A72]"
                  />
                  <button
                    type="button"
                    onClick={handleCoupon}
                    className="px-4 py-2 border border-[#171717] text-[11px] uppercase tracking-[0.16em]"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && <p className="text-[11px] text-[#9e3f35]">{couponMsg}</p>}
              </div>
            )}

            <div className="space-y-2 pt-3 border-t border-[#171717]/10 text-sm">
              <div className="flex justify-between text-[#5A554E]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#9B7F58]">
                  <span>Privilege Discount</span>
                  <span className="tabular-nums">−{formatINR(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A554E]">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'Complimentary' : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#171717]/10 text-base font-medium text-[#171717]">
                <span>Total (Incl. GST)</span>
                <span className="tabular-nums">{formatINR(finalTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 px-6 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.2em] hover:bg-[#2b2b2b] transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5 text-[#B69A72]" /> Continue to Test Payment
            </button>

            <p className="text-[11px] text-[#5A554E] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B69A72]" /> Simulated Test Gateway · No
              Real Charge
            </p>
          </aside>
        </form>
      </div>

      {/* Simulated Razorpay Test Mode Dialog */}
      <AnimatePresence>
        {razorpayModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !processingPayment && setRazorpayModalOpen(false)}
              className="fixed inset-0 bg-[#171717]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-md bg-[#FFFFFF] border border-[#171717]/15 shadow-2xl overflow-hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Razorpay Test Mode Payment Simulation"
            >
              <div className="bg-[#171717] text-[#F5F1E9] p-5 flex items-center justify-between">
                <div>
                  <span className="inline-block px-2 py-0.5 bg-[#B69A72] text-[#171717] text-[10px] uppercase tracking-[0.18em] font-medium mb-1">
                    Razorpay Test Mode
                  </span>
                  <h3 className="font-serif text-2xl">KLARA Optical Atelier</h3>
                </div>
                {!processingPayment && (
                  <button
                    type="button"
                    onClick={() => setRazorpayModalOpen(false)}
                    className="p-1 text-[#D9D3C8] hover:text-[#F5F1E9]"
                    aria-label="Close payment window"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="p-6 space-y-5">
                <div className="flex justify-between items-baseline border-b border-[#171717]/10 pb-4">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#5A554E]">
                    Demo Order Amount
                  </span>
                  <span className="font-serif text-3xl text-[#171717] tabular-nums">
                    {formatINR(finalTotal)}
                  </span>
                </div>

                <div className="p-3.5 bg-[#F5F1E9] border border-[#171717]/10 text-xs text-[#5A554E] space-y-1">
                  <p className="font-medium text-[#171717]">Simulated Payment Demonstration</p>
                  <p>
                    No real card, UPI, or bank account is billed. Confirming below records a
                    demonstration test order for {form.fullName}.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    disabled={processingPayment}
                    onClick={() => completeSimulatedPayment('success')}
                    className="w-full py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em] hover:bg-[#2b2b2b] disabled:opacity-60 transition-colors"
                  >
                    {processingPayment
                      ? 'Confirming Test Order...'
                      : 'Simulate Successful Test Payment'}
                  </button>
                  <button
                    type="button"
                    disabled={processingPayment}
                    onClick={() => completeSimulatedPayment('cancel')}
                    className="w-full py-2.5 border border-[#171717]/20 text-xs uppercase tracking-[0.16em] text-[#5A554E] hover:text-[#171717]"
                  >
                    Cancel & Return
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

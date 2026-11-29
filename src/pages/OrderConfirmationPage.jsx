import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { formatINR } from '../lib/format';

export function OrderConfirmationPage() {
  const { state } = useLocation();
  const storedOrders = JSON.parse(localStorage.getItem('klara_orders') || '[]');
  const order = state?.order || storedOrders[0];

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-serif text-4xl text-[#171717]">No Recent Demonstration Order</h1>
        <p className="text-sm text-[#5A554E]">
          Explore the KLARA catalog to test our virtual try-on and checkout flow.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em]"
        >
          Browse Collection <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F1E9] min-h-screen py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="bg-[#FFFFFF] border border-[#171717]/10 p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-4 border-b border-[#111111]/15 pb-6">
            <CheckCircle2 className="w-8 h-8 text-[#6E5432] shrink-0 mt-1" strokeWidth={1.6} />
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6E5432]">
                Demonstration Order Recorded
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#111111]">
                Thank You, {order.customer.fullName}
              </h1>
              <p className="text-xs font-mono text-[#3E3A35]">
                Reference: {order.orderNumber} · {order.paymentMode}
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#F5F1E9] border border-[#6E5432]/40 flex items-start gap-2.5 text-xs text-[#3E3A35]">
            <Info className="w-4 h-4 text-[#6E5432] shrink-0 mt-0.5" />
            <p>
              This is a simulated demonstration order created in Razorpay Test Mode. No real payment
              was processed and no physical shipment will be dispatched.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-1">
              <p className="uppercase tracking-[0.18em] text-[#5A554E]">Client Contact</p>
              <p className="text-sm text-[#171717] font-medium">{order.customer.fullName}</p>
              <p className="text-[#5A554E]">{order.customer.email}</p>
              <p className="text-[#5A554E]">{order.customer.phone}</p>
            </div>
            <div className="space-y-1">
              <p className="uppercase tracking-[0.18em] text-[#5A554E]">Shipping Destination</p>
              <p className="text-sm text-[#171717]">{order.shipping.addressLine}</p>
              <p className="text-[#5A554E]">
                {order.shipping.city}, {order.shipping.state} — {order.shipping.postalCode}
              </p>
            </div>
          </div>

          <div className="border-t border-[#171717]/10 pt-5 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#5A554E]">Items Reserved</p>
            {order.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantName}`}
                className="flex items-center justify-between gap-4 text-sm"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 object-cover bg-[#EBE5D9]"
                  />
                  <div>
                    <p className="font-serif text-lg text-[#171717]">{item.name}</p>
                    <p className="text-xs text-[#5A554E]">
                      {item.variantName} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-medium tabular-nums">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#171717]/10 pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#5A554E]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatINR(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#9B7F58]">
                <span>Discount ({order.coupon})</span>
                <span className="tabular-nums">−{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5A554E]">
              <span>Delivery</span>
              <span className="tabular-nums">
                {order.shippingFee === 0 ? 'Complimentary' : formatINR(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#171717]/10 font-medium text-base text-[#171717]">
              <span>Simulated Total</span>
              <span className="tabular-nums">{formatINR(order.total)}</span>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="px-7 py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em] hover:bg-[#2b2b2b] transition-colors inline-flex items-center gap-2"
            >
              Continue Exploring <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="px-7 py-3.5 border border-[#171717]/20 text-[#171717] text-xs uppercase tracking-[0.18em] hover:border-[#171717]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

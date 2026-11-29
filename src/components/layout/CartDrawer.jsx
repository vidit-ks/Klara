import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PRODUCTS } from '../../data/products';
import { formatINR } from '../../lib/format';

export function CartDrawer() {
  const {
    cart,
    totals,
    appliedCoupon,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQuantity,
    changeCartVariant,
    applyCouponCode,
    removeCouponCode,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    if (!res.ok) {
      setCouponError(res.message);
    } else {
      setCouponError('');
      setCouponInput('');
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-[#171717]/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#F5F1E9] z-10 flex flex-col border-l border-[#171717]/10 shadow-2xl"
            aria-label="Shopping Bag"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#171717]/10 flex items-center justify-between bg-[#F5F1E9]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#B69A72]" strokeWidth={1.6} />
                <h2 className="font-serif text-2xl text-[#171717]">
                  Your Bag <span className="text-base text-[#5A554E]">({totals.itemCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-2 -mr-2 text-[#171717] hover:text-[#B69A72] rounded-full transition-colors"
                aria-label="Close shopping bag"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#EBE5D9] flex items-center justify-center text-[#5A554E]">
                    <ShoppingBag className="w-6 h-6" strokeWidth={1.4} />
                  </div>
                  <div className="space-y-1.5 max-w-xs">
                    <h3 className="font-serif text-2xl text-[#171717]">Your bag is empty</h3>
                    <p className="text-sm text-[#5A554E] leading-relaxed">
                      Explore our handcrafted sunglasses and optical frames to begin your fitting.
                    </p>
                  </div>
                  <Link
                    to="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-2 inline-flex items-center gap-2 px-6 py-3 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em] hover:bg-[#2b2b2b] transition-colors"
                  >
                    Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                cart.map((item) => {
                  const fullProduct = PRODUCTS.find((p) => p.id === item.productId);
                  return (
                    <div
                      key={`${item.productId}-${item.variantName}`}
                      className="flex gap-4 pb-5 border-b border-[#171717]/10"
                    >
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="w-24 h-24 bg-[#EBE5D9] shrink-0 overflow-hidden"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${item.slug}`}
                              onClick={() => setIsCartOpen(false)}
                              className="font-serif text-lg text-[#171717] hover:text-[#B69A72] transition-colors truncate"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.variantName)}
                              className="text-[#5A554E] hover:text-[#171717] p-1 -mr-1 transition-colors"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                            </button>
                          </div>

                          {/* Variant Switcher */}
                          {fullProduct && fullProduct.variants.length > 1 ? (
                            <div className="mt-1 flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-[#171717]/20 shrink-0"
                                style={{ backgroundColor: item.swatch }}
                              />
                              <select
                                value={item.variantName}
                                onChange={(e) =>
                                  changeCartVariant(
                                    item.productId,
                                    item.variantName,
                                    e.target.value
                                  )
                                }
                                aria-label={`Select color variant for ${item.name}`}
                                className="text-xs text-[#5A554E] bg-transparent border-b border-[#171717]/15 py-0.5 pr-3 focus:outline-none focus:border-[#B69A72]"
                              >
                                {fullProduct.variants.map((v) => (
                                  <option key={v.name} value={v.name}>
                                    {v.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <p className="text-xs text-[#5A554E] mt-0.5">{item.variantName}</p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-[#171717]/20 bg-white/60">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(
                                  item.productId,
                                  item.variantName,
                                  item.quantity - 1
                                )
                              }
                              className="w-7 h-7 flex items-center justify-center text-[#171717] hover:bg-[#EBE5D9] transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(
                                  item.productId,
                                  item.variantName,
                                  item.quantity + 1
                                )
                              }
                              className="w-7 h-7 flex items-center justify-center text-[#171717] hover:bg-[#EBE5D9] transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-medium text-[#171717] tabular-nums">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Totals + Coupon */}
            {cart.length > 0 && (
              <div className="p-6 bg-[#FFFFFF] border-t border-[#171717]/10 space-y-4">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3 py-2 bg-[#F5F1E9] border border-[#B69A72]/40 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#171717]">
                      <Tag className="w-3.5 h-3.5 text-[#B69A72]" />
                      <strong>{appliedCoupon.code}</strong> · {appliedCoupon.label}
                    </span>
                    <button
                      type="button"
                      onClick={removeCouponCode}
                      className="text-[#5A554E] underline hover:text-[#171717]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCouponSubmit} className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          setCouponError('');
                        }}
                        placeholder="Promo code (e.g. KLARA10)"
                        aria-label="Promotional coupon code"
                        className="flex-1 px-3 py-2 text-xs bg-[#F5F1E9] border border-[#171717]/15 focus:outline-none focus:border-[#B69A72]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 border border-[#171717] text-[11px] uppercase tracking-[0.16em] text-[#171717] hover:bg-[#171717] hover:text-[#F5F1E9] transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-[#9e3f35]">{couponError}</p>}
                  </form>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5A554E]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between text-[#9B7F58]">
                      <span>Atelier Privilege</span>
                      <span className="tabular-nums">−{formatINR(totals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5A554E]">
                    <span>Express Insured Delivery</span>
                    <span className="tabular-nums">
                      {totals.shipping === 0 ? 'Complimentary' : formatINR(totals.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#171717]/10 text-base font-medium text-[#171717]">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">{formatINR(totals.total)}</span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-3.5 px-6 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-[#2b2b2b] transition-colors"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

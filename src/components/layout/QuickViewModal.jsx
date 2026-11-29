import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Camera, Heart, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDimensions, formatINR } from '../../lib/format';

export function QuickViewModal() {
  const {
    quickViewProduct,
    quickViewVariant,
    setQuickViewProduct,
    addToCart,
    wishlist,
    toggleWishlist,
  } = useStore();

  const [variantSelection, setVariantSelection] = useState({ key: null, idx: 0 });
  const modalKey = quickViewProduct ? `${quickViewProduct.id}:${quickViewVariant || ''}` : null;
  const defaultIdx = quickViewProduct && quickViewVariant
    ? Math.max(0, quickViewProduct.variants.findIndex((v) => v.name === quickViewVariant))
    : 0;
  const selectedVariantIdx =
    variantSelection.key === modalKey ? variantSelection.idx : defaultIdx;

  if (!quickViewProduct) return null;

  const activeVariant = quickViewProduct.variants[selectedVariantIdx] || quickViewProduct.variants[0];
  const isSaved = wishlist.includes(quickViewProduct.id);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setQuickViewProduct(null)}
          className="fixed inset-0 bg-[#111111]/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-4xl bg-[#F5F1E9] border border-[#111111]/25 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view for ${quickViewProduct.name}`}
        >
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#FFFFFF]/95 border border-[#111111]/25 flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-[#F5F1E9] transition-colors shadow-xs"
            aria-label="Close quick view"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left Image */}
          <div className="bg-[#E6DFD2] aspect-square md:aspect-auto md:h-full relative overflow-hidden">
            <img
              src={activeVariant.image || quickViewProduct.images[0]}
              alt={`${quickViewProduct.name} in ${activeVariant.name}`}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-4 left-4 px-3 py-1 bg-[#FFFFFF]/95 border border-[#111111]/15 text-[10px] font-medium uppercase tracking-[0.2em] text-[#111111]">
              {quickViewProduct.category}
            </span>
          </div>

          {/* Right Info */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#6E5432]">
                  {quickViewProduct.shape} · {quickViewProduct.material}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-4">
                  <h2 className="font-serif text-3xl text-[#111111]">
                    {quickViewProduct.name}
                  </h2>
                  <span className="text-lg font-semibold text-[#111111] tabular-nums">
                    {formatINR(quickViewProduct.price)}
                  </span>
                </div>
                <p className="text-sm text-[#3E3A35] mt-0.5">{quickViewProduct.subtitle}</p>
              </div>

              <p className="text-sm text-[#111111]/90 leading-relaxed">
                {quickViewProduct.description}
              </p>

              {/* Color Swatches */}
              <div className="space-y-2 pt-1">
                <p className="text-xs uppercase tracking-[0.16em] text-[#3E3A35]">
                  Finish: <strong className="text-[#111111]">{activeVariant.name}</strong>
                </p>
                <div className="flex items-center gap-2.5">
                  {quickViewProduct.variants.map((variant, idx) => (
                    <button
                      key={variant.name}
                      type="button"
                      onClick={() =>
                        setVariantSelection({ key: modalKey, idx })
                      }
                      aria-pressed={idx === selectedVariantIdx}
                      className={`w-7 h-7 rounded-full border transition-all flex items-center justify-center ${
                        idx === selectedVariantIdx
                          ? 'border-[#111111] scale-110 ring-2 ring-[#B69A72]'
                          : 'border-[#111111]/35 hover:scale-105'
                      }`}
                      style={{ backgroundColor: variant.swatch }}
                      aria-label={`Select ${variant.name}`}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#111111]/15 text-xs text-[#3E3A35] space-y-1">
                <p>
                  <span className="uppercase tracking-[0.14em] font-medium text-[#111111]">Optics:</span>{' '}
                  {quickViewProduct.lensType}
                </p>
                <p className="font-mono text-[11px] text-[#111111]">
                  {formatDimensions(quickViewProduct.dimensions)}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(quickViewProduct, activeVariant.name, 1, true);
                    setQuickViewProduct(null);
                  }}
                  className="flex-1 py-3.5 px-5 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#2a2a2a] transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct)}
                  className={`px-4 border transition-colors flex items-center justify-center ${
                    isSaved
                      ? 'border-[#6E5432] bg-[#B69A72]/20 text-[#111111]'
                      : 'border-[#111111]/30 bg-[#FFFFFF] text-[#111111] hover:border-[#111111]'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className="w-4 h-4" fill={isSaved ? '#B69A72' : 'none'} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to={`/virtual-try-on?product=${quickViewProduct.slug}&variant=${encodeURIComponent(
                    activeVariant.name
                  )}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="py-2.5 px-4 bg-[#FFFFFF] border border-[#111111]/30 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] hover:bg-[#111111] hover:text-[#F5F1E9] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Camera className="w-3.5 h-3.5 text-[#B69A72]" /> Try On
                </Link>
                <Link
                  to={`/product/${quickViewProduct.slug}?variant=${encodeURIComponent(
                    activeVariant.name
                  )}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="py-2.5 px-4 bg-[#FFFFFF] border border-[#111111]/30 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] hover:bg-[#111111] hover:text-[#F5F1E9] flex items-center justify-center gap-1.5 transition-colors"
                >
                  Full Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

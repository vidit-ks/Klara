import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Camera, Heart, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDimensions, formatINR } from '../../lib/format';

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    wishlist,
    toggleWishlist,
  } = useStore();

  const [variantSelection, setVariantSelection] = useState({ id: null, idx: 0 });
  const selectedVariantIdx =
    variantSelection.id === quickViewProduct?.id ? variantSelection.idx : 0;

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
          className="fixed inset-0 bg-[#171717]/55 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-4xl bg-[#F5F1E9] border border-[#171717]/15 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view for ${quickViewProduct.name}`}
        >
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#F5F1E9]/90 border border-[#171717]/15 flex items-center justify-center text-[#171717] hover:bg-[#171717] hover:text-[#F5F1E9] transition-colors"
            aria-label="Close quick view"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left Image */}
          <div className="bg-[#EBE5D9] aspect-square md:aspect-auto md:h-full relative overflow-hidden">
            <img
              src={activeVariant.image || quickViewProduct.images[0]}
              alt={`${quickViewProduct.name} in ${activeVariant.name}`}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-4 left-4 px-3 py-1 bg-[#F5F1E9]/90 text-[10px] uppercase tracking-[0.2em] text-[#171717]">
              {quickViewProduct.category}
            </span>
          </div>

          {/* Right Info */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#B69A72]">
                  {quickViewProduct.shape} · {quickViewProduct.material}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-4">
                  <h2 className="font-serif text-3xl text-[#171717]">
                    {quickViewProduct.name}
                  </h2>
                  <span className="text-lg font-medium text-[#171717] tabular-nums">
                    {formatINR(quickViewProduct.price)}
                  </span>
                </div>
                <p className="text-sm text-[#5A554E] mt-0.5">{quickViewProduct.subtitle}</p>
              </div>

              <p className="text-sm text-[#171717]/85 leading-relaxed">
                {quickViewProduct.description}
              </p>

              {/* Color Swatches */}
              <div className="space-y-2 pt-1">
                <p className="text-xs uppercase tracking-[0.16em] text-[#5A554E]">
                  Finish: <span className="text-[#171717]">{activeVariant.name}</span>
                </p>
                <div className="flex items-center gap-2.5">
                  {quickViewProduct.variants.map((variant, idx) => (
                    <button
                      key={variant.name}
                      type="button"
                      onClick={() =>
                        setVariantSelection({ id: quickViewProduct.id, idx })
                      }
                      className={`w-7 h-7 rounded-full border transition-all flex items-center justify-center ${
                        idx === selectedVariantIdx
                          ? 'border-[#171717] scale-110 ring-2 ring-[#B69A72]/40'
                          : 'border-[#171717]/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: variant.swatch }}
                      aria-label={`Select ${variant.name}`}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-[#171717]/10 text-xs text-[#5A554E] space-y-1">
                <p>
                  <span className="uppercase tracking-[0.14em]">Optics:</span>{' '}
                  {quickViewProduct.lensType}
                </p>
                <p className="font-mono text-[11px]">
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
                  className="flex-1 py-3.5 px-5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#2b2b2b] transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct)}
                  className={`px-4 border transition-colors flex items-center justify-center ${
                    isSaved
                      ? 'border-[#B69A72] bg-[#B69A72]/15 text-[#171717]'
                      : 'border-[#171717]/20 text-[#171717] hover:border-[#171717]'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className="w-4 h-4" fill={isSaved ? '#B69A72' : 'none'} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to={`/virtual-try-on?product=${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="py-2.5 px-4 border border-[#171717]/20 text-xs uppercase tracking-[0.14em] text-[#171717] hover:border-[#171717] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Camera className="w-3.5 h-3.5 text-[#B69A72]" /> Try On
                </Link>
                <Link
                  to={`/product/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="py-2.5 px-4 border border-[#171717]/20 text-xs uppercase tracking-[0.14em] text-[#171717] hover:border-[#171717] flex items-center justify-center gap-1.5 transition-colors"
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

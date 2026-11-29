import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../lib/format';

export function WishlistDrawer() {
  const {
    wishlistProducts,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
  } = useStore();

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsWishlistOpen(false)}
            className="fixed inset-0 bg-[#111111]/55 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#F5F1E9] z-10 flex flex-col border-l border-[#111111]/20 shadow-2xl"
            aria-label="Saved Wishlist"
          >
            <div className="px-6 py-5 border-b border-[#111111]/15 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 text-[#6E5432]" strokeWidth={1.8} />
                <h2 className="font-serif text-2xl text-[#111111]">
                  Saved Frames{' '}
                  <span className="text-base text-[#3E3A35]">({wishlistProducts.length})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                className="p-2 -mr-2 text-[#111111] hover:bg-[#E6DFD2] rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                aria-label="Close wishlist"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {wishlistProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                  <Heart className="w-8 h-8 text-[#6E5432]" strokeWidth={1.4} />
                  <h3 className="font-serif text-2xl text-[#111111]">No saved silhouettes</h3>
                  <p className="text-sm text-[#3E3A35] max-w-xs">
                    Save your favourite eyewear pieces while browsing to compare proportions or try them on later.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setIsWishlistOpen(false)}
                    className="mt-2 px-6 py-3 bg-[#111111] text-[#F5F1E9] text-xs uppercase tracking-[0.18em]"
                  >
                    Browse Collection
                  </Link>
                </div>
              ) : (
                wishlistProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-4 pb-4 border-b border-[#111111]/15"
                  >
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={() => setIsWishlistOpen(false)}
                      className="w-24 h-24 bg-[#E6DFD2] border border-[#111111]/12 shrink-0 overflow-hidden"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/product/${product.slug}`}
                            onClick={() => setIsWishlistOpen(false)}
                            className="font-serif text-lg font-medium text-[#111111] hover:text-[#6E5432]"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-[#3E3A35]">{product.subtitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product)}
                          className="p-1 text-[#3E3A35] hover:text-[#111111]"
                          aria-label={`Remove ${product.name} from wishlist`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-semibold text-[#111111] tabular-nums">
                          {formatINR(product.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsWishlistOpen(false);
                            addToCart(product, product.variants[0].name, 1, true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#111111] text-[#F5F1E9] text-[11px] font-medium uppercase tracking-[0.14em] hover:bg-[#2a2a2a] transition-colors"
                        >
                          <ShoppingBag className="w-3 h-3" /> Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

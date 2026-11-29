import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../lib/format';

export function ProductCard({ product, index = 0, className = '' }) {
  const { wishlist, toggleWishlist, setQuickViewProduct, addToCart } = useStore();
  const [selectedVarIdx, setSelectedVarIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const isSaved = wishlist.includes(product.id);
  const activeVariant = product.variants[selectedVarIdx] || product.variants[0];
  const primaryImage = activeVariant.image || product.images[0];
  const secondaryImage = product.images[1] || primaryImage;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group flex flex-col h-full min-w-0 bg-[#FFFFFF] border border-[#111111]/15 hover:border-[#111111]/45 transition-colors duration-300 shadow-[0_2px_10px_rgba(17,17,17,0.03)] ${className}`}
    >
      {/* Image Frame */}
      <div className="relative aspect-[4/3.4] sm:aspect-[4/3] bg-[#E6DFD2] overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
        >
          <img
            src={primaryImage}
            alt={`${product.name} — ${product.subtitle}`}
            loading="lazy"
            className={`w-full h-full object-cover transition-all duration-700 ease-out ${
              hovered && secondaryImage !== primaryImage
                ? 'opacity-0 scale-105'
                : 'opacity-100 group-hover:scale-105'
            }`}
          />
          {secondaryImage !== primaryImage && (
            <img
              src={secondaryImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                hovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
              }`}
            />
          )}
        </Link>

        {/* Subtle bottom scrim so action buttons always read crisply over light/dark product backgrounds */}
        <div className="absolute inset-x-0 bottom-0 h-16 sm:h-20 bg-gradient-to-t from-[#111111]/45 to-transparent pointer-events-none lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1.5 pointer-events-none">
          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#FFFFFF]/95 border border-[#111111]/18 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#111111] shadow-xs">
            {product.category}
          </span>
          {product.bestseller && (
            <span className="hidden sm:inline-block px-2.5 py-1 bg-[#111111] text-[10px] font-medium uppercase tracking-[0.18em] text-[#F5F1E9] shadow-xs">
              Signature
            </span>
          )}
        </div>

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFFFFF]/95 border border-[#111111]/25 flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-[#F5F1E9] hover:border-[#111111] transition-colors shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <Heart
            className="w-3.5 h-3.5"
            strokeWidth={1.9}
            fill={isSaved ? '#B69A72' : 'none'}
            stroke={isSaved ? '#B69A72' : 'currentColor'}
          />
        </button>

        {/* Bottom Hover / Touch Bar */}
        <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 flex items-center gap-1.5 sm:gap-2 opacity-100 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 lg:group-focus-within:opacity-100 lg:group-focus-within:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="flex-1 py-2 sm:py-2.5 px-2 sm:px-3 bg-[#FFFFFF]/96 backdrop-blur-xs border border-[#111111]/25 text-[#111111] text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.16em] hover:bg-[#111111] hover:text-[#F5F1E9] hover:border-[#111111] transition-colors flex items-center justify-center gap-1 sm:gap-1.5 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          >
            <Eye className="w-3 h-3 shrink-0" />
            <span className="sm:hidden">View</span>
            <span className="hidden sm:inline">Quick View</span>
          </button>
          <button
            type="button"
            onClick={() => addToCart(product, activeVariant.name, 1, true)}
            className="py-2 sm:py-2.5 px-2.5 sm:px-3.5 bg-[#111111] text-[#F5F1E9] text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.16em] hover:bg-[#2b2b2b] transition-colors flex items-center justify-center gap-1 sm:gap-1.5 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
            aria-label={`Add ${product.name} to bag`}
          >
            <ShoppingBag className="w-3 h-3 shrink-0" /> Add
          </button>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-3">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <Link
              to={`/product/${product.slug}`}
              className="font-serif text-base sm:text-xl font-medium text-[#111111] hover:text-[#6E5432] transition-colors leading-tight"
            >
              {product.name}
            </Link>
            <span className="text-xs sm:text-sm font-semibold text-[#111111] tabular-nums shrink-0">
              {formatINR(product.price)}
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-[#3E3A35] mt-1 line-clamp-1">
            {product.subtitle} · {product.shape}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 sm:pt-2.5 border-t border-[#111111]/12">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {product.variants.map((variant, idx) => (
              <button
                key={variant.name}
                type="button"
                onClick={() => setSelectedVarIdx(idx)}
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                  idx === selectedVarIdx
                    ? 'border-[#111111] scale-115 ring-2 ring-[#B69A72]'
                    : 'border-[#111111]/35 hover:scale-110'
                }`}
                style={{ backgroundColor: variant.swatch }}
                title={variant.name}
                aria-label={`View ${product.name} in ${variant.name}`}
              />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] font-medium text-[#3E3A35] truncate ml-2">
            {activeVariant.name}
          </span>
        </div>
      </div>
    </motion.article>
  );
}

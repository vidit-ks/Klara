import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../lib/format';

export function ProductCard({ product, index = 0 }) {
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
      className="group flex flex-col bg-[#FFFFFF] border border-[#171717]/8 hover:border-[#B69A72]/50 transition-colors duration-300"
    >
      {/* Image Frame */}
      <div className="relative aspect-[4/3] bg-[#EBE5D9] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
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

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 pointer-events-none">
          <span className="px-2.5 py-1 bg-[#F5F1E9]/92 text-[10px] uppercase tracking-[0.18em] text-[#171717]">
            {product.category}
          </span>
          {product.bestseller && (
            <span className="px-2.5 py-1 bg-[#171717]/88 text-[10px] uppercase tracking-[0.18em] text-[#F5F1E9]">
              Signature
            </span>
          )}
        </div>

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#F5F1E9]/90 border border-[#171717]/10 flex items-center justify-center text-[#171717] hover:bg-[#171717] hover:text-[#F5F1E9] transition-colors"
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <Heart
            className="w-3.5 h-3.5"
            strokeWidth={1.7}
            fill={isSaved ? '#B69A72' : 'none'}
            stroke={isSaved ? '#B69A72' : 'currentColor'}
          />
        </button>

        {/* Bottom Hover / Touch Bar */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="flex-1 py-2.5 px-3 bg-[#F5F1E9]/95 backdrop-blur-xs text-[#171717] text-[10px] uppercase tracking-[0.16em] hover:bg-[#171717] hover:text-[#F5F1E9] transition-colors flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3 h-3" /> Quick View
          </button>
          <button
            type="button"
            onClick={() => addToCart(product, activeVariant.name, 1, true)}
            className="py-2.5 px-3 bg-[#171717] text-[#F5F1E9] text-[10px] uppercase tracking-[0.16em] hover:bg-[#B69A72] hover:text-[#171717] transition-colors flex items-center justify-center gap-1.5"
            aria-label={`Add ${product.name} to bag`}
          >
            <ShoppingBag className="w-3 h-3" /> Add
          </button>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <Link
              to={`/product/${product.slug}`}
              className="font-serif text-xl text-[#171717] hover:text-[#B69A72] transition-colors"
            >
              {product.name}
            </Link>
            <span className="text-sm font-medium text-[#171717] tabular-nums shrink-0">
              {formatINR(product.price)}
            </span>
          </div>
          <p className="text-xs text-[#5A554E] mt-0.5 line-clamp-1">
            {product.subtitle} · {product.shape}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#171717]/8">
          <div className="flex items-center gap-2">
            {product.variants.map((variant, idx) => (
              <button
                key={variant.name}
                type="button"
                onClick={() => setSelectedVarIdx(idx)}
                className={`w-4 h-4 rounded-full border transition-transform ${
                  idx === selectedVarIdx
                    ? 'border-[#171717] scale-115 ring-1 ring-[#B69A72]'
                    : 'border-[#171717]/25 hover:scale-110'
                }`}
                style={{ backgroundColor: variant.swatch }}
                title={variant.name}
                aria-label={`View ${product.name} in ${variant.name}`}
              />
            ))}
          </div>
          <span className="text-[11px] text-[#5A554E] truncate ml-2">{activeVariant.name}</span>
        </div>
      </div>
    </motion.article>
  );
}

import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  Check,
  Heart,
  Pause,
  Play,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { PRODUCTS, getProductBySlug } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatDimensions, formatINR } from '../lib/format';
import { ProductCard } from '../components/product/ProductCard';
import { EyewearFrameSvg } from '../components/brand/EyewearFrameSvg';

export function ProductDetailPage() {
  const { slug } = useParams();
  const product = getProductBySlug(slug);
  const { addToCart, wishlist, toggleWishlist } = useStore();

  const [stateBySlug, setStateBySlug] = useState({
    slug,
    variantIdx: 0,
    media: 'image-0',
    videoPlaying: true,
    videoError: false,
  });

  const current =
    stateBySlug.slug === slug
      ? stateBySlug
      : { slug, variantIdx: 0, media: 'image-0', videoPlaying: true, videoError: false };

  const selectedVariantIdx = current.variantIdx;
  const activeMedia = current.media;
  const videoPlaying = current.videoPlaying;
  const videoError = current.videoError;

  const setSelectedVariantIdx = (variantIdx) =>
    setStateBySlug({ ...current, slug, variantIdx });
  const setActiveMedia = (media) =>
    setStateBySlug({ ...current, slug, media });
  const setVideoPlaying = (vp) =>
    setStateBySlug({ ...current, slug, videoPlaying: vp });
  const setVideoError = (ve) =>
    setStateBySlug({ ...current, slug, videoError: ve });
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter((p) => p.id !== product.id)
      .sort((a, b) => {
        const scoreA = (a.category === product.category ? 2 : 0) + (a.shape === product.shape ? 1 : 0);
        const scoreB = (b.category === product.category ? 2 : 0) + (b.shape === product.shape ? 1 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-serif text-4xl text-[#171717]">Silhouette Not Found</h1>
        <p className="text-sm text-[#5A554E]">
          The piece you requested may have moved to another seasonal archive.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em]"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Shop
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants[selectedVariantIdx] || product.variants[0];
  const isSaved = wishlist.includes(product.id);

  // Merge variant image at index 0 with remaining gallery photos
  const galleryImages = [
    activeVariant.image || product.images[0],
    ...product.images.filter((img) => img !== (activeVariant.image || product.images[0])),
  ];

  const fitSizeLabel =
    product.dimensions.frameWidth >= 142
      ? 'Wide / Oversized Fit'
      : product.dimensions.frameWidth <= 136
      ? 'Narrow / Tailored Fit'
      : 'Medium Universal Fit';

  return (
    <div className="bg-[#F5F1E9] min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <nav className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#5A554E]">
          <Link to="/" className="hover:text-[#171717]">
            Home
          </Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category}`} className="hover:text-[#171717]">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#171717]">{product.name}</span>
        </nav>
      </div>

      {/* Main Product Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Multi-Image Gallery + Product Demonstration Video */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] bg-[#EBE5D9] border border-[#171717]/10 overflow-hidden">
              {activeMedia === 'video' ? (
                videoError ? (
                  <div className="relative w-full h-full">
                    <img
                      src={product.demoPoster}
                      alt={`${product.name} demonstration`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-4 left-4 px-3 py-1.5 bg-[#171717]/80 text-[#F5F1E9] text-xs">
                      Atelier motion preview unavailable on this device
                    </span>
                  </div>
                ) : (
                  <div className="relative w-full h-full bg-[#171717]">
                    <video
                      key={product.demoVideo}
                      src={product.demoVideo}
                      poster={product.demoPoster}
                      autoPlay
                      loop
                      muted
                      playsInline
                      controls
                      onError={() => setVideoError(true)}
                      onPlay={() => setVideoPlaying(true)}
                      onPause={() => setVideoPlaying(false)}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-4 left-4 px-3 py-1 bg-[#171717]/75 backdrop-blur-xs text-[#F5F1E9] text-[10px] uppercase tracking-[0.2em] pointer-events-none flex items-center gap-1.5">
                      {videoPlaying ? (
                        <Pause className="w-3 h-3 text-[#B69A72]" />
                      ) : (
                        <Play className="w-3 h-3 text-[#B69A72]" />
                      )}
                      Product Demonstration Reel
                    </span>
                  </div>
                )
              ) : (
                <motion.img
                  key={`${activeMedia}-${activeVariant.name}`}
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  src={galleryImages[Number(activeMedia.split('-')[1]) || 0]}
                  alt={`${product.name} in ${activeVariant.name}`}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {/* Thumbnail Strip (Photos + Product Demo Video) */}
            <div className="grid grid-cols-4 gap-3">
              {galleryImages.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveMedia(`image-${idx}`)}
                  className={`aspect-[4/3] bg-[#EBE5D9] overflow-hidden border transition-all ${
                    activeMedia === `image-${idx}`
                      ? 'border-[#171717] ring-1 ring-[#B69A72]'
                      : 'border-[#171717]/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} angle ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}

              <button
                type="button"
                onClick={() => setActiveMedia('video')}
                className={`relative aspect-[4/3] bg-[#171717] overflow-hidden border transition-all ${
                  activeMedia === 'video'
                    ? 'border-[#B69A72] ring-1 ring-[#B69A72]'
                    : 'border-[#171717]/10 opacity-85 hover:opacity-100'
                }`}
              >
                <img
                  src={product.demoPoster}
                  alt="Product demonstration video"
                  className="w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-[#F5F1E9] gap-1">
                  <span className="w-8 h-8 rounded-full bg-[#B69A72] text-[#171717] flex items-center justify-center">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.18em]">Demo Film</span>
                </div>
              </button>
            </div>
          </div>

          {/* Right: Purchase & Technical Specifications */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2 border-b border-[#171717]/10 pb-5">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#B69A72]">
                {product.category} · {product.shape}
              </p>
              <div className="flex items-baseline justify-between gap-4">
                <h1 className="font-serif text-4xl sm:text-5xl text-[#171717]">{product.name}</h1>
                <span className="text-xl font-medium text-[#171717] tabular-nums">
                  {formatINR(product.price)}
                </span>
              </div>
              <p className="text-sm text-[#5A554E]">{product.subtitle}</p>
            </div>

            <p className="text-sm sm:text-[15px] text-[#171717]/85 leading-relaxed">
              {product.description}
            </p>

            {/* Color Variants */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] text-[#5A554E]">
                  Frame Finish: <strong className="text-[#171717] font-medium">{activeVariant.name}</strong>
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((variant, idx) => (
                  <button
                    key={variant.name}
                    type="button"
                    onClick={() => {
                      setSelectedVariantIdx(idx);
                      setActiveMedia('image-0');
                    }}
                    className={`inline-flex items-center gap-2.5 px-3.5 py-2 border text-xs transition-colors ${
                      idx === selectedVariantIdx
                        ? 'border-[#171717] bg-[#FFFFFF] text-[#171717] font-medium'
                        : 'border-[#171717]/15 bg-transparent text-[#5A554E] hover:border-[#171717]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#171717]/20"
                      style={{ backgroundColor: variant.swatch }}
                    />
                    <span>{variant.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => addToCart(product, activeVariant.name, 1, true)}
                  className="flex-1 py-4 px-6 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.2em] hover:bg-[#2b2b2b] transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Bag — {formatINR(product.price)}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`px-4 border transition-colors flex items-center justify-center ${
                    isSaved
                      ? 'border-[#B69A72] bg-[#B69A72]/15 text-[#171717]'
                      : 'border-[#171717]/20 bg-[#FFFFFF] text-[#171717] hover:border-[#171717]'
                  }`}
                  aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart
                    className="w-4 h-4"
                    fill={isSaved ? '#B69A72' : 'none'}
                    stroke={isSaved ? '#B69A72' : 'currentColor'}
                  />
                </button>
              </div>

              <Link
                to={`/virtual-try-on?product=${product.slug}&variant=${encodeURIComponent(
                  activeVariant.name
                )}`}
                className="w-full py-3.5 px-6 bg-[#FFFFFF] border border-[#171717]/25 text-[#171717] text-xs uppercase tracking-[0.2em] hover:border-[#171717] transition-colors flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4 text-[#B69A72]" /> Try On Live With Camera
              </Link>
            </div>

            {/* Technical Optical Specs */}
            <div className="bg-[#FFFFFF] border border-[#171717]/10 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-[0.2em] text-[#171717] font-medium">
                  Specifications & Sizing
                </h2>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#9B7F58] hover:text-[#171717] underline underline-offset-4"
                >
                  <Ruler className="w-3.5 h-3.5" /> Size Guide
                </button>
              </div>

              <dl className="divide-y divide-[#171717]/8 text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A554E]">Lens Technology</dt>
                  <dd className="text-[#171717] text-right">{product.lensType}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A554E]">Frame Material</dt>
                  <dd className="text-[#171717] text-right">{product.material}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A554E]">Dimensions</dt>
                  <dd className="text-[#171717] font-mono text-[11px] text-right">
                    {formatDimensions(product.dimensions)}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A554E]">Fit Profile</dt>
                  <dd className="text-[#171717] text-right">{fitSizeLabel}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A554E]">Recommended Faces</dt>
                  <dd className="text-[#171717] text-right">{product.faceShapes.join(' · ')}</dd>
                </div>
              </dl>

              <div className="pt-2 flex flex-wrap gap-4 text-[11px] text-[#5A554E] border-t border-[#171717]/8">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#B69A72]" /> Hard Leatherette Case
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B69A72]" /> 2-Year Optical Warranty
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B69A72]" /> Microfiber Atelier Cloth
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Frames */}
      <section className="border-t border-[#171717]/10 bg-[#EBE5D9]/55 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#9B7F58]">
                Complementary Pieces
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#171717] mt-1">
                You May Also Consider
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs uppercase tracking-[0.18em] text-[#171717] hover:text-[#B69A72]"
            >
              View Archive
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSizeGuideOpen(false)}
              className="fixed inset-0 bg-[#171717]/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="relative z-10 w-full max-w-xl bg-[#F5F1E9] border border-[#171717]/15 p-6 sm:p-8 shadow-2xl space-y-6"
              role="dialog"
              aria-modal="true"
              aria-label="KLARA Frame Size Guide"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#B69A72]">
                    Optical Blueprint
                  </p>
                  <h2 className="font-serif text-3xl text-[#171717]">{product.name} Sizing</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="p-1.5 text-[#171717] hover:text-[#B69A72]"
                  aria-label="Close size guide"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#FFFFFF] border border-[#171717]/10 p-6 flex flex-col items-center space-y-4">
                <div className="w-56">
                  <EyewearFrameSvg
                    shape={product.shape}
                    frameColor={activeVariant.frameColor}
                    lensColor={activeVariant.lensColor}
                    lensOpacity={activeVariant.lensOpacity}
                    isOptical={product.category === 'Optical'}
                    showReflections={false}
                  />
                </div>
                <div className="grid grid-cols-4 gap-3 w-full text-center pt-3 border-t border-[#171717]/10 text-xs">
                  <div>
                    <p className="font-mono text-base text-[#171717]">
                      {product.dimensions.lensWidth} mm
                    </p>
                    <p className="text-[#5A554E] mt-0.5">Lens Width</p>
                  </div>
                  <div>
                    <p className="font-mono text-base text-[#171717]">
                      {product.dimensions.bridgeWidth} mm
                    </p>
                    <p className="text-[#5A554E] mt-0.5">Bridge</p>
                  </div>
                  <div>
                    <p className="font-mono text-base text-[#171717]">
                      {product.dimensions.templeLength} mm
                    </p>
                    <p className="text-[#5A554E] mt-0.5">Temple</p>
                  </div>
                  <div>
                    <p className="font-mono text-base text-[#171717]">
                      {product.dimensions.frameWidth} mm
                    </p>
                    <p className="text-[#5A554E] mt-0.5">Total Width</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#5A554E] leading-relaxed">
                Compare these millimeter markings against the inside temple arm of your favourite
                current pair. Classification: <strong className="text-[#171717]">{fitSizeLabel}</strong>.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

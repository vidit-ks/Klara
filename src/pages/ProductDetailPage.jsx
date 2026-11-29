import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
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
  const [searchParams, setSearchParams] = useSearchParams();
  const product = getProductBySlug(slug);
  const { addToCart, wishlist, toggleWishlist } = useStore();

  const variantParam = searchParams.get('variant');
  const initialVariantIdx = product && variantParam
    ? Math.max(0, product.variants.findIndex((v) => v.name === variantParam))
    : 0;

  const stateKey = `${slug}:${variantParam || ''}`;
  const [stateBySlug, setStateBySlug] = useState({
    key: stateKey,
    variantIdx: initialVariantIdx,
    media: 'image-0',
    videoPlaying: true,
    videoError: false,
  });

  const current =
    stateBySlug.key === stateKey
      ? stateBySlug
      : {
          key: stateKey,
          variantIdx: initialVariantIdx,
          media: 'image-0',
          videoPlaying: true,
          videoError: false,
        };

  const selectedVariantIdx = current.variantIdx;
  const activeMedia = current.media;
  const videoPlaying = current.videoPlaying;
  const videoError = current.videoError;

  const selectVariant = (variantIdx) => {
    const chosen = product?.variants[variantIdx];
    setStateBySlug({
      key: chosen ? `${slug}:${chosen.name}` : stateKey,
      variantIdx,
      media: 'image-0',
      videoPlaying: true,
      videoError: false,
    });
    if (chosen) {
      const next = new URLSearchParams(searchParams);
      next.set('variant', chosen.name);
      setSearchParams(next, { replace: true });
    }
  };
  const setActiveMedia = (media) =>
    setStateBySlug((prev) => ({ ...(prev.key === stateKey ? prev : current), media }));
  const setVideoPlaying = (vp) =>
    setStateBySlug((prev) => ({ ...(prev.key === stateKey ? prev : current), videoPlaying: vp }));
  const setVideoError = (ve) =>
    setStateBySlug((prev) => ({ ...(prev.key === stateKey ? prev : current), videoError: ve }));
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const relatedProducts = !product
    ? []
    : PRODUCTS.filter((p) => p.id !== product.id)
        .sort((a, b) => {
          const scoreA =
            (a.category === product.category ? 2 : 0) + (a.shape === product.shape ? 1 : 0);
          const scoreB =
            (b.category === product.category ? 2 : 0) + (b.shape === product.shape ? 1 : 0);
          return scoreB - scoreA;
        })
        .slice(0, 4);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-serif text-4xl text-[#111111]">Silhouette Not Found</h1>
        <p className="text-sm text-[#3E3A35]">
          The piece you requested may have moved to another seasonal archive.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] text-[#F5F1E9] text-xs uppercase tracking-[0.18em]"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Shop
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants[selectedVariantIdx] || product.variants[0];
  const isSaved = wishlist.includes(product.id);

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
        <nav className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#3E3A35]">
          <Link to="/" className="hover:text-[#111111]">
            Home
          </Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category}`} className="hover:text-[#111111]">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#111111] font-semibold">{product.name}</span>
        </nav>
      </div>

      {/* Main Product Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Multi-Image Gallery + Product Demonstration Video */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] bg-[#E6DFD2] border border-[#111111]/18 overflow-hidden">
              {activeMedia === 'video' ? (
                videoError ? (
                  <div className="relative w-full h-full">
                    <img
                      src={product.demoPoster}
                      alt={`${product.name} demonstration`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-4 left-4 px-3 py-1.5 bg-[#111111]/90 text-[#F5F1E9] text-xs">
                      Atelier motion preview unavailable on this device
                    </span>
                  </div>
                ) : (
                  <div className="relative w-full h-full bg-[#111111]">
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
                    <span className="absolute top-4 left-4 px-3 py-1.5 bg-[#111111]/90 backdrop-blur-xs text-[#F5F1E9] text-[10px] font-medium uppercase tracking-[0.2em] pointer-events-none flex items-center gap-1.5 border border-white/15">
                      {videoPlaying ? (
                        <Pause className="w-3 h-3 text-[#D4B88C]" />
                      ) : (
                        <Play className="w-3 h-3 text-[#D4B88C]" />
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
                  className={`aspect-[4/3] bg-[#E6DFD2] overflow-hidden border transition-all ${
                    activeMedia === `image-${idx}`
                      ? 'border-[#111111] ring-2 ring-[#B69A72]'
                      : 'border-[#111111]/18 opacity-80 hover:opacity-100'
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
                className={`relative aspect-[4/3] bg-[#111111] overflow-hidden border transition-all ${
                  activeMedia === 'video'
                    ? 'border-[#111111] ring-2 ring-[#B69A72]'
                    : 'border-[#111111]/25 opacity-95 hover:opacity-100'
                }`}
              >
                <img
                  src={product.demoPoster}
                  alt="Product demonstration video"
                  className="w-full h-full object-cover opacity-40"
                />
                <div className="absolute inset-0 bg-[#111111]/45 flex flex-col items-center justify-center text-[#FFFFFF] gap-1">
                  <span className="w-8 h-8 rounded-full bg-[#D4B88C] text-[#111111] flex items-center justify-center shadow-sm">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em]">
                    Demo Film
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Right: Purchase & Technical Specifications */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2 border-b border-[#111111]/15 pb-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6E5432]">
                {product.category} · {product.shape}
              </p>
              <div className="flex items-baseline justify-between gap-4">
                <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">{product.name}</h1>
                <span className="text-xl font-semibold text-[#111111] tabular-nums">
                  {formatINR(product.price)}
                </span>
              </div>
              <p className="text-sm text-[#3E3A35]">{product.subtitle}</p>
            </div>

            <p className="text-sm sm:text-[15px] text-[#111111]/90 leading-relaxed">
              {product.description}
            </p>

            {/* Color Variants */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] text-[#3E3A35]">
                  Frame Finish:{' '}
                  <strong className="text-[#111111] font-semibold">{activeVariant.name}</strong>
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((variant, idx) => (
                  <button
                    key={variant.name}
                    type="button"
                    aria-pressed={idx === selectedVariantIdx}
                    onClick={() => selectVariant(idx)}
                    className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 border text-xs transition-colors ${
                      idx === selectedVariantIdx
                        ? 'border-[#111111] bg-[#111111] text-[#F5F1E9] font-semibold'
                        : 'border-[#111111]/25 bg-[#FFFFFF] text-[#3E3A35] hover:border-[#111111] hover:text-[#111111]'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border ${
                        idx === selectedVariantIdx ? 'border-white/70' : 'border-[#111111]/30'
                      }`}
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
                  className="flex-1 py-4 px-6 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#2a2a2a] transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Bag — {formatINR(product.price)}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`px-4 border transition-colors flex items-center justify-center ${
                    isSaved
                      ? 'border-[#6E5432] bg-[#B69A72]/20 text-[#111111]'
                      : 'border-[#111111]/30 bg-[#FFFFFF] text-[#111111] hover:border-[#111111]'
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
                className="w-full py-3.5 px-6 bg-[#FFFFFF] border border-[#111111]/35 text-[#111111] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#111111] hover:text-[#F5F1E9] hover:border-[#111111] transition-colors flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4 text-[#B69A72]" /> Try On Live With Camera
              </Link>
            </div>

            {/* Technical Optical Specs */}
            <div className="bg-[#FFFFFF] border border-[#111111]/15 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-[0.2em] text-[#111111] font-semibold">
                  Specifications & Sizing
                </h2>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5432] hover:text-[#111111] underline underline-offset-4"
                >
                  <Ruler className="w-3.5 h-3.5" /> Size Guide
                </button>
              </div>

              <dl className="divide-y divide-[#111111]/12 text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#3E3A35]">Lens Technology</dt>
                  <dd className="text-[#111111] font-medium text-right">{product.lensType}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#3E3A35]">Frame Material</dt>
                  <dd className="text-[#111111] font-medium text-right">{product.material}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#3E3A35]">Dimensions</dt>
                  <dd className="text-[#111111] font-mono text-[11px] font-medium text-right">
                    {formatDimensions(product.dimensions)}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#3E3A35]">Fit Profile</dt>
                  <dd className="text-[#111111] font-medium text-right">{fitSizeLabel}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#3E3A35]">Recommended Faces</dt>
                  <dd className="text-[#111111] font-medium text-right">
                    {product.faceShapes.join(' · ')}
                  </dd>
                </div>
              </dl>

              <div className="pt-2.5 flex flex-wrap gap-4 text-[11px] text-[#3E3A35] border-t border-[#111111]/12">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#6E5432]" /> Hard Leatherette Case
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6E5432]" /> 2-Year Optical Warranty
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#6E5432]" /> Microfiber Atelier Cloth
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Frames */}
      <section className="border-t border-[#111111]/15 bg-[#E6DFD2] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6E5432]">
                Complementary Pieces
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#111111] mt-1">
                You May Also Consider
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-medium uppercase tracking-[0.18em] text-[#111111] hover:text-[#6E5432] border-b border-[#111111]/40 pb-1"
            >
              View Archive
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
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
              className="fixed inset-0 bg-[#111111]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="relative z-10 w-full max-w-xl bg-[#F5F1E9] border border-[#111111]/25 p-6 sm:p-8 shadow-2xl space-y-6"
              role="dialog"
              aria-modal="true"
              aria-label="KLARA Frame Size Guide"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6E5432]">
                    Optical Blueprint
                  </p>
                  <h2 className="font-serif text-3xl text-[#111111]">{product.name} Sizing</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="p-1.5 text-[#111111] hover:bg-[#E6DFD2] rounded-full"
                  aria-label="Close size guide"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#FFFFFF] border border-[#111111]/15 p-6 flex flex-col items-center space-y-4">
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
                <div className="grid grid-cols-4 gap-3 w-full text-center pt-3 border-t border-[#111111]/15 text-xs">
                  <div>
                    <p className="font-mono text-base font-medium text-[#111111]">
                      {product.dimensions.lensWidth} mm
                    </p>
                    <p className="text-[#3E3A35] mt-0.5">Lens Width</p>
                  </div>
                  <div>
                    <p className="font-mono text-base font-medium text-[#111111]">
                      {product.dimensions.bridgeWidth} mm
                    </p>
                    <p className="text-[#3E3A35] mt-0.5">Bridge</p>
                  </div>
                  <div>
                    <p className="font-mono text-base font-medium text-[#111111]">
                      {product.dimensions.templeLength} mm
                    </p>
                    <p className="text-[#3E3A35] mt-0.5">Temple</p>
                  </div>
                  <div>
                    <p className="font-mono text-base font-medium text-[#111111]">
                      {product.dimensions.frameWidth} mm
                    </p>
                    <p className="text-[#3E3A35] mt-0.5">Total Width</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#3E3A35] leading-relaxed">
                Compare these millimeter markings against the inside temple arm of your favourite
                current pair. Classification: <strong className="text-[#111111]">{fitSizeLabel}</strong>.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

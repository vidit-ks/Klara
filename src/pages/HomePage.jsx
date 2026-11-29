import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  Check,
  Pause,
  Play,
  ScanFace,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { STYLE_STORIES } from '../data/stories';
import { ProductCard } from '../components/product/ProductCard';
import { saveNewsletterEmail } from '../lib/supabase';
import { formatINR } from '../lib/format';

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '12%']
  );

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('idle');

  // Mobile-only progressive reveal for Signature Bestsellers
  const [mobileBestsellersExpanded, setMobileBestsellersExpanded] = useState(false);

  // Mobile-only featured story video playback controls
  const mobileVideoRef = useRef(null);
  const [mobileStoryPlaying, setMobileStoryPlaying] = useState(true);
  const [mobileStoryMuted, setMobileStoryMuted] = useState(true);
  const [mobileStoryError, setMobileStoryError] = useState(false);

  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 3);
  const bestsellingProducts = PRODUCTS.filter((p) => p.bestseller).slice(0, 4);
  const featuredMobileStory = STYLE_STORIES[0];

  const handleMobileStoryPlayToggle = () => {
    const vid = mobileVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setMobileStoryPlaying(true);
    } else {
      vid.pause();
      setMobileStoryPlaying(false);
    }
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      setNewsletterStatus('error');
      return;
    }
    setNewsletterStatus('loading');
    await saveNewsletterEmail(newsletterEmail);
    setNewsletterStatus('success');
    setNewsletterEmail('');
  };

  return (
    <div className="bg-[#F5F1E9] text-[#111111]">
      {/* 3. HERO CAMPAIGN SECTION */}
      <section
        ref={heroRef}
        className="relative min-h-[76vh] sm:min-h-[84vh] lg:min-h-[88vh] flex items-end lg:items-center overflow-hidden border-b-2 sm:border-b border-[#111111]/20 sm:border-[#111111]/15"
      >
        <motion.div style={{ y: heroImageY }} className="absolute inset-0 z-0">
          <img
            src="/images/editorial/hero-campaign.jpg"
            alt="KLARA Autumn/Winter Optical & Sun Campaign"
            className="w-full h-full object-cover object-[72%_18%] sm:object-[68%_20%] lg:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F5F1E9] via-[#F5F1E9]/90 via-48% to-[#F5F1E9]/15 lg:hidden" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#F5F1E9]/96 via-[#F5F1E9]/82 via-42% to-transparent" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl space-y-5 sm:space-y-6"
          >
            <p className="hidden sm:inline-block px-3 py-1 bg-[#FFFFFF]/90 border border-[#111111]/15 text-[11px] uppercase tracking-[0.26em] text-[#6E5432] font-semibold">
              Edition 04 · Sun & Optical Atelier
            </p>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[4.6rem] leading-[1.02] text-[#111111] font-normal">
              See Yourself <br />
              <span className="italic font-normal text-[#6E5432]">Differently.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#272420] leading-relaxed max-w-md font-normal">
              Sculptural frames milled from Italian Mazzucchelli acetate and Sabae
              beta-titanium. Quiet architectural luxury engineered for everyday poise.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#2a2a2a] transition-colors inline-flex items-center gap-2.5 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9]"
              >
                Explore Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/virtual-try-on"
                className="px-7 py-3.5 bg-[#FFFFFF]/95 backdrop-blur-xs border border-[#111111]/35 text-[#111111] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#111111] hover:text-[#F5F1E9] hover:border-[#111111] transition-colors inline-flex items-center gap-2 shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              >
                <Camera className="w-3.5 h-3.5 text-[#B69A72]" /> Virtual Try-On
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. FEATURED COLLECTION SECTION (Mobile: 2 side-by-side cards + "View All 14 Frames" below; Tablet/Desktop: unchanged) */}
      <section className="bg-[#FAF8F3] sm:bg-transparent border-b border-[#111111]/15 sm:border-b-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-12 pb-4 sm:pb-0 border-b border-[#111111]/12 sm:border-b-0">
            <div className="space-y-2 sm:space-y-3 max-w-lg">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6E5432]">
                Curated Capsule
              </p>
              <h2 className="font-serif text-[2rem] leading-tight sm:text-4xl lg:text-5xl text-[#111111]">
                Featured Silhouettes
              </h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#111111] border-b border-[#111111]/45 pb-1 hover:border-[#6E5432] hover:text-[#6E5432] transition-colors self-start md:self-auto"
            >
              View All 14 Frames <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-1 md:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {featuredProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={`group h-full min-w-0 bg-[#FFFFFF] border border-[#111111]/15 hover:border-[#111111]/45 transition-colors overflow-hidden flex-col shadow-[0_2px_12px_rgba(17,17,17,0.03)] ${
                  i >= 2 ? 'hidden sm:flex' : 'flex'
                }`}
              >
                <Link
                  to={`/product/${product.slug}`}
                  className="block aspect-[4/3.4] sm:aspect-[4/3] bg-[#E6DFD2] overflow-hidden"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </Link>
                <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-4">
                  <div className="space-y-1 sm:space-y-1.5">
                    <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.22em] text-[#6E5432] truncate">
                      {product.category} · {product.shape}
                    </span>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <h3 className="font-serif text-base sm:text-2xl font-medium text-[#111111] leading-tight">
                        {product.name}
                      </h3>
                      <span className="text-xs sm:text-sm font-semibold text-[#111111] tabular-nums">
                        {formatINR(product.price)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#3E3A35] line-clamp-1 sm:hidden">
                      {product.subtitle}
                    </p>
                    <p className="hidden sm:block text-sm text-[#3E3A35] line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                  <Link
                    to={`/product/${product.slug}`}
                    className="inline-flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-medium uppercase tracking-[0.15em] sm:tracking-[0.18em] text-[#111111] group-hover:text-[#6E5432] transition-colors pt-2 border-t border-[#111111]/10"
                  >
                    Discover <span className="hidden sm:inline">Piece</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Mobile-only View All 14 Frames CTA */}
          <div className="mt-6 sm:hidden">
            <Link
              to="/shop"
              className="w-full py-3.5 px-6 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-[#2a2a2a] transition-colors"
            >
              View All 14 Frames <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. BESTSELLING EYEWEAR PRODUCTS (Mobile: 2 side-by-side cards + "Load More"; Tablet/Desktop: unchanged) */}
      <section className="bg-[#E6DFD2] border-y border-[#111111]/18 sm:border-[#111111]/15 py-14 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 sm:mb-12 pb-4 sm:pb-0 border-b border-[#111111]/12 sm:border-b-0">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6E5432]">
                Most Requested
              </p>
              <h2 className="font-serif text-[2rem] leading-tight sm:text-4xl lg:text-5xl text-[#111111]">
                Signature Bestsellers
              </h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:inline-flex text-xs font-medium uppercase tracking-[0.18em] text-[#111111] hover:text-[#6E5432] border-b border-[#111111]/40 pb-1 items-center gap-2 self-start md:self-auto"
            >
              Shop Full Archive <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {bestsellingProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                className={!mobileBestsellersExpanded && idx >= 2 ? 'hidden sm:flex' : ''}
              />
            ))}
          </div>

          {/* Mobile-only Load More toggle */}
          {!mobileBestsellersExpanded && bestsellingProducts.length > 2 && (
            <div className="mt-6 sm:hidden">
              <button
                type="button"
                onClick={() => setMobileBestsellersExpanded(true)}
                className="w-full py-3.5 px-6 bg-[#FFFFFF] border border-[#111111] text-[#111111] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#111111] hover:text-[#F5F1E9] transition-colors flex items-center justify-center gap-2"
              >
                Load More
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 6. SUNGLASSES & OPTICAL COLLECTIONS SPLIT */}
      <section className="bg-[#F5F1E9] border-b border-[#111111]/15 sm:border-b-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24">
          {/* Mobile-only section heading for unmistakable section boundary */}
          <div className="sm:hidden mb-6 pb-3.5 border-b border-[#111111]/12 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6E5432]">
              Explore By Category
            </p>
            <h2 className="font-serif text-[2rem] leading-tight text-[#111111]">
              Sun & Optical Worlds
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6 lg:gap-8">
            {/* Sunglasses */}
            <Link
              to="/shop?category=Sunglasses"
              className="group relative aspect-[3/3.6] sm:aspect-[16/11] lg:aspect-[4/3] overflow-hidden bg-[#111111] block border border-[#111111]/20 min-w-0"
            >
              <img
                src="/images/editorial/editorial-sunglasses.jpg"
                alt="KLARA Sunglasses Collection"
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/60 via-50% to-[#111111]/10" />
              <div className="absolute inset-x-3 bottom-3 sm:inset-x-8 sm:bottom-8 text-[#F5F1E9] space-y-1 sm:space-y-2">
                <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.24em] text-[#E2CCA8]">
                  UV400 & Polarized
                </p>
                <h3 className="font-serif text-lg sm:text-3xl lg:text-4xl text-[#FFFFFF] leading-tight">
                  The Sun Collection
                </h3>
                <p className="hidden sm:block text-sm text-[#F0EBE1] max-w-sm leading-relaxed">
                  Sculpted cellulose acetate and Sabae titanium frames calibrated for bright daylight.
                </p>
                <span className="inline-flex items-center gap-1.5 sm:gap-2 pt-1 sm:pt-2 text-[10px] sm:text-xs font-medium uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#FFFFFF] border-b border-[#E2CCA8] pb-0.5 sm:pb-1">
                  Shop Sun <span className="hidden sm:inline">glasses</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
              </div>
            </Link>

            {/* Optical */}
            <Link
              to="/shop?category=Optical"
              className="group relative aspect-[3/3.6] sm:aspect-[16/11] lg:aspect-[4/3] overflow-hidden bg-[#111111] block border border-[#111111]/20 min-w-0"
            >
              <img
                src="/images/editorial/editorial-optical.jpg"
                alt="KLARA Optical Frames Collection"
                loading="lazy"
                className="w-full h-full object-cover object-[50%_18%] group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/60 via-50% to-[#111111]/10" />
              <div className="absolute inset-x-3 bottom-3 sm:inset-x-8 sm:bottom-8 text-[#F5F1E9] space-y-1 sm:space-y-2">
                <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.24em] text-[#E2CCA8]">
                  Prescription Ready
                </p>
                <h3 className="font-serif text-lg sm:text-3xl lg:text-4xl text-[#FFFFFF] leading-tight">
                  Optical Architecture
                </h3>
                <p className="hidden sm:block text-sm text-[#F0EBE1] max-w-sm leading-relaxed">
                  Featherweight wirework and balanced panto silhouettes for effortless daily focus.
                </p>
                <span className="inline-flex items-center gap-1.5 sm:gap-2 pt-1 sm:pt-2 text-[10px] sm:text-xs font-medium uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#FFFFFF] border-b border-[#E2CCA8] pb-0.5 sm:pb-1">
                  Shop Optical <span className="hidden sm:inline">Frames</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 7. VIRTUAL TRY-ON PROMOTIONAL SECTION */}
      <section className="bg-[#FFFFFF] border-y border-[#111111]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#F5F1E9] border border-[#111111]/20 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E5432]">
              <Camera className="w-3.5 h-3.5" /> Real-Time Landmark Fitting
            </div>
            <h2 className="font-serif text-[2rem] sm:text-4xl lg:text-5xl text-[#111111] leading-tight">
              Try Every Frame Live, Before It Arrives
            </h2>
            <p className="text-sm sm:text-base text-[#3E3A35] leading-relaxed max-w-lg">
              Powered by real-time browser facial landmark tracking, the KLARA Digital Mirror
              aligns bridge width, lens tilt, and colourways naturally to your face in seconds—with
              full privacy and zero photo uploads required.
            </p>
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-[#111111]/15 text-xs">
              <div>
                <p className="font-serif text-2xl text-[#111111]">468</p>
                <p className="text-[#3E3A35] mt-0.5">Facial Landmarks</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#111111]">14</p>
                <p className="text-[#3E3A35] mt-0.5">Live Frame Models</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#111111]">100%</p>
                <p className="text-[#3E3A35] mt-0.5">On-Device Private</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/virtual-try-on"
                className="w-full sm:w-auto justify-center px-7 py-3.5 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#2a2a2a] transition-colors inline-flex items-center gap-2"
              >
                Launch Virtual Try-On <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative aspect-[4/4.6] max-w-md mx-auto bg-[#E6DFD2] overflow-hidden border border-[#111111]/18">
              <img
                src="/images/editorial/editorial-tryon.jpg"
                alt="KLARA Virtual Try-On Experience"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-5 border border-[#111111]/25 pointer-events-none">
                <span className="absolute top-3 left-3 px-3 py-1.5 bg-[#111111]/92 text-[#F5F1E9] text-[10px] font-medium uppercase tracking-[0.2em]">
                  MONOLITH 03 · Fitted
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FACE SHAPE FINDER PROMOTIONAL SECTION */}
      <section className="bg-[#FAF8F3] sm:bg-transparent border-b border-[#111111]/15 sm:border-b-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/4.6] max-w-md mx-auto bg-[#E6DFD2] overflow-hidden border border-[#111111]/18">
                <img
                  src="/images/editorial/editorial-faceshape.jpg"
                  alt="KLARA Face Shape Proportion Study"
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#E6DFD2] border border-[#111111]/15 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E5432]">
                <ScanFace className="w-3.5 h-3.5" /> Facial Proportion Guide
              </div>
              <h2 className="font-serif text-[2rem] sm:text-4xl lg:text-5xl text-[#111111] leading-tight">
                Tailored Proportions for Your Bone Structure
              </h2>
              <p className="text-sm sm:text-base text-[#3E3A35] leading-relaxed max-w-lg">
                Upload a portrait or use your camera for an instant geometric styling suggestion across
                Oval, Round, Square, Heart, and Diamond silhouettes.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Oval', 'Round', 'Square', 'Heart', 'Diamond'].map((shape) => (
                  <Link
                    key={shape}
                    to={`/face-shape-finder?shape=${shape}`}
                    className="px-4 py-2 bg-[#FFFFFF] border border-[#111111]/25 text-xs font-medium uppercase tracking-[0.16em] text-[#111111] hover:bg-[#111111] hover:text-[#F5F1E9] hover:border-[#111111] transition-colors"
                  >
                    {shape}
                  </Link>
                ))}
              </div>
              <div className="pt-2">
                <Link
                  to="/face-shape-finder"
                  className="w-full sm:w-auto justify-center px-7 py-3.5 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#2a2a2a] transition-colors inline-flex items-center gap-2"
                >
                  Find Your Frame Shape <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. VIDEO COMMERCE / STYLE STORIES SECTION (Mobile: 1 featured story card + "Browse All Catalogs"; Tablet/Desktop: unchanged) */}
      <section className="bg-[#111111] text-[#F5F1E9] py-14 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-12 pb-4 sm:pb-0 border-b border-white/15 sm:border-b-0">
            <div className="space-y-2 sm:space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D4B88C]">
                Editorial Cinema
              </p>
              <h2 className="font-serif text-[2rem] leading-tight sm:text-4xl lg:text-5xl text-[#FFFFFF]">
                Style Stories in Motion
              </h2>
            </div>
            <Link
              to="/video-commerce"
              className="hidden sm:inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#FFFFFF] border-b border-[#D4B88C] pb-1 hover:text-[#D4B88C] transition-colors self-start md:self-auto"
            >
              Watch & Shop All Reels <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile-only single featured video/story card with visible controls + Browse All Catalogs */}
          <div className="sm:hidden space-y-6">
            <div className="relative aspect-[3/4] max-w-sm mx-auto bg-[#1E1E1E] border border-white/20 overflow-hidden">
              {mobileStoryError ? (
                <img
                  src={featuredMobileStory.poster}
                  alt={featuredMobileStory.title}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <video
                  ref={mobileVideoRef}
                  src={featuredMobileStory.videoSrc}
                  poster={featuredMobileStory.poster}
                  autoPlay
                  loop
                  muted={mobileStoryMuted}
                  playsInline
                  onError={() => setMobileStoryError(true)}
                  className="w-full h-full object-cover"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/55 via-42% to-[#111111]/15 pointer-events-none" />

              {!mobileStoryError && (
                <div className="absolute top-3.5 right-3.5 flex items-center gap-2 z-10">
                  <button
                    type="button"
                    onClick={handleMobileStoryPlayToggle}
                    className="w-9 h-9 rounded-full bg-[#111111]/85 backdrop-blur-xs border border-white/35 text-[#FFFFFF] flex items-center justify-center hover:bg-[#D4B88C] hover:text-[#111111] transition-colors"
                    aria-label={mobileStoryPlaying ? 'Pause story video' : 'Play story video'}
                  >
                    {mobileStoryPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileStoryMuted((m) => !m)}
                    className="w-9 h-9 rounded-full bg-[#111111]/85 backdrop-blur-xs border border-white/35 text-[#FFFFFF] flex items-center justify-center hover:bg-[#D4B88C] hover:text-[#111111] transition-colors"
                    aria-label={mobileStoryMuted ? 'Unmute story video' : 'Mute story video'}
                  >
                    {mobileStoryMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )}

              <div className="absolute inset-x-5 bottom-5 space-y-2 pointer-events-none">
                <span className="inline-block px-2.5 py-0.5 bg-[#D4B88C] text-[#111111] text-[9px] font-semibold uppercase tracking-[0.2em]">
                  Featured Film · {featuredMobileStory.duration}
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2CCA8]">
                  {featuredMobileStory.subtitle}
                </p>
                <h3 className="font-serif text-3xl text-[#FFFFFF] leading-tight">
                  {featuredMobileStory.title}
                </h3>
                <p className="text-xs text-[#E5E0D6] leading-relaxed">
                  {featuredMobileStory.editorialNote}
                </p>
              </div>
            </div>

            <Link
              to="/video-commerce"
              className="w-full py-3.5 px-6 bg-[#F5F1E9] text-[#111111] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#D4B88C] transition-colors flex items-center justify-center gap-2"
            >
              Browse All Catalogs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Tablet & Desktop 4-card grid (preserved untouched) */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STYLE_STORIES.map((story) => {
              const linked = PRODUCTS.find((p) => p.id === story.productId);
              return (
                <Link
                  key={story.id}
                  to={`/video-commerce?story=${story.id}`}
                  className="group relative aspect-[3/4] overflow-hidden bg-[#1E1E1E] border border-white/15 block"
                >
                  <img
                    src={story.poster}
                    alt={story.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/55 via-42% to-[#111111]/15" />
                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#111111]/80 backdrop-blur-md border border-white/35 text-[#FFFFFF] flex items-center justify-center group-hover:bg-[#D4B88C] group-hover:border-[#D4B88C] group-hover:text-[#111111] transition-colors">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                  <div className="absolute inset-x-5 bottom-5 space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E2CCA8]">
                      {story.subtitle}
                    </p>
                    <h3 className="font-serif text-2xl text-[#FFFFFF]">{story.title}</h3>
                    {linked && (
                      <p className="text-xs text-[#E5E0D6] flex items-center justify-between pt-1.5 border-t border-white/20">
                        <span>Featuring {linked.name}</span>
                        <span className="tabular-nums font-medium text-[#FFFFFF]">
                          {formatINR(linked.price)}
                        </span>
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. BRAND STORY / THE KLARA ATELIER (Compact on mobile; unchanged on tablet/desktop) */}
      <section className="bg-[#F5F1E9] border-t border-[#111111]/15 sm:border-t-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-3.5 sm:space-y-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6E5432]">
                The KLARA Atelier
              </p>
              <h2 className="font-serif text-[1.75rem] sm:text-4xl lg:text-5xl text-[#111111] leading-tight">
                Precision Optics, <br />
                Quiet Permanence.
              </h2>
              <p className="text-xs sm:text-base text-[#3E3A35] leading-relaxed">
                Every KLARA frame passes through forty-two hand-finishing stages. From plant-derived
                Mazzucchelli cellulose acetate cured for six months to featherweight Sabae titanium
                hinges, our standard is accessible luxury built to age gracefully alongside you.
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-5 pt-1 sm:pt-3">
                <div className="p-3 sm:p-5 bg-[#FFFFFF] border border-[#111111]/15 space-y-1 sm:space-y-1.5">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6E5432]" strokeWidth={1.75} />
                  <h3 className="font-serif text-[15px] sm:text-xl font-medium text-[#111111] leading-snug">
                    Italian Cellulose Acetate
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#3E3A35] leading-snug sm:leading-relaxed">
                    Hypoallergenic bio-acetate tumbled in beechwood chips for 72 hours for organic lustre.
                  </p>
                </div>
                <div className="p-3 sm:p-5 bg-[#FFFFFF] border border-[#111111]/15 space-y-1 sm:space-y-1.5">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6E5432]" strokeWidth={1.75} />
                  <h3 className="font-serif text-[15px] sm:text-xl font-medium text-[#111111] leading-snug">
                    Sabae Beta-Titanium
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#3E3A35] leading-snug sm:leading-relaxed">
                    Corrosion-proof memory titanium engineered for balanced temple poise and 14g lightness.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] sm:aspect-[4/3] bg-[#E6DFD2] overflow-hidden border border-[#111111]/18">
                <img
                  src="/images/editorial/editorial-craftsmanship.jpg"
                  alt="Hand-polished acetate and champagne gold hinge craftsmanship"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. NEWSLETTER SUBSCRIPTION SECTION */}
      <section className="bg-[#E6DFD2] border-t border-[#111111]/18 sm:border-[#111111]/15 py-14 sm:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6E5432]">
            Private Dispatch
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">
            Join the KLARA Atelier List
          </h2>
          <p className="text-sm text-[#3E3A35] leading-relaxed">
            Early access to numbered seasonal releases, architectural lookbooks, and complimentary
            10% welcome privilege with code{' '}
            <span className="font-mono font-semibold text-[#111111]">KLARA10</span>.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="max-w-md mx-auto flex flex-col sm:flex-row gap-2.5 pt-2"
            noValidate
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                if (newsletterStatus !== 'idle') setNewsletterStatus('idle');
              }}
              placeholder="you@domain.com"
              aria-label="Email address"
              className="flex-1 px-4 py-3.5 bg-[#FFFFFF] border border-[#111111]/25 text-sm text-[#111111] placeholder:text-[#3E3A35]/70 focus:outline-none focus:border-[#111111]"
            />
            <button
              type="submit"
              disabled={newsletterStatus === 'loading'}
              className="px-7 py-3.5 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.2em] hover:bg-[#2a2a2a] transition-colors inline-flex items-center justify-center gap-2 shrink-0"
            >
              {newsletterStatus === 'success' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#D4B88C]" /> Joined
                </>
              ) : (
                'Subscribe'
              )}
            </button>
          </form>
          {newsletterStatus === 'error' && (
            <p className="text-xs text-[#8F281E]">Please enter a valid email address.</p>
          )}
          {newsletterStatus === 'success' && (
            <p className="text-xs font-medium text-[#6E5432]">
              Thank you. Your private atelier dispatch is confirmed.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

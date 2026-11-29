import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Camera, Check, Play, ScanFace, Sparkles } from 'lucide-react';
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
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '14%']
  );

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('idle');

  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 3);
  const bestsellingProducts = PRODUCTS.filter((p) => p.bestseller).slice(0, 4);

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
    <div className="bg-[#F5F1E9] text-[#171717]">
      {/* 3. HERO CAMPAIGN SECTION */}
      <section
        ref={heroRef}
        className="relative min-h-[78vh] sm:min-h-[84vh] lg:min-h-[88vh] flex items-end lg:items-center overflow-hidden border-b border-[#171717]/10"
      >
        <motion.div
          style={{ y: heroImageY }}
          className="absolute inset-0 z-0"
        >
          <img
            src="/images/editorial/hero-campaign.jpg"
            alt="KLARA Autumn/Winter Optical & Sun Campaign"
            className="w-full h-full object-cover object-[72%_20%] sm:object-center"
          />
          {/* Subtle directional ivory gradient for effortless editorial legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#F5F1E9] via-[#F5F1E9]/55 to-transparent lg:bg-gradient-to-r lg:from-[#F5F1E9]/95 lg:via-[#F5F1E9]/55 lg:to-transparent" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl space-y-6"
          >
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F58] font-medium">
              Edition 04 · Sun & Optical Atelier
            </p>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[4.5rem] leading-[1.02] text-[#171717] font-normal">
              See Yourself <br />
              <span className="italic font-normal text-[#9B7F58]">Differently.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#171717]/80 leading-relaxed max-w-md">
              Sculptural frames milled from Italian Mazzucchelli acetate and Sabae
              beta-titanium. Quiet architectural luxury engineered for everyday poise.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.2em] hover:bg-[#2b2b2b] transition-colors inline-flex items-center gap-2.5"
              >
                Explore Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/virtual-try-on"
                className="px-7 py-3.5 bg-[#F5F1E9]/90 backdrop-blur-xs border border-[#171717]/25 text-[#171717] text-xs uppercase tracking-[0.2em] hover:border-[#171717] hover:bg-[#FFFFFF] transition-colors inline-flex items-center gap-2"
              >
                <Camera className="w-3.5 h-3.5 text-[#B69A72]" /> Virtual Try-On
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. FEATURED COLLECTION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-lg">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#B69A72]">
              Curated Capsule
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717]">
              Featured Silhouettes
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#171717] border-b border-[#171717]/30 pb-1 hover:border-[#B69A72] hover:text-[#B69A72] transition-colors self-start md:self-auto"
          >
            View All 14 Frames <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {featuredProducts.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group bg-[#FFFFFF] border border-[#171717]/8 overflow-hidden flex flex-col"
            >
              <Link to={`/product/${product.slug}`} className="block aspect-[4/3] bg-[#EBE5D9] overflow-hidden">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </Link>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#B69A72]">
                    {product.category} · {product.shape}
                  </span>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-2xl text-[#171717]">{product.name}</h3>
                    <span className="text-sm font-medium tabular-nums">
                      {formatINR(product.price)}
                    </span>
                  </div>
                  <p className="text-sm text-[#5A554E] line-clamp-2">{product.description}</p>
                </div>
                <Link
                  to={`/product/${product.slug}`}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#171717] group-hover:text-[#B69A72] transition-colors pt-2"
                >
                  Discover Piece <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. BESTSELLING EYEWEAR PRODUCTS */}
      <section className="bg-[#EBE5D9]/65 border-y border-[#171717]/10 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F58]">
                Most Requested
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717]">
                Signature Bestsellers
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs uppercase tracking-[0.18em] text-[#171717] hover:text-[#B69A72] inline-flex items-center gap-2"
            >
              Shop Full Archive <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellingProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. SUNGLASSES & OPTICAL COLLECTIONS SPLIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Sunglasses */}
          <Link
            to="/shop?category=Sunglasses"
            className="group relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/3] overflow-hidden bg-[#EBE5D9] block border border-[#171717]/10"
          >
            <img
              src="/images/editorial/editorial-sunglasses.jpg"
              alt="KLARA Sunglasses Collection"
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/78 via-[#171717]/20 to-transparent" />
            <div className="absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8 text-[#F5F1E9] space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#B69A72]">
                UV400 & Polarized Optics
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl">The Sun Collection</h3>
              <p className="text-sm text-[#D9D3C8] max-w-sm">
                Sculpted cellulose acetate and Sabae titanium frames calibrated for bright daylight.
              </p>
              <span className="inline-flex items-center gap-2 pt-2 text-xs uppercase tracking-[0.2em] border-b border-[#B69A72] pb-1">
                Shop Sunglasses <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          {/* Optical */}
          <Link
            to="/shop?category=Optical"
            className="group relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/3] overflow-hidden bg-[#EBE5D9] block border border-[#171717]/10"
          >
            <img
              src="/images/editorial/editorial-optical.jpg"
              alt="KLARA Optical Frames Collection"
              loading="lazy"
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/78 via-[#171717]/20 to-transparent" />
            <div className="absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8 text-[#F5F1E9] space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#B69A72]">
                Prescription & Blue-Light Ready
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl">Optical Architecture</h3>
              <p className="text-sm text-[#D9D3C8] max-w-sm">
                Featherweight wirework and balanced panto silhouettes for effortless daily focus.
              </p>
              <span className="inline-flex items-center gap-2 pt-2 text-xs uppercase tracking-[0.2em] border-b border-[#B69A72] pb-1">
                Shop Optical Frames <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 7. VIRTUAL TRY-ON PROMOTIONAL SECTION */}
      <section className="bg-[#FFFFFF] border-y border-[#171717]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F5F1E9] border border-[#171717]/10 text-[11px] uppercase tracking-[0.22em] text-[#9B7F58]">
              <Camera className="w-3.5 h-3.5" /> Real-Time Landmark Fitting
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717] leading-tight">
              Try Every Frame Live, Before It Arrives
            </h2>
            <p className="text-sm sm:text-base text-[#5A554E] leading-relaxed max-w-lg">
              Powered by real-time browser facial landmark tracking, the KLARA Digital Mirror
              aligns bridge width, lens tilt, and colourways naturally to your face in seconds—with
              full privacy and zero photo uploads required.
            </p>
            <div className="grid grid-cols-3 gap-4 py-3 border-y border-[#171717]/10 text-xs">
              <div>
                <p className="font-serif text-xl text-[#171717]">468</p>
                <p className="text-[#5A554E] mt-0.5">Facial Landmarks</p>
              </div>
              <div>
                <p className="font-serif text-xl text-[#171717]">14</p>
                <p className="text-[#5A554E] mt-0.5">Live Frame Models</p>
              </div>
              <div>
                <p className="font-serif text-xl text-[#171717]">100%</p>
                <p className="text-[#5A554E] mt-0.5">On-Device Private</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/virtual-try-on"
                className="px-7 py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.2em] hover:bg-[#2b2b2b] transition-colors inline-flex items-center gap-2"
              >
                Launch Virtual Try-On <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative aspect-[4/4.6] max-w-md mx-auto bg-[#EBE5D9] overflow-hidden border border-[#171717]/10">
              <img
                src="/images/editorial/editorial-tryon.jpg"
                alt="KLARA Virtual Try-On Experience"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
              {/* Subtle optical alignment framing marks */}
              <div className="absolute inset-6 border border-[#F5F1E9]/40 pointer-events-none">
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#171717]/80 text-[#F5F1E9] text-[10px] uppercase tracking-[0.2em]">
                  MONOLITH 03 · Fitted
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FACE SHAPE FINDER PROMOTIONAL SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/4.6] max-w-md mx-auto bg-[#EBE5D9] overflow-hidden border border-[#171717]/10">
              <img
                src="/images/editorial/editorial-faceshape.jpg"
                alt="KLARA Face Shape Proportion Study"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#EBE5D9] text-[11px] uppercase tracking-[0.22em] text-[#9B7F58]">
              <ScanFace className="w-3.5 h-3.5" /> Facial Proportion Guide
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717] leading-tight">
              Tailored Proportions for Your Bone Structure
            </h2>
            <p className="text-sm sm:text-base text-[#5A554E] leading-relaxed max-w-lg">
              Upload a portrait or use your camera for an instant geometric styling suggestion across
              Oval, Round, Square, Heart, and Diamond silhouettes.
            </p>
            <div className="flex flex-wrap gap-2">
              {['Oval', 'Round', 'Square', 'Heart', 'Diamond'].map((shape) => (
                <Link
                  key={shape}
                  to={`/face-shape-finder?shape=${shape}`}
                  className="px-4 py-2 bg-[#FFFFFF] border border-[#171717]/12 text-xs uppercase tracking-[0.16em] text-[#171717] hover:border-[#B69A72] hover:text-[#9B7F58] transition-colors"
                >
                  {shape}
                </Link>
              ))}
            </div>
            <div className="pt-2">
              <Link
                to="/face-shape-finder"
                className="px-7 py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.2em] hover:bg-[#2b2b2b] transition-colors inline-flex items-center gap-2"
              >
                Find Your Frame Shape <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. VIDEO COMMERCE / STYLE STORIES SECTION */}
      <section className="bg-[#171717] text-[#F5F1E9] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#B69A72]">
                Editorial Cinema
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#F5F1E9]">
                Style Stories in Motion
              </h2>
            </div>
            <Link
              to="/video-commerce"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#F5F1E9] border-b border-[#B69A72] pb-1 hover:text-[#B69A72] transition-colors self-start md:self-auto"
            >
              Watch & Shop All Reels <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STYLE_STORIES.map((story) => {
              const linked = PRODUCTS.find((p) => p.id === story.productId);
              return (
                <Link
                  key={story.id}
                  to={`/video-commerce?story=${story.id}`}
                  className="group relative aspect-[3/4] overflow-hidden bg-[#242424] border border-white/10 block"
                >
                  <img
                    src={story.poster}
                    alt={story.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/90 via-[#171717]/15 to-transparent" />
                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#F5F1E9]/15 backdrop-blur-md border border-white/25 flex items-center justify-center group-hover:bg-[#B69A72] group-hover:border-[#B69A72] group-hover:text-[#171717] transition-colors">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                  <div className="absolute inset-x-5 bottom-5 space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#B69A72]">
                      {story.subtitle}
                    </p>
                    <h3 className="font-serif text-2xl text-[#F5F1E9]">{story.title}</h3>
                    {linked && (
                      <p className="text-xs text-[#D9D3C8] flex items-center justify-between pt-1 border-t border-white/15">
                        <span>Featuring {linked.name}</span>
                        <span className="tabular-nums">{formatINR(linked.price)}</span>
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. BRAND STORY / CRAFTSMANSHIP SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#B69A72]">
              The KLARA Atelier
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717] leading-tight">
              Precision Optics, <br />
              Quiet Permanence.
            </h2>
            <p className="text-sm sm:text-base text-[#5A554E] leading-relaxed">
              Every KLARA frame passes through forty-two hand-finishing stages. From plant-derived
              Mazzucchelli cellulose acetate cured for six months to featherweight Sabae titanium
              hinges, our standard is accessible luxury built to age gracefully alongside you.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3">
              <div className="p-5 bg-[#FFFFFF] border border-[#171717]/8 space-y-1.5">
                <Sparkles className="w-4 h-4 text-[#B69A72]" strokeWidth={1.6} />
                <h3 className="font-serif text-xl text-[#171717]">Italian Cellulose Acetate</h3>
                <p className="text-xs text-[#5A554E] leading-relaxed">
                  Hypoallergenic bio-acetate tumbled in beechwood chips for 72 hours for organic lustre.
                </p>
              </div>
              <div className="p-5 bg-[#FFFFFF] border border-[#171717]/8 space-y-1.5">
                <Sparkles className="w-4 h-4 text-[#B69A72]" strokeWidth={1.6} />
                <h3 className="font-serif text-xl text-[#171717]">Sabae Beta-Titanium</h3>
                <p className="text-xs text-[#5A554E] leading-relaxed">
                  Corrosion-proof memory titanium engineered for balanced temple poise and 14g lightness.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] bg-[#EBE5D9] overflow-hidden border border-[#171717]/10">
              <img
                src="/images/editorial/editorial-craftsmanship.jpg"
                alt="Hand-polished acetate and champagne gold hinge craftsmanship"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 11. NEWSLETTER SUBSCRIPTION SECTION */}
      <section className="bg-[#EBE5D9] border-t border-[#171717]/10 py-16 sm:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F58]">
            Private Dispatch
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#171717]">
            Join the KLARA Atelier List
          </h2>
          <p className="text-sm text-[#5A554E] leading-relaxed">
            Early access to numbered seasonal releases, architectural lookbooks, and complimentary
            10% welcome privilege with code <span className="font-mono text-[#171717]">KLARA10</span>.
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
              className="flex-1 px-4 py-3.5 bg-[#FFFFFF] border border-[#171717]/15 text-sm text-[#171717] placeholder:text-[#5A554E]/60 focus:outline-none focus:border-[#B69A72]"
            />
            <button
              type="submit"
              disabled={newsletterStatus === 'loading'}
              className="px-7 py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.2em] hover:bg-[#2b2b2b] transition-colors inline-flex items-center justify-center gap-2 shrink-0"
            >
              {newsletterStatus === 'success' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#B69A72]" /> Joined
                </>
              ) : (
                'Subscribe'
              )}
            </button>
          </form>
          {newsletterStatus === 'error' && (
            <p className="text-xs text-[#9e3f35]">Please enter a valid email address.</p>
          )}
          {newsletterStatus === 'success' && (
            <p className="text-xs text-[#9B7F58]">
              Thank you. Your private atelier dispatch is confirmed.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Camera, Pause, Play, ShoppingBag, Volume2, VolumeX } from 'lucide-react';
import { STYLE_STORIES } from '../data/stories';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/format';

function StoryReelCard({ story, isActive, onSelect }) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [hasError, setHasError] = useState(false);
  const videoRef = React.useRef(null);

  const primaryProduct = PRODUCTS.find((p) => p.id === story.productId);

  const togglePlay = (e) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    setIsMuted((m) => !m);
  };

  return (
    <motion.div
      layout
      onClick={() => onSelect(story)}
      className={`group relative aspect-[3/4] bg-[#111111] overflow-hidden cursor-pointer border transition-all ${
        isActive
          ? 'border-[#6E5432] ring-2 ring-[#B69A72]'
          : 'border-[#111111]/25 hover:border-[#111111]'
      }`}
    >
      {hasError ? (
        <img
          src={story.poster}
          alt={story.title}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <video
          ref={videoRef}
          src={story.videoSrc}
          poster={story.poster}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/55 via-44% to-[#111111]/15 pointer-events-none" />

      {/* Controls */}
      <div className="absolute top-3.5 right-3.5 flex items-center gap-2 z-10">
        {!hasError && (
          <>
            <button
              type="button"
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-[#111111]/85 backdrop-blur-xs border border-white/30 text-[#FFFFFF] flex items-center justify-center hover:bg-[#D4B88C] hover:text-[#111111] transition-colors"
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="w-8 h-8 rounded-full bg-[#111111]/85 backdrop-blur-xs border border-white/30 text-[#FFFFFF] flex items-center justify-center hover:bg-[#D4B88C] hover:text-[#111111] transition-colors"
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </>
        )}
      </div>

      {/* Bottom Caption */}
      <div className="absolute inset-x-4 bottom-4 text-[#FFFFFF] space-y-1.5">
        <span className="inline-block px-2.5 py-0.5 bg-[#D4B88C] text-[#111111] text-[9px] font-semibold uppercase tracking-[0.2em]">
          {story.duration} Film
        </span>
        <h3 className="font-serif text-2xl leading-tight text-[#FFFFFF]">{story.title}</h3>
        <p className="text-xs text-[#E5E0D6]">{story.subtitle}</p>
        {primaryProduct && (
          <div className="pt-2 border-t border-white/25 flex items-center justify-between text-xs">
            <span className="text-[#FFFFFF] font-medium">{primaryProduct.name}</span>
            <span className="text-[#E2CCA8] font-medium uppercase tracking-[0.16em] text-[10px]">
              Shop This Look
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function VideoCommercePage() {
  const [searchParams] = useSearchParams();
  const { addToCart } = useStore();

  const initialStoryId = searchParams.get('story');
  const [selectedStoryId, setSelectedStoryId] = useState(null);
  const activeStory =
    STYLE_STORIES.find((s) => s.id === (selectedStoryId || initialStoryId)) || STYLE_STORIES[0];
  const setActiveStory = (story) => setSelectedStoryId(story.id);

  const lookProducts = activeStory.featuredLooks
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div className="bg-[#F5F1E9] min-h-screen">
      {/* Editorial Header */}
      <section className="border-b border-[#111111]/15 bg-[#111111] text-[#F5F1E9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D4B88C] mb-2">
            Video Commerce · Editorial Lookbook
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <h1 className="font-serif text-4xl sm:text-5xl text-[#FFFFFF]">
                Style Stories in Motion
              </h1>
              <p className="text-sm text-[#E5E0D6] leading-relaxed">
                Select any campaign reel below to inspect frame proportions in motion and shop the
                exact KLARA pieces styled in each film.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#D4B88C] border-b border-[#D4B88C] pb-1 self-start md:self-auto hover:text-[#FFFFFF]"
            >
              Browse Full Catalog <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Vertical Video Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {STYLE_STORIES.map((story) => (
              <StoryReelCard
                key={story.id}
                story={story}
                isActive={activeStory.id === story.id}
                onSelect={setActiveStory}
              />
            ))}
          </div>

          {/* Shop This Look Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FFFFFF] border border-[#111111]/15 p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#111111]/12 pb-4 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#6E5432]">
                Shop This Look
              </p>
              <h2 className="font-serif text-3xl text-[#111111]">{activeStory.title}</h2>
              <p className="text-xs text-[#3E3A35] leading-relaxed">
                {activeStory.editorialNote}
              </p>
            </div>

            <div className="space-y-5">
              {lookProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="p-4 bg-[#F5F1E9] border border-[#111111]/15 space-y-3"
                >
                  <div className="flex gap-4">
                    <Link
                      to={`/product/${product.slug}`}
                      className="w-24 h-20 bg-[#E6DFD2] border border-[#111111]/12 shrink-0 overflow-hidden"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <Link
                          to={`/product/${product.slug}`}
                          className="font-serif text-xl font-medium text-[#111111] hover:text-[#6E5432]"
                        >
                          {product.name}
                        </Link>
                        <span className="text-sm font-semibold text-[#111111] tabular-nums">
                          {formatINR(product.price)}
                        </span>
                      </div>
                      <p className="text-xs text-[#3E3A35] mt-0.5">
                        {index === 0 ? 'Worn in Film' : 'Suggested Pairing'} · {product.shape}
                      </p>
                      <p className="text-[11px] text-[#3E3A35] mt-1">{product.material}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => addToCart(product, product.variants[0].name, 1, true)}
                      className="col-span-2 py-2.5 px-3 bg-[#111111] text-[#F5F1E9] text-[10px] font-medium uppercase tracking-[0.16em] hover:bg-[#2a2a2a] transition-colors flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3 h-3" /> Add to Bag
                    </button>
                    <Link
                      to={`/virtual-try-on?product=${product.slug}`}
                      className="py-2.5 px-2 border border-[#111111]/30 bg-[#FFFFFF] text-[#111111] text-[10px] font-medium uppercase tracking-[0.14em] hover:bg-[#111111] hover:text-[#F5F1E9] flex items-center justify-center gap-1 transition-colors"
                    >
                      <Camera className="w-3 h-3 text-[#B69A72]" /> Try
                    </Link>
                  </div>

                  <Link
                    to={`/product/${product.slug}`}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#3E3A35] hover:text-[#111111]"
                  >
                    Inspect Full Specifications <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

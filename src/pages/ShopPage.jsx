import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  PRODUCTS,
  PRODUCT_COLORS,
  PRODUCT_MATERIALS,
  PRODUCT_SHAPES,
} from '../data/products';
import { ProductCard } from '../components/product/ProductCard';

function FilterControls({
  shape,
  setShape,
  material,
  setMaterial,
  color,
  setColor,
  activeFilterCount,
  resetAllFilters,
}) {
  return (
    <div className="space-y-7">
      {/* Frame Shape */}
      <div className="space-y-3">
        <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#5A554E] font-medium">
          Silhouette
        </h3>
        <div className="flex flex-wrap gap-2">
          {PRODUCT_SHAPES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setShape(s)}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                shape === s
                  ? 'bg-[#171717] text-[#F5F1E9] border-[#171717]'
                  : 'bg-transparent text-[#171717] border-[#171717]/15 hover:border-[#171717]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Material */}
      <div className="space-y-3">
        <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#5A554E] font-medium">
          Material
        </h3>
        <div className="space-y-1.5">
          {PRODUCT_MATERIALS.map((mat) => (
            <button
              key={mat}
              type="button"
              onClick={() => setMaterial(mat)}
              className={`w-full text-left px-3 py-2 text-xs border transition-colors flex items-center justify-between ${
                material === mat
                  ? 'bg-[#FFFFFF] border-[#B69A72] text-[#171717] font-medium'
                  : 'bg-transparent border-transparent text-[#5A554E] hover:text-[#171717] hover:bg-[#EBE5D9]/60'
              }`}
            >
              <span>{mat}</span>
              {material === mat && <span className="w-1.5 h-1.5 rounded-full bg-[#B69A72]" />}
            </button>
          ))}
        </div>
      </div>

      {/* Frame Finish / Colour */}
      <div className="space-y-3">
        <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#5A554E] font-medium">
          Frame Finish
        </h3>
        <div className="space-y-1.5">
          {PRODUCT_COLORS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setColor(col)}
              className={`w-full text-left px-3 py-2 text-xs border transition-colors flex items-center justify-between ${
                color === col
                  ? 'bg-[#FFFFFF] border-[#B69A72] text-[#171717] font-medium'
                  : 'bg-transparent border-transparent text-[#5A554E] hover:text-[#171717] hover:bg-[#EBE5D9]/60'
              }`}
            >
              <span>{col}</span>
              {color === col && <span className="w-1.5 h-1.5 rounded-full bg-[#B69A72]" />}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="w-full py-2.5 border border-[#171717]/25 text-xs uppercase tracking-[0.18em] text-[#171717] hover:bg-[#171717] hover:text-[#F5F1E9] transition-colors"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );
}

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef(null);

  const category = searchParams.get('category') || 'All';
  const shape = searchParams.get('shape') || 'All';

  const [color, setColor] = useState('All');
  const [material, setMaterial] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get('focus') === 'search') {
      setTimeout(() => searchInputRef.current?.focus(), 120);
    }
  }, [searchParams]);

  const updateCategory = (nextCat) => {
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'All') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next, { replace: true });
  };

  const setShape = (nextShape) => {
    const next = new URLSearchParams(searchParams);
    if (nextShape === 'All') next.delete('shape');
    else next.set('shape', nextShape);
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setColor('All');
    setMaterial('All');
    setSortBy('featured');
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (shape !== 'All' && p.shape !== shape) return false;
      if (material !== 'All' && p.material !== material) return false;
      if (
        color !== 'All' &&
        p.color !== color &&
        !p.variants.some((v) => v.name.toLowerCase().includes(color.toLowerCase().split(' ')[0]))
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${p.name} ${p.subtitle} ${p.shape} ${p.color} ${p.material} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'bestseller') {
      list = [...list].sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
    }
    return list;
  }, [category, shape, color, material, sortBy, searchQuery]);

  const activeFilterCount = [
    category !== 'All',
    shape !== 'All',
    color !== 'All',
    material !== 'All',
    searchQuery.trim() !== '',
  ].filter(Boolean).length;

  return (
    <div className="bg-[#F5F1E9] min-h-screen">
      {/* Editorial Header */}
      <section className="border-b border-[#171717]/10 bg-[#EBE5D9]/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#B69A72] mb-2">
            KLARA Optical & Sun Archive
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#171717]">
                {category === 'All' ? 'The Complete Collection' : `${category} Collection`}
              </h1>
              <p className="text-sm text-[#5A554E] mt-2 max-w-xl">
                Fourteen precision-balanced silhouettes spanning Italian cellulose acetate and
                featherweight Japanese titanium.
              </p>
            </div>

            {/* Category Tabs */}
            <div className="inline-flex border border-[#171717]/15 bg-[#F5F1E9] p-1 self-start">
              {['All', 'Sunglasses', 'Optical'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateCategory(cat)}
                  className={`px-4 sm:px-5 py-2 text-xs uppercase tracking-[0.16em] transition-colors ${
                    category === cat
                      ? 'bg-[#171717] text-[#F5F1E9]'
                      : 'text-[#5A554E] hover:text-[#171717]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Toolbar: Search + Sort + Mobile Filter Toggle */}
      <div className="border-b border-[#171717]/10 bg-[#F5F1E9] sticky top-[61px] sm:top-[69px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-[#171717]/20 text-xs uppercase tracking-[0.15em] bg-[#FFFFFF]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5A554E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search silhouette, colour, material..."
                aria-label="Search eyewear"
                className="w-full pl-9 pr-3 py-2 bg-[#FFFFFF] border border-[#171717]/15 text-xs text-[#171717] placeholder:text-[#5A554E]/70 focus:outline-none focus:border-[#B69A72]"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-[#5A554E] hidden sm:inline tabular-nums">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'frame' : 'frames'}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="px-3 py-2 bg-[#FFFFFF] border border-[#171717]/15 text-xs text-[#171717] focus:outline-none focus:border-[#B69A72]"
            >
              <option value="featured">Sort: Curated</option>
              <option value="bestseller">Sort: Bestsellers</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid + Desktop Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-36">
              <FilterControls
                shape={shape}
                setShape={setShape}
                material={material}
                setMaterial={setMaterial}
                color={color}
                setColor={setColor}
                activeFilterCount={activeFilterCount}
                resetAllFilters={resetAllFilters}
              />
            </div>
          </aside>

          {/* Product Grid */}
          <main className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#171717]/10 p-12 text-center space-y-4">
                <h2 className="font-serif text-3xl text-[#171717]">No frames match your selection</h2>
                <p className="text-sm text-[#5A554E] max-w-md mx-auto">
                  Try clearing one or more silhouette, finish, or material filters to view the full
                  KLARA archive.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-6 py-3 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em]"
                >
                  Show All 14 Frames
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product, idx) => (
                  <ProductCard key={product.id} product={product} index={idx} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-[#171717]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="fixed top-0 left-0 bottom-0 w-[85%] max-w-xs bg-[#F5F1E9] z-10 p-6 overflow-y-auto flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#171717]/10">
                  <h2 className="font-serif text-2xl text-[#171717]">Filter Archive</h2>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-1.5 text-[#171717]"
                    aria-label="Close filters"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <FilterControls
                  shape={shape}
                  setShape={setShape}
                  material={material}
                  setMaterial={setMaterial}
                  color={color}
                  setColor={setColor}
                  activeFilterCount={activeFilterCount}
                  resetAllFilters={resetAllFilters}
                />
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-8 w-full py-3 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em]"
              >
                View {filteredProducts.length} Results
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

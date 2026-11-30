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
    <div className="space-y-7 bg-[#FFFFFF] border border-[#111111]/15 p-5">
      {/* Frame Shape */}
      <div className="space-y-3">
        <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#111111] font-semibold">
          Silhouette
        </h3>
        <div className="flex flex-wrap gap-2">
          {PRODUCT_SHAPES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setShape(s)}
              className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                shape === s
                  ? 'bg-[#111111] text-[#F5F1E9] border-[#111111]'
                  : 'bg-[#F5F1E9] text-[#111111] border-[#111111]/20 hover:border-[#111111]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Material */}
      <div className="space-y-2.5 pt-4 border-t border-[#111111]/12">
        <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#111111] font-semibold">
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
                  ? 'bg-[#F5F1E9] border-[#111111] text-[#111111] font-semibold'
                  : 'bg-transparent border-transparent text-[#3E3A35] hover:text-[#111111] hover:bg-[#F5F1E9]/70'
              }`}
            >
              <span>{mat}</span>
              {material === mat && <span className="w-2 h-2 rounded-full bg-[#6E5432]" />}
            </button>
          ))}
        </div>
      </div>

      {/* Frame Finish / Colour */}
      <div className="space-y-2.5 pt-4 border-t border-[#111111]/12">
        <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#111111] font-semibold">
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
                  ? 'bg-[#F5F1E9] border-[#111111] text-[#111111] font-semibold'
                  : 'bg-transparent border-transparent text-[#3E3A35] hover:text-[#111111] hover:bg-[#F5F1E9]/70'
              }`}
            >
              <span>{col}</span>
              {color === col && <span className="w-2 h-2 rounded-full bg-[#6E5432]" />}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="w-full py-2.5 bg-[#FFFFFF] border border-[#111111] text-xs font-medium uppercase tracking-[0.18em] text-[#111111] hover:bg-[#111111] hover:text-[#F5F1E9] transition-colors"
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
      <section className="border-b border-[#111111]/15 bg-[#E6DFD2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6E5432] mb-2">
            KLARA Optical & Sun Archive
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">
                {category === 'All' ? 'The Complete Collection' : `${category} Collection`}
              </h1>
              <p className="text-sm text-[#3E3A35] mt-2 max-w-xl">
                Fourteen precision-balanced silhouettes spanning Italian cellulose acetate and
                featherweight Japanese titanium.
              </p>
            </div>

            {/* Category Tabs */}
            <div className="inline-flex border border-[#111111]/25 bg-[#FFFFFF] p-1 self-start">
              {['All', 'Sunglasses', 'Optical'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateCategory(cat)}
                  className={`px-4 sm:px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                    category === cat
                      ? 'bg-[#111111] text-[#F5F1E9]'
                      : 'text-[#3E3A35] hover:text-[#111111]'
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
      <div className="border-b border-[#111111]/15 bg-[#F5F1E9] sticky top-[61px] sm:top-[69px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:flex-1 min-w-0 max-w-md">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden shrink-0 inline-flex items-center gap-1.5 px-3 py-2 border border-[#111111]/30 text-xs font-medium uppercase tracking-[0.14em] bg-[#FFFFFF] text-[#111111]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#3E3A35] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search silhouette, colour..."
                aria-label="Search eyewear"
                className="w-full min-w-0 pl-9 pr-3 py-2 bg-[#FFFFFF] border border-[#111111]/25 text-xs text-[#111111] placeholder:text-[#3E3A35]/70 focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
            <span className="text-xs font-medium text-[#3E3A35] tabular-nums">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'frame' : 'frames'}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="px-3 py-2 bg-[#FFFFFF] border border-[#111111]/25 text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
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
              <div className="bg-[#FFFFFF] border border-[#111111]/15 p-12 text-center space-y-4">
                <h2 className="font-serif text-3xl text-[#111111]">No frames match your selection</h2>
                <p className="text-sm text-[#3E3A35] max-w-md mx-auto">
                  Try clearing one or more silhouette, finish, or material filters to view the full
                  KLARA archive.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-6 py-3 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.18em]"
                >
                  Show All 14 Frames
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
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
              className="fixed inset-0 bg-[#111111]/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="fixed top-0 left-0 bottom-0 w-[85%] max-w-xs bg-[#F5F1E9] z-10 p-6 overflow-y-auto flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#111111]/15">
                  <h2 className="font-serif text-2xl text-[#111111]">Filter Archive</h2>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-1.5 text-[#111111]"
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
                className="mt-8 w-full py-3 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.18em]"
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

import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { KlaraLogo } from '../brand/KlaraLogo';
import { useStore } from '../../context/StoreContext';

const NAV_LINKS = [
  { label: 'Shop', to: '/shop' },
  { label: 'Virtual Try-On', to: '/virtual-try-on' },
  { label: 'Face Finder', to: '/face-shape-finder' },
  { label: 'Style Stories', to: '/video-commerce' },
];

export function Navbar() {
  const { totals, wishlist, setIsCartOpen, setIsWishlistOpen } = useStore();
  const location = useLocation();
  const [mobileRouteKey, setMobileRouteKey] = useState(null);
  const currentRouteKey = `${location.pathname}${location.search}`;
  const mobileOpen = mobileRouteKey === currentRouteKey;
  const setMobileOpen = (open) => setMobileRouteKey(open ? currentRouteKey : null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#F5F1E9]/98 backdrop-blur-md border-b border-[#111111]/15 py-3.5 shadow-[0_2px_12px_rgba(17,17,17,0.04)]'
            : 'bg-[#F5F1E9]/95 backdrop-blur-sm border-b border-[#111111]/12 py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Trigger + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#111111] hover:bg-[#E6DFD2] transition-colors rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <Link
              to="/"
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded"
              aria-label="KLARA Home"
            >
              <KlaraLogo />
            </Link>
          </div>

          {/* Center: Simplified Desktop Editorial Navigation */}
          <nav className="hidden lg:flex items-center gap-9" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const active =
                item.to === '/shop'
                  ? location.pathname === '/shop' || location.pathname.startsWith('/product/')
                  : location.pathname === item.to;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`relative text-[12px] uppercase tracking-[0.18em] transition-colors py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-xs ${
                    active
                      ? 'text-[#111111] font-semibold'
                      : 'text-[#3E3A35] hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="klara-nav-underline"
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#6E5432]"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Utility Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              to="/shop?focus=search"
              className="p-2 text-[#111111] hover:bg-[#E6DFD2] transition-colors rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              aria-label="Search collection"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </Link>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 text-[#111111] hover:bg-[#E6DFD2] transition-colors rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              aria-label={`Open wishlist (${wishlist.length} items)`}
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#111111] text-[#F5F1E9] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 bg-[#111111] text-[#F5F1E9] hover:bg-[#2a2a2a] transition-colors rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9]"
              aria-label={`Open shopping bag (${totals.itemCount} items)`}
            >
              <ShoppingBag className="w-[15px] h-[15px]" strokeWidth={1.75} />
              <span className="text-xs font-medium tracking-wider tabular-nums">
                {totals.itemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Editorial Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#111111]/55 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 bottom-0 w-[86%] max-w-sm bg-[#F5F1E9] z-10 flex flex-col justify-between p-6 border-r border-[#111111]/15 overflow-y-auto"
              aria-label="Mobile Navigation"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#111111]/15">
                  <KlaraLogo showSubtext />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-2 -mr-2 text-[#111111] hover:bg-[#E6DFD2] rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-5 h-5" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="mt-7 flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="py-4 border-b border-[#111111]/12 font-serif text-2xl text-[#111111] hover:text-[#6E5432] transition-colors flex items-center justify-between"
                    >
                      <span>{item.label}</span>
                      <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#3E3A35]">
                        Explore
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-8 mt-8 border-t border-[#111111]/15 space-y-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#3E3A35]">
                  See Yourself Differently.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setIsWishlistOpen(true);
                    }}
                    className="py-3 px-4 bg-[#FFFFFF] border border-[#111111]/30 text-xs uppercase tracking-[0.16em] text-[#111111] hover:bg-[#111111] hover:text-[#F5F1E9] transition-colors"
                  >
                    Wishlist ({wishlist.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setIsCartOpen(true);
                    }}
                    className="py-3 px-4 bg-[#111111] text-[#F5F1E9] text-xs uppercase tracking-[0.16em] hover:bg-[#2a2a2a] transition-colors"
                  >
                    Bag ({totals.itemCount})
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

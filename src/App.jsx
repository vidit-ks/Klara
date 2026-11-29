import React from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider } from './context/StoreContext';
import { AnnouncementBar } from './components/layout/AnnouncementBar';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/layout/CartDrawer';
import { WishlistDrawer } from './components/layout/WishlistDrawer';
import { QuickViewModal } from './components/layout/QuickViewModal';
import { ToastContainer } from './components/layout/ToastContainer';
import { ScrollToTop } from './components/layout/ScrollToTop';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { VirtualTryOnPage } from './pages/VirtualTryOnPage';
import { FaceShapeFinderPage } from './pages/FaceShapeFinderPage';
import { VideoCommercePage } from './pages/VideoCommercePage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';

function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
      <p className="text-[11px] uppercase tracking-[0.26em] text-[#B69A72]">404</p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#171717]">Page Not Found</h1>
      <p className="text-sm text-[#5A554E]">
        The route you visited is unavailable. Return to the KLARA editorial archive.
      </p>
      <Link
        to="/"
        className="inline-block px-7 py-3.5 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em]"
      >
        Back to Home
      </Link>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/virtual-try-on" element={<VirtualTryOnPage />} />
          <Route path="/face-shape-finder" element={<FaceShapeFinderPage />} />
          <Route path="/video-commerce" element={<VideoCommercePage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-[#F5F1E9] text-[#171717]">
            <AnnouncementBar />
            <Navbar />
            <main className="flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
            <CartDrawer />
            <WishlistDrawer />
            <QuickViewModal />
            <ToastContainer />
          </div>
        </BrowserRouter>
      </StoreProvider>
    </MotionConfig>
  );
}

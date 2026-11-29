import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { KlaraLogo } from '../brand/KlaraLogo';
import { saveNewsletterEmail } from '../../lib/supabase';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setStatus('error');
      return;
    }
    setStatus('submitting');
    await saveNewsletterEmail(email);
    setStatus('success');
    setEmail('');
  };

  return (
    <footer className="bg-[#111111] text-[#F5F1E9] border-t border-white/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <KlaraLogo tone="light" showSubtext />
            <p className="text-sm text-[#E5E0D6] leading-relaxed max-w-sm">
              Architectural eyewear shaped from Japanese beta-titanium and Italian
              Mazzucchelli cellulose acetate. Crafted for clarity, balance, and quiet permanence.
            </p>
            <p className="font-serif italic text-lg text-[#D4B88C]">
              “See Yourself Differently.”
            </p>
          </div>

          {/* Collections */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#D4B88C] font-medium">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E5E0D6]">
              <li>
                <Link to="/shop" className="hover:text-[#FFFFFF] underline-offset-4 hover:underline transition-colors">
                  All Eyewear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Sunglasses" className="hover:text-[#FFFFFF] underline-offset-4 hover:underline transition-colors">
                  Sunglasses
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Optical" className="hover:text-[#FFFFFF] underline-offset-4 hover:underline transition-colors">
                  Optical Frames
                </Link>
              </li>
              <li>
                <Link to="/video-commerce" className="hover:text-[#FFFFFF] underline-offset-4 hover:underline transition-colors">
                  Style Stories
                </Link>
              </li>
            </ul>
          </div>

          {/* Digital Atelier */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#D4B88C] font-medium">
              Digital Atelier
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E5E0D6]">
              <li>
                <Link to="/virtual-try-on" className="hover:text-[#FFFFFF] underline-offset-4 hover:underline transition-colors">
                  Virtual Try-On
                </Link>
              </li>
              <li>
                <Link to="/face-shape-finder" className="hover:text-[#FFFFFF] underline-offset-4 hover:underline transition-colors">
                  Face Shape Finder
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#FFFFFF] underline-offset-4 hover:underline transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/shop?shape=Aviator" className="hover:text-[#FFFFFF] underline-offset-4 hover:underline transition-colors">
                  Titanium Series
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#D4B88C] font-medium">
              Private Journal & Releases
            </h3>
            <p className="text-sm text-[#E5E0D6] leading-relaxed">
              Receive seasonal capsule lookbooks, private fitting invitations, and early edition access.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5" noValidate>
              <div className="flex items-stretch border border-white/30 focus-within:border-[#D4B88C] transition-colors bg-white/[0.06]">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  className="w-full bg-transparent px-4 py-3 text-sm text-[#FFFFFF] placeholder:text-[#D9D3C8]/75 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="px-4 bg-[#D4B88C] text-[#111111] hover:bg-[#e1caa5] transition-colors flex items-center justify-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
                  aria-label="Subscribe to KLARA newsletter"
                >
                  {status === 'success' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>
              {status === 'error' && (
                <p className="text-xs text-[#f2b3ab]">Please enter a valid email address.</p>
              )}
              {status === 'success' && (
                <p className="text-xs text-[#D4B88C]">
                  Welcome to KLARA. Your invitation is confirmed.
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#D9D3C8]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>© {CURRENT_YEAR} KLARA Optical Atelier</span>
            <span>Bengaluru · Mumbai · Milan</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>Demonstration Storefront · Razorpay Test Mode</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

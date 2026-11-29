import React from 'react';
import { Link } from 'react-router-dom';

export function AnnouncementBar() {
  return (
    <div className="bg-[#111111] text-[#F5F1E9] text-[11px] sm:text-xs tracking-[0.16em] uppercase py-2.5 px-4 text-center border-b border-white/15">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span>Complimentary Express Shipping Over ₹10,000</span>
        <span className="hidden sm:inline text-[#D4B88C]">·</span>
        <Link
          to="/virtual-try-on"
          className="hidden sm:inline underline underline-offset-4 decoration-[#D4B88C] hover:text-[#D4B88C] transition-colors"
        >
          Live Virtual Try-On Now Open
        </Link>
        <span className="hidden md:inline text-[#D4B88C]">·</span>
        <span className="hidden md:inline text-[#E8E2D6]">Use Code KLARA10 for 10% Off</span>
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';

export function AnnouncementBar() {
  return (
    <div className="bg-[#171717] text-[#F5F1E9] text-[11px] sm:text-xs tracking-[0.16em] uppercase py-2.5 px-4 text-center border-b border-white/10">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span>Complimentary Express Shipping Over ₹10,000</span>
        <span className="hidden sm:inline text-[#B69A72]">·</span>
        <Link
          to="/virtual-try-on"
          className="hidden sm:inline underline underline-offset-4 decoration-[#B69A72]/70 hover:text-[#B69A72] transition-colors"
        >
          Live Virtual Try-On Now Open
        </Link>
        <span className="hidden md:inline text-[#B69A72]">·</span>
        <span className="hidden md:inline text-[#D9D3C8]">Use Code KLARA10 for 10% Off</span>
      </div>
    </div>
  );
}

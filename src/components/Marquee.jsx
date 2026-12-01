'use client';

import React from 'react';
import siteConfig from '@/data/site-config.json';

export default function Marquee() {
  const marqueeItems = siteConfig.marqueeText || [
    "MINISFIND ORIGINALS",
    "FREE PREPAID SHIPPING ABOVE ₹499",
    "100% COMBED BIO-WASHED COTTON",
    "ZERO-CURL COLLAR PROMISE",
    "EASY 7-DAY DOORSTEP EXCHANGES"
  ];

  // Repeat items to ensure seamless loop
  const repeated = [...marqueeItems, ...marqueeItems];

  return (
    <div className="bg-[#0f0f11] text-white py-4 overflow-hidden border-y border-white/10 select-none">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {repeated.map((text, idx) => (
          <div key={idx} className="flex items-center mx-5 sm:mx-8">
            <span className="text-xs sm:text-sm font-extrabold tracking-widest uppercase font-mono">
              {text}
            </span>
            <span className="ml-5 sm:ml-8 w-2 h-2 rounded-full bg-brand-accent inline-block" />
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import siteConfig from '@/data/site-config.json';

export default function AnnouncementBar() {
  const announcements = siteConfig.announcements || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || announcements.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isPaused, announcements.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % announcements.length);
  };

  if (!announcements.length) return null;

  return (
    <div
      className="bg-[#0f0f11] text-white py-2 px-4 text-xs font-medium tracking-wide relative overflow-hidden select-none border-b border-white/10"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Store Announcement"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <button
          onClick={handlePrev}
          aria-label="Previous announcement"
          className="text-gray-400 hover:text-white transition p-1 focus:outline-none"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex-1 text-center truncate px-2 transition-opacity duration-300">
          <span className="inline-block animate-fade-in font-medium">
            {announcements[currentIndex]}
          </span>
        </div>

        <button
          onClick={handleNext}
          aria-label="Next announcement"
          className="text-gray-400 hover:text-white transition p-1 focus:outline-none"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductCarousel({ title, subtitle, viewAllLink, products = [] }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  // IntersectionObserver for fade-up on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [products]);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { clientWidth } = scrollRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (!products.length) return null;

  return (
    <section
      id="you-may-also-like"
      ref={sectionRef}
      className={`py-6 sm:py-10 transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8">
        {/* Centered Editorial Section Header */}
        <div className="relative flex items-center justify-center mb-4 sm:mb-6 px-3 sm:px-0">
          <div className="text-center">
            <h2 className="text-sm sm:text-lg font-bold tracking-[0.14em] text-[#786762] uppercase">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 absolute right-0 top-1/2 -translate-y-1/2">
            {viewAllLink && (
              <Link
                href={viewAllLink}
                className="text-xs font-bold text-[#FC6295] hover:opacity-80 uppercase tracking-wider inline-flex items-center gap-1 mr-2 transition"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className="p-2 border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className="p-2 border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tight Koskii Scroll Container (Zero Edge Margin, 4px seam, Zero Radius) */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex gap-[4px] sm:gap-2.5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 pt-1 no-scrollbar"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[44%] sm:w-[calc(33.33%-8px)] lg:w-[calc(20%-8px)] flex-shrink-0 snap-start"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

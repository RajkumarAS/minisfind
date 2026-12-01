'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import siteConfig from '@/data/site-config.json';

export default function HeroSlider() {
  const [slides, setSlides] = useState(siteConfig.heroSlides || []);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => {
        if (data?.heroSlides?.length) {
          setSlides(data.heroSlides);
        }
      })
      .catch((err) => console.log('Using fallback slides:', err));
  }, []);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  if (!slides.length) return null;

  return (
    <section
      className="relative w-full h-[520px] sm:h-[620px] lg:h-[700px] overflow-hidden bg-gray-950 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Hero Highlights"
    >
      {/* Slides Container */}
      {slides.map((slide, idx) => {
        const isActive = idx === current;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Background Image with Dark Vignette */}
            <div className="absolute inset-0">
              <picture className="w-full h-full block">
                {slide.mobileImage && (
                  <source
                    media="(max-width: 640px)"
                    srcSet={slide.mobileImage}
                  />
                )}
                <img
                  src={slide.image}
                  alt={slide.headline}
                  className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-[7000ms] ease-out"
                />
              </picture>
              {/* Desktop horizontal vignette */}
              <div className="hidden sm:block absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
              {/* Mobile vertical vignette */}
              <div className="sm:hidden block absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/10" />
            </div>

            {/* Slide Text Content */}
            <div className="relative z-20 h-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex flex-col justify-end sm:justify-center pb-14 sm:pb-0">
              <div className="max-w-2xl text-white space-y-4 sm:space-y-6">
                {/* Tag Pill */}
                {(slide.showTag ?? true) && slide.tag && (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold tracking-widest uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
                    <span>{slide.tag}</span>
                  </div>
                )}

                {/* Headline */}
                {(slide.showHeadline ?? true) && slide.headline && (
                  <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
                    {slide.headline}
                  </h1>
                )}

                {/* Subtext */}
                {(slide.showSubtext ?? true) && slide.subtext && (
                  <p className="text-sm sm:text-base lg:text-lg text-gray-200 font-normal leading-relaxed max-w-xl">
                    {slide.subtext}
                  </p>
                )}

                {/* CTA Buttons */}
                {(((slide.showCta ?? true) && slide.ctaText) ||
                  ((slide.showSecondaryCta ?? true) && slide.secondaryCtaText)) && (
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
                    {(slide.showCta ?? true) && slide.ctaText && (
                      <Link
                        href={slide.ctaLink || '/'}
                        className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-brand-accent text-white text-xs sm:text-sm font-bold uppercase tracking-wider hover:bg-brand-accent-hover transition-all shadow-lg hover:shadow-brand-accent/30 group"
                      >
                        <span>{slide.ctaText}</span>
                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    )}

                    {(slide.showSecondaryCta ?? true) && slide.secondaryCtaText && (
                      <Link
                        href={slide.secondaryCtaLink || '/'}
                        className="inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-xs sm:text-sm font-semibold tracking-wider transition border border-white/20"
                      >
                        <span>{slide.secondaryCtaText}</span>
                      </Link>
                    )}
                  </div>
                )}

                {/* Badge text */}
                {(slide.showBadge ?? true) && slide.badgeText && (
                  <div className="pt-2 text-xs text-gray-400 font-medium flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{slide.badgeText}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/30 hover:bg-black/70 backdrop-blur-md text-white flex items-center justify-center transition border border-white/10"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/30 hover:bg-black/70 backdrop-blur-md text-white flex items-center justify-center transition border border-white/10"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Slide Dots Indicator */}
      <div className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === current ? 'w-8 bg-brand-accent' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

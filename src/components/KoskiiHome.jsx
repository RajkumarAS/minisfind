'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Star, ShieldCheck, Sparkles, Truck, RotateCcw } from 'lucide-react';
import ProductCard from './ProductCard';
import ReviewPopupModal from './ReviewPopupModal';
import staticProducts from '@/data/products.json';
import staticReviews from '@/data/reviews.json';

const DEFAULT_BANNERS = [
  {
    id: 'b1',
    scriptTag: 'The Grand',
    title: 'Wedding',
    subtitle: 'SALE • FLAT 20–50% OFF',
    tags: 'SAREES  |  DRESS MATERIALS  |  KURTA SETS  |  LEHENGAS',
    cta: 'SHOP NOW',
    href: '/collections/sarees',
    image: '/images/landing-banner-silk-sarees.jpg',
  },
  {
    id: 'b2',
    scriptTag: 'Signature',
    title: 'Festive Edit',
    subtitle: 'UP TO 40% OFF ON BESTSELLERS',
    tags: 'PURE SILKS  |  STONEWORK CHIFFONS  |  BRIDAL TROUSSEAU',
    cta: 'SHOP NOW',
    href: '/collections/lehengas',
    image: '/images/hero-scallop-section.jpg',
  },
  {
    id: 'b3',
    scriptTag: 'Timeless',
    title: 'Bridal Lookbook',
    subtitle: 'HANDCRAFTED FOR EVERY CEREMONY',
    tags: 'HALDI  |  MEHENDI  |  SANGEET  |  RECEPTION',
    cta: 'EXPLORE COLLECTION',
    href: '/collections/all',
    image: '/images/wedding-bride.jpg',
  },
];

const DEFAULT_CATEGORIES = [
  {
    title: 'SAREES',
    image: '/images/cat-sarees.png',
    href: '/collections/sarees',
  },
  {
    title: 'KURTA SETS',
    image: '/images/cat-kurta-sets.png',
    href: '/collections/kurtis',
  },
  {
    title: 'DRESS MATERIALS',
    image: '/images/cat-dress-materials.png',
    href: '/collections/festive',
  },
  {
    title: 'LEHENGAS',
    image: '/images/cat-lehengas.png',
    href: '/collections/lehengas',
  },
  {
    title: 'SHIMMER SHAPERS',
    image: '/images/cat-shapers.png',
    href: '/collections/sarees',
  },
];

const WEDDING_CARDS = [
  {
    id: 'bride',
    title: 'The Bride',
    subtitle: 'Made For Big Day',
    image: '/images/wedding-bride.jpg',
    href: '/collections/lehengas',
  },
  {
    id: 'bridesmaid',
    title: 'The Bridesmaid',
    subtitle: "For The Bride's Crew",
    image: '/images/wedding-bridesmaid.jpg',
    href: '/collections/sarees',
  },
  {
    id: 'family',
    title: 'The Family',
    subtitle: 'For Every Family Celebration',
    image: '/images/wedding-family.jpg',
    href: '/collections/festive',
  },
  {
    id: 'guest',
    title: 'Wedding Guest Edit',
    subtitle: 'Looks For Every Function',
    image: '/images/wedding-guest.jpg',
    href: '/collections/kurtis',
  },
];

const SIZE_CARDS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

function isVideoUrl(url) {
  if (!url) return false;
  return /\.(mp4|mov|webm|m4v)(\?.*)?$/i.test(url) || url.includes('/video/upload/');
}

export default function KoskiiHome() {
  const [products, setProducts] = useState(staticProducts || []);
  const [reviews, setReviews] = useState(staticReviews || []);
  const [heroBanners, setHeroBanners] = useState(DEFAULT_BANNERS);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [weddingCards, setWeddingCards] = useState(WEDDING_CARDS);
  const [promoBannerText, setPromoBannerText] = useState(
    'Save More ! Use: FLASH5 for extra 5% discount on ₹1990+'
  );
  const [saleTitleText, setSaleTitleText] = useState('Festive Special');
  const [showTimerBanner, setShowTimerBanner] = useState(true);
  const [timerCtaText, setTimerCtaText] = useState('SHOP NOW');
  const [timerCtaLink, setTimerCtaLink] = useState('/collections/all');
  const [heroSlide, setHeroSlide] = useState(0);
  const [reviewModalProduct, setReviewModalProduct] = useState(null);

  const [secondsLeft, setSecondsLeft] = useState(7 * 3600 + 50 * 60 + 5);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 8 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % Math.max(heroBanners.length, 1));
    }, 5500);
    return () => clearInterval(slideInterval);
  }, [heroBanners.length]);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.products;
        if (Array.isArray(list) && list.length > 0) setProducts(list);
      })
      .catch(() => {});

    fetch('/api/reviews', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setReviews(data);
      })
      .catch(() => {});

    fetch('/api/config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg) => {
        if (!cfg) return;
        const kh = cfg.koskiiHome;
        if (kh) {
          if (Array.isArray(kh.categories) && kh.categories.length > 0) {
            setCategories(kh.categories);
          }
          if (Array.isArray(kh.weddingCards) && kh.weddingCards.length > 0) {
            setWeddingCards(kh.weddingCards);
          }
          if (kh.promoBanner) setPromoBannerText(kh.promoBanner);
          if (kh.saleTitle) setSaleTitleText(kh.saleTitle);
          if (kh.showTimerBanner !== undefined) setShowTimerBanner(Boolean(kh.showTimerBanner));
          if (kh.timerCtaText) setTimerCtaText(kh.timerCtaText);
          if (kh.timerCtaLink) setTimerCtaLink(kh.timerCtaLink);
          if (kh.timerHours) {
            setSecondsLeft(Math.max(1, Number(kh.timerHours)) * 3600 - 545);
          }
        }
        if (Array.isArray(cfg.heroSlides) && cfg.heroSlides.length > 0) {
          const validCustomSlides = cfg.heroSlides.filter(
            (s) => (s.image || s.mobileImage) && !String(s.image || '').includes('images.unsplash.com')
          );
          if (validCustomSlides.length > 0) {
            setHeroBanners(
              validCustomSlides.map((s, idx) => ({
                id: s.id || `slide-${idx}`,
                title: s.headline || DEFAULT_BANNERS[idx % DEFAULT_BANNERS.length].title,
                image: s.image || s.mobileImage,
                mobileImage: s.mobileImage || s.image,
                href: s.ctaLink || '/collections/all',
              }))
            );
          }
        }
      })
      .catch(() => {});
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const bestsellers = [
    ...products.filter((p) => p.featured || p.badge),
    ...products.filter((p) => !p.featured && !p.badge),
  ].slice(0, 10);

  const visibleReviews = (reviews || []).filter((r) => r.visible !== false).slice(0, 6);
  const activeBanner = heroBanners[heroSlide] || heroBanners[0];

  return (
    <main className="bg-white pb-20 lg:pb-8">
      {/* 1. FULL-BLEED KOSKII HERO CAROUSEL (True Original Color & Quality — Zero Dark Filter / Compression) */}
      <section className="relative w-full overflow-hidden bg-white">
        <div className="relative w-full h-[560px] sm:h-[620px] lg:h-[680px]">
          <Link href={activeBanner.href} className="block w-full h-full">
            <img
              src={activeBanner.mobileImage || activeBanner.image}
              alt={activeBanner.title}
              className="lg:hidden w-full h-full object-cover object-top"
            />
            <img
              src={activeBanner.image || activeBanner.mobileImage}
              alt={activeBanner.title}
              className="hidden lg:block w-full h-full object-cover object-top"
            />
          </Link>

          {/* Desktop Carousel Arrows */}
          <button
            onClick={() =>
              setHeroSlide((prev) => (prev - 1 + heroBanners.length) % heroBanners.length)
            }
            aria-label="Previous slide"
            className="hidden lg:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-[#FC6295] text-white backdrop-blur-sm items-center justify-center transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setHeroSlide((prev) => (prev + 1) % heroBanners.length)}
            aria-label="Next slide"
            className="hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-[#FC6295] text-white backdrop-blur-sm items-center justify-center transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Indicator Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {heroBanners.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroSlide(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-1 rounded-full transition-all ${
                  i === heroSlide ? 'w-6 bg-[#FC6295]' : 'w-1.5 bg-white/55'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 2. SALMON OFFER STRIP + BLACK SALE TIMER BAR */}
        <div className="bg-[#FCEBF1] text-[#786762] py-1.5 px-3 text-center text-[11px] sm:text-xs font-medium">
          {promoBannerText}
        </div>

        {showTimerBanner && (
          <div className="bg-[#151213] text-white py-2.5 px-3 flex items-center justify-center gap-3 sm:gap-6">
            <span className="font-serif-editorial italic text-sm sm:text-base text-[#FC6295] leading-none">
              {saleTitleText}
            </span>

            <div className="flex flex-col items-center leading-tight">
              <span className="text-[8.5px] uppercase tracking-[0.16em] text-white/75">
                SALE ENDS IN
              </span>
              <div className="font-mono text-sm sm:text-base font-bold tracking-wider">
                {hrs} : {mins} : {secs}
              </div>
              <div className="flex gap-4 text-[7.5px] text-white/60 uppercase tracking-widest">
                <span>HRS</span>
                <span>MIN</span>
                <span>SEC</span>
              </div>
            </div>

            <Link
              href={timerCtaLink}
              className="bg-[#FC6295] hover:bg-[#e14b7d] text-white text-[10px] sm:text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-none inline-flex items-center gap-1 transition"
            >
              {timerCtaText} <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </section>

      {/* 3. EXACT KOSKII SCALLOPED CATEGORY STRIP (Pure white cutouts, 4-across mobile) */}
      <section className="max-w-6xl mx-auto py-4 sm:py-8">
        <div className="flex lg:grid lg:grid-cols-5 gap-2 sm:gap-6 px-3 sm:px-6 overflow-x-auto no-scrollbar">
          {categories.map((cat, idx) => (
            <Link
              key={idx}
              href={cat.href}
              className="group flex-shrink-0 w-[98px] sm:w-[116px] lg:w-auto flex flex-col items-center text-center"
            >
              <div className="w-full h-[122px] sm:h-[144px] lg:h-[200px] flex items-center justify-center bg-white transition-transform duration-300 group-hover:-translate-y-1">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="mt-1 text-[9.5px] sm:text-[11px] font-medium uppercase tracking-[0.04em] text-[#786762] leading-tight group-hover:text-[#FC6295] transition">
                {cat.title}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. WEDDING & FESTIVE COLLECTION (4 Cards, Crisp Square Zero-Radius) */}
      <section id="wedding-collection" className="max-w-7xl mx-auto px-1.5 sm:px-6 pb-8 sm:pb-12">
        <div className="text-center mb-4 sm:mb-6">
          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#FC6295]">
            FESTIVE SPECIAL
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-[#786762] mt-0.5 tracking-wide">
            WEDDING &amp; FESTIVE COLLECTION
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2.5">
          {weddingCards.map((card, idx) => (
            <Link
              key={card.id || idx}
              href={card.href}
              className="group relative aspect-[3/4] rounded-none overflow-hidden bg-[#281216]"
            >
              <img
                src={card.image}
                alt={card.title}
                loading="lazy"
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5 text-center">
                <h3 className="font-serif-editorial text-lg sm:text-2xl font-bold text-white tracking-wide drop-shadow">
                  {card.title}
                </h3>
                <p className="text-[10px] sm:text-xs text-white/90 font-normal mt-0.5 tracking-wide">
                  {card.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. SHOP BY SIZES (Ornate Scalloped Pink Crest Medallions, 3x2 Mobile, 6 Cols Desktop) */}
      <section id="shop-by-size" className="bg-white py-6 sm:py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-5 sm:mb-7">
            <h2 className="text-sm sm:text-lg font-bold uppercase tracking-[0.14em] text-[#786762]">
              SHOP BY SIZES
            </h2>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5 items-center justify-items-center">
            {SIZE_CARDS.map((sizeLabel) => (
              <Link
                key={sizeLabel}
                href={`/collections/kurtis?size=${sizeLabel}`}
                className="group relative w-[98px] sm:w-[118px] flex items-center justify-center transition-transform duration-300 hover:scale-105"
                aria-label={`Shop size ${sizeLabel}`}
              >
                <svg viewBox="0 0 120 132" className="w-full h-auto drop-shadow-xs">
                  <path
                    d="M60 3 C66 13, 74 17, 86 17 C98 17, 105 24, 105 36 C105 48, 109 57, 117 66 C109 75, 105 84, 105 96 C105 108, 98 115, 86 115 C74 115, 66 119, 60 129 C54 119, 46 115, 34 115 C22 115, 15 108, 15 96 C15 84, 11 75, 3 66 C11 57, 15 48, 15 36 C15 24, 22 17, 34 17 C46 17, 54 13, 60 3 Z"
                    fill="none"
                    stroke="#FC6295"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M60 8 C65 17, 73 21, 84 21 C95 21, 100 27, 100 38 C100 49, 104 57, 111 66 C104 75, 100 83, 100 94 C100 105, 95 111, 84 111 C73 111, 65 115, 60 124 C55 115, 47 111, 36 111 C25 111, 20 105, 20 94 C20 83, 16 75, 9 66 C16 57, 20 49, 20 38 C20 27, 25 21, 36 21 C47 21, 55 17, 60 8 Z"
                    className="fill-[#FC6295] group-hover:fill-[#e14b7d] transition-colors"
                  />
                </svg>
                <span
                  className={`absolute inset-0 flex items-center justify-center font-serif-editorial font-bold text-white tracking-tight pointer-events-none ${
                    sizeLabel.length >= 3 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {sizeLabel}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BESTSELLERS PRODUCT GRID (Exact Edge-to-Edge Koskii Grid) */}
      <section className="max-w-7xl mx-auto px-0 sm:px-6 py-7 sm:py-12">
        <div className="text-center mb-4 sm:mb-6">
          <h2 className="text-sm sm:text-xl font-bold uppercase tracking-[0.14em] text-[#786762]">
            BESTSELLERS
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-[4px] gap-y-4 sm:gap-2.5 sm:gap-y-6">
          {bestsellers.map((product) => (
            <ProductCard key={product.id || product.slug} product={product} />
          ))}
        </div>

        <div className="text-center mt-6">
          <Link
            href="/collections/all"
            className="inline-block border border-[#FC6295] text-[#FC6295] hover:bg-[#FC6295] hover:text-white text-xs font-semibold uppercase tracking-[0.14em] px-8 py-2.5 rounded-none transition"
          >
            VIEW ALL STYLES
          </Link>
        </div>
      </section>

      {/* 7. BRAND PROMISE STRIP */}
      <section className="bg-[#FAF6F2] border-y border-[#E9DFD3] py-6 sm:py-8">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#7C1D35]/10 text-[#7C1D35] flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-900">Handcrafted Quality</p>
              <p className="text-[11px] text-gray-500">Curated weaves &amp; stonework</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#7C1D35]/10 text-[#7C1D35] flex items-center justify-center flex-shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-900">Express Dispatch</p>
              <p className="text-[11px] text-gray-500">Shipped in 24–48 hrs</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#7C1D35]/10 text-[#7C1D35] flex items-center justify-center flex-shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-900">7-Day Returns</p>
              <p className="text-[11px] text-gray-500">Easy size exchanges</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#7C1D35]/10 text-[#7C1D35] flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-900">100% Authentic</p>
              <p className="text-[11px] text-gray-500">Direct boutique pricing</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER TESTIMONIALS (Square Zero-Radius Cards) */}
      {visibleReviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-1.5 sm:px-6 py-8 sm:py-12">
          <div className="text-center mb-5">
            <h2 className="text-sm sm:text-lg font-bold uppercase tracking-[0.14em] text-[#7C1D35]">
              CUSTOMER TESTIMONIALS
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 sm:gap-2.5">
            {visibleReviews.map((rev, idx) => {
              const matchedProd =
                products.find((p) => p.id === rev.productId) ||
                bestsellers[idx % bestsellers.length] ||
                bestsellers[0];
              const thumb =
                rev.photo ||
                matchedProd?.images?.find((img) => !isVideoUrl(img)) ||
                '/images/wedding-bridesmaid.jpg';

              return (
                <button
                  key={rev.id || idx}
                  onClick={() => matchedProd && setReviewModalProduct(matchedProd)}
                  className="group text-left bg-[#FAF6F2] rounded-none overflow-hidden border border-[#E9DFD3] hover:border-[#C89B3C] transition flex flex-col"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden relative bg-gray-100">
                    <img
                      src={thumb}
                      alt={rev.userName || 'Customer Look'}
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-1.5 left-1.5 bg-white/95 px-1.5 py-0.5 rounded-none flex items-center gap-0.5 text-[10px] font-bold text-gray-900">
                      <span>{rev.rating || 5}</span>
                      <Star className="w-2.5 h-2.5 fill-emerald-600 stroke-emerald-600" />
                    </div>
                  </div>
                  <div className="p-2 flex-1 flex flex-col justify-between">
                    <p className="text-[11px] text-gray-700 line-clamp-2 italic leading-snug">
                      &ldquo;{rev.comment || rev.title || 'Absolutely loved the fabric and drape!'}&rdquo;
                    </p>
                    <p className="text-[10px] font-semibold text-[#7C1D35] mt-1.5 truncate">
                      — {rev.userName || 'Verified Buyer'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {reviewModalProduct && (
        <ReviewPopupModal
          isOpen={Boolean(reviewModalProduct)}
          onClose={() => setReviewModalProduct(null)}
          product={reviewModalProduct}
        />
      )}
    </main>
  );
}

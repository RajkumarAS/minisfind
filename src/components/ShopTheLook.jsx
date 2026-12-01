'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, X, ShoppingBag, ArrowRight } from 'lucide-react';
import siteConfig from '@/data/site-config.json';
import productsData from '@/data/products.json';
import { useCart } from '@/context/CartContext';

export default function ShopTheLook() {
  const [lookData, setLookData] = useState(siteConfig.shopTheLook);
  const [activeHotspot, setActiveHotspot] = useState(lookData?.hotspots?.[0]);
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState('M');

  React.useEffect(() => {
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => {
        if (data?.shopTheLook) {
          setLookData(data.shopTheLook);
          if (!activeHotspot && data.shopTheLook.hotspots?.[0]) {
            setActiveHotspot(data.shopTheLook.hotspots[0]);
          }
        }
      })
      .catch((err) => console.log('Using static lookData'));
  }, []);

  if (!lookData) return null;

  const currentProduct = productsData.find((p) => p.id === activeHotspot?.productId) || {
    id: activeHotspot?.productId,
    name: activeHotspot?.title,
    slug: '240-gsm-heavyweight-boxy-tee-onyx',
    price: activeHotspot?.price,
    originalPrice: activeHotspot?.originalPrice,
    mainImage: activeHotspot?.image,
    sizes: ['S', 'M', 'L', 'XL'],
  };

  return (
    <section className="py-12 sm:py-16 bg-gray-50 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <span className="text-xs font-bold text-brand-accent tracking-widest uppercase block mb-1.5">
            STYLE INSPIRATION
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-950 uppercase">
            {lookData.title}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-2">
            {lookData.subtitle}
          </p>
        </div>

        {/* Lookbook Stage */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[4/5] sm:aspect-[16/9] max-h-[640px] w-full bg-gray-900">
          <img
            src={lookData.image}
            alt="Streetwear Lookbook"
            className="w-full h-full object-cover object-center"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/25 pointer-events-none" />

          {/* Interactive Hotspot Pins */}
          {lookData.hotspots.map((spot) => {
            const isSelected = activeHotspot?.id === spot.id;
            return (
              <div
                key={spot.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              >
                {/* Pulsing ring animation */}
                <button
                  onClick={() => setActiveHotspot(spot)}
                  className={`relative w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-lg ${
                    isSelected ? 'bg-brand-accent text-white scale-110' : 'bg-white text-gray-900'
                  }`}
                  aria-label={`View ${spot.title}`}
                >
                  <span className="absolute inset-0 rounded-full bg-brand-accent/40 animate-ping pointer-events-none" />
                  <Plus className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform ${isSelected ? 'rotate-45' : ''}`} />
                </button>
              </div>
            );
          })}

          {/* Floating Product Mini-Card Popover */}
          {activeHotspot && (
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-auto sm:right-8 sm:w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-gray-100 z-30 animate-fade-in">
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded">
                  Look Hotspot
                </span>
                <button
                  onClick={() => setActiveHotspot(null)}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100"
                  aria-label="Close look popup"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex gap-3 items-center">
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                  <img
                    src={activeHotspot.image}
                    alt={activeHotspot.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-1">
                    {activeHotspot.title}
                  </h4>
                  <div className="flex items-center gap-1.5 mt-1 font-mono">
                    <span className="text-sm font-extrabold text-gray-950">
                      ₹{activeHotspot.price}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      ₹{activeHotspot.originalPrice}
                    </span>
                  </div>

                  {/* Size Selector */}
                  <div className="flex items-center gap-1.5 mt-2">
                    {['S', 'M', 'L', 'XL'].map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`w-6 h-6 rounded text-[10px] font-bold font-mono transition ${
                          selectedSize === size
                            ? 'bg-black text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Add to Bag CTA */}
              <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                <button
                  onClick={() => addToCart(currentProduct, selectedSize)}
                  className="flex-1 py-2 px-3 rounded-xl bg-brand-dark hover:bg-brand-accent text-white text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-1.5 shadow"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add To Bag</span>
                </button>
                <Link
                  href={`/products/${currentProduct.slug}`}
                  className="py-2 px-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100 transition flex items-center justify-center"
                  title="View full details"
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

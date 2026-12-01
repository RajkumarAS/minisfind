'use client';

import React, { useState, useMemo } from 'react';
import ProductCard from './ProductCard';
import productsData from '@/data/products.json';

const TABS = [
  { label: 'All', value: 'all' },
  { label: 'Kurtis', value: 'kurtis' },
  { label: 'Churidars & Suits', value: 'churidars' },
  { label: 'Sarees', value: 'sarees' },
  { label: 'Dresses', value: 'dresses' },
  { label: 'Tops', value: 'tops' },
  { label: 'Leggings', value: 'leggings' },
];

export default function TabbedProductGrid() {
  const [activeTab, setActiveTab] = useState('all');

  const filteredProducts = useMemo(() => {
    if (activeTab === 'all') {
      return productsData.slice(0, 8);
    }
    return productsData.filter((p) => p.category === activeTab);
  }, [activeTab]);

  return (
    <section className="py-12 sm:py-16 bg-gray-50/70 border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <span className="text-xs font-bold text-brand-accent tracking-widest uppercase mb-1.5 block">
            EXPLORE BY CATEGORY
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-950 uppercase">
            Curated Ethnic Wear
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-2">
            Breathable mulmul kurtis, regal Chanderi suit sets, organza sarees, and tiered maxi dresses with deep pockets.
          </p>

          {/* Tab Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={`px-4 sm:px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-dark text-white shadow-md'
                      : 'bg-white text-gray-600 hover:text-black border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid with Fade Transition */}
        <div
          key={activeTab}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 animate-fade-in"
        >
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

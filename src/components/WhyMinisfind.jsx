'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Factory, ArrowRight } from 'lucide-react';
import siteConfig from '@/data/site-config.json';
import productsData from '@/data/products.json';
import ProductCard from './ProductCard';

export default function WhyMinisfind() {
  const content = siteConfig.whyMinisfind;
  const showcaseProducts = productsData.filter((p) => p.isFeatured).slice(0, 3);

  return (
    <section className="py-14 sm:py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Brand Statement & Quality Highlights */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs font-bold text-brand-accent tracking-widest uppercase block mb-2">
                {content.badge}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-gray-950 uppercase leading-tight">
                {content.headline}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal">
              {content.statement}
            </p>

            {/* Quality Pillars */}
            <div className="space-y-4 pt-2">
              {content.highlights.map((item, idx) => (
                <div key={idx} className="flex gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 text-brand-dark flex items-center justify-center flex-shrink-0 shadow-sm">
                    {idx === 0 && <ShieldCheck className="w-5 h-5 text-brand-accent" />}
                    {idx === 1 && <Sparkles className="w-5 h-5 text-brand-accent" />}
                    {idx === 2 && <Factory className="w-5 h-5 text-brand-accent" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">{item.title}</h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href="/collections/new-arrivals"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-dark hover:text-brand-accent transition group"
              >
                <span>Read About Our Zero-Shrink Fabric Technology</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Right Column: Beside Product Showcase */}
          <div className="lg:col-span-6">
            <div className="bg-gray-50 rounded-3xl p-6 sm:p-8 border border-gray-100 relative">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-950">
                    Handcrafted Essentials
                  </h3>
                  <p className="text-xs text-gray-500">Tested to endure 50+ wash cycles</p>
                </div>
                <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  Direct Factory Price
                </span>
              </div>

              {/* Showcase Cards Grid */}
              <div className="grid grid-cols-2 gap-4">
                {showcaseProducts.slice(0, 2).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

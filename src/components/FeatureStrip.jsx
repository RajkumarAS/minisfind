'use client';

import React from 'react';
import { ShieldCheck, Sparkles, Smile, Truck } from 'lucide-react';
import siteConfig from '@/data/site-config.json';

const ICON_MAP = {
  ShieldCheck,
  Sparkles,
  Smile,
  Truck,
};

export default function FeatureStrip() {
  const features = siteConfig.features || [];

  return (
    <section className="bg-white py-10 sm:py-14 border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {features.map((feat, idx) => {
            const IconComponent = ICON_MAP[feat.icon] || Sparkles;
            return (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3.5 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center text-brand-dark group-hover:bg-brand-accent group-hover:text-white group-hover:border-brand-accent transition-all duration-300 flex-shrink-0 shadow-sm">
                  <IconComponent className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 tracking-tight">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

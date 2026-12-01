'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function MegaMenu({ item, onClose, onMouseEnter, onMouseLeave }) {
  if (!item || !item.columns) return null;

  const colCount = item.columns.length;

  return (
    <div
      className="absolute top-full left-0 right-0 w-full bg-white border-t border-gray-100 border-b border-gray-200 shadow-2xl z-50 text-gray-900 animate-fade-in"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-7">
        <div className="flex flex-col md:flex-row gap-8 items-start justify-between">
          {/* Menu Columns Grid */}
          <div
            className={`grid gap-8 sm:gap-12 flex-1 ${
              colCount === 1
                ? 'grid-cols-1 sm:grid-cols-2 max-w-xl'
                : colCount === 2
                ? 'grid-cols-2 max-w-2xl'
                : 'grid-cols-3 max-w-3xl'
            }`}
          >
            {item.columns.map((col, idx) => (
              <div key={idx} className="space-y-3">
                <h4 className="text-[12px] font-extrabold uppercase tracking-wider text-brand-accent pb-1 border-b border-gray-100 flex items-center gap-1.5">
                  <span>{col.title}</span>
                </h4>
                <ul className="space-y-2">
                  {col.links?.map((link, lIdx) => (
                    <li key={lIdx}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        className="text-[13px] font-medium text-gray-700 hover:text-brand-accent hover:translate-x-1 transition-all inline-block py-0.5"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Quick Highlight Promo Banner on Right */}
          <div className="hidden lg:flex w-72 bg-gradient-to-br from-pink-50/80 to-rose-50/40 rounded-2xl p-5 border border-pink-100 flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-accent text-white text-[10px] font-extrabold uppercase tracking-wider mb-2.5">
                <Sparkles className="w-3 h-3" />
                <span>Mini's Edit</span>
              </div>
              <h5 className="font-extrabold text-sm text-gray-950 mb-1">
                {item.name === 'Sarees'
                  ? 'Pure Tissue & Soft Silk'
                  : item.name === 'Kurtis'
                  ? 'Pure Mulmul & Mangalagiri'
                  : item.name === 'Kurta set'
                  ? '3-Piece Sets & Co-ords'
                  : 'Handcrafted Festive Wear'}
              </h5>
              <p className="text-xs text-gray-500 leading-relaxed">
                Handcrafted with deep pockets, breathable fabrics, and zero color bleed guarantee.
              </p>
            </div>
            <Link
              href={item.href}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-accent hover:underline uppercase tracking-wider mt-4"
            >
              <span>Explore All {item.name}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

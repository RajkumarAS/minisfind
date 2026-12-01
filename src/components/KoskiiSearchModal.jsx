'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, X } from 'lucide-react';
import ProductCard from './ProductCard';
import staticProducts from '@/data/products.json';

const TOP_SEARCH_CHIPS = [
  { label: 'SAREE', query: 'saree' },
  { label: 'KURTA SETS', query: 'kurti' },
  { label: 'SILK SAREE', query: 'silk' },
  { label: 'PARTYWEAR', query: 'festive' },
  { label: 'UNSTITCHED MATERIALS', query: 'chanderi' },
  { label: 'LEHENGA', query: 'lehenga' },
  { label: 'SALE', query: 'sale' },
];

export default function KoskiiSearchModal({ isOpen, onClose, initialProducts = [] }) {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState(
    initialProducts.length > 0 ? initialProducts : staticProducts || []
  );

  useEffect(() => {
    if (!isOpen) return;
    if (initialProducts.length > 0) {
      setProducts(initialProducts);
      return;
    }
    fetch('/api/products', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.products;
        if (Array.isArray(list) && list.length > 0) setProducts(list);
      })
      .catch(() => {});
  }, [isOpen, initialProducts]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const matches = q
    ? products.filter((p) => {
        if (q === 'sale') return (p.discount && p.discount > 0) || (p.originalPrice > p.price);
        return (
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.fabric?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
        );
      })
    : [];

  const bestsellers = [
    ...products.filter((p) => p.featured || p.badge),
    ...products.filter((p) => !p.featured && !p.badge),
  ].slice(0, 8);

  const handleChipClick = (chipQuery) => {
    setQuery(chipQuery);
  };

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto animate-fade-in">
      <div className="max-w-5xl mx-auto min-h-screen flex flex-col">
        {/* Top Sticky Search Input Header */}
        <div className="sticky top-0 z-20 bg-white px-3 sm:px-6 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2 bg-[#F8F7F6] border border-[#FC6295]/40 rounded-full px-3 h-11">
            <button
              onClick={onClose}
              aria-label="Close search"
              className="p-1 text-gray-700 hover:text-[#FC6295] transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="p-1 text-gray-400 hover:text-gray-800"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* TOP SEARCHES SUGGESTIONS */}
        <div className="px-3 sm:px-6 pt-5 pb-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#786762] mb-3">
            TOP SEARCHES
          </p>
          <div className="flex flex-wrap gap-2">
            {TOP_SEARCH_CHIPS.map((chip) => {
              const isSelected = q === chip.query.toLowerCase();
              return (
                <button
                  key={chip.label}
                  onClick={() => handleChipClick(chip.query)}
                  className={`px-4 py-1.5 rounded-full text-[11px] font-medium uppercase tracking-wide border transition ${
                    isSelected
                      ? 'bg-[#FC6295] text-white border-[#FC6295]'
                      : 'bg-white text-[#555555] border-gray-300 hover:border-[#FC6295] hover:text-[#FC6295]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* SEARCH RESULTS OR OUR BESTSELLERS BOTTOM PRODUCTS */}
        <div className="px-0 sm:px-6 pt-2 pb-20 flex-1">
          {q ? (
            <>
              <div className="flex items-center justify-between px-3 sm:px-0 mb-3">
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#786762]">
                  MATCHING RESULTS ({matches.length})
                </h3>
                <button
                  onClick={() => setQuery('')}
                  className="text-xs font-semibold text-[#FC6295] underline"
                >
                  Reset
                </button>
              </div>

              {matches.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-[4px] gap-y-4 sm:gap-3">
                  {matches.map((product) => (
                    <div key={product.id || product.slug} onClick={onClose}>
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center">
                  <p className="text-sm font-medium text-[#786762]">
                    No products found for &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Explore our trending bestsellers below
                  </p>
                </div>
              )}

              {/* Also show Bestsellers below if search results are short or empty */}
              {matches.length < 4 && (
                <div className="mt-8">
                  <h3 className="text-center text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#786762] mb-4">
                    OUR BESTSELLERS
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-[4px] gap-y-4 sm:gap-3">
                    {bestsellers.map((product) => (
                      <div key={product.id || product.slug} onClick={onClose}>
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div>
              <h3 className="text-center text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#786762] mb-4">
                OUR BESTSELLERS
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-[4px] gap-y-4 sm:gap-3">
                {bestsellers.map((product) => (
                  <div key={product.id || product.slug} onClick={onClose}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

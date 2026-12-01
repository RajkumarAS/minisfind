'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, X, ArrowRight, Flame } from 'lucide-react';
import productsData from '@/data/products.json';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const q = query.toLowerCase();
    const matches = productsData.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
    setResults(matches);
  }, [query]);

  if (!isOpen) return null;

  const popularSearches = [
    'Anarkali Kurti',
    'Chanderi Suit Set',
    'Organza Saree',
    'Ethnic Maxi Dress',
    'Churidar Leggings',
    'Peplum Top',
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative min-h-screen flex items-start justify-center p-4 sm:p-6 pt-16 sm:pt-24">
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 z-10 animate-fade-in">
          {/* Search Input Bar */}
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search kurtis, suit sets, sarees, dresses, leggings..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full text-base sm:text-lg text-gray-900 placeholder-gray-400 outline-none bg-transparent"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="p-1 text-gray-400 hover:text-gray-700"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="text-xs font-semibold px-2.5 py-1 rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200"
            >
              ESC
            </button>
          </div>

          {/* Popular Searches when no query */}
          {!query && (
            <div className="p-5 bg-gray-50/50">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                <Flame className="w-3.5 h-3.5 text-brand-accent" />
                <span>Trending Searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {popularSearches.map((term, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQuery(term)}
                    className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-medium text-gray-700 hover:border-gray-900 hover:text-gray-950 transition"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Results */}
          {query && (
            <div className="max-h-96 overflow-y-auto p-4 divide-y divide-gray-100">
              {results.length === 0 ? (
                <div className="py-12 text-center text-gray-500">
                  <p className="text-sm font-medium">No results found for &quot;{query}&quot;</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Try searching for &quot;Tee&quot;, &quot;Polo&quot;, or &quot;Shirt&quot;
                  </p>
                </div>
              ) : (
                results.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-4 py-3 px-2 rounded-xl hover:bg-gray-50 transition group"
                  >
                    <div className="w-14 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      <img
                        src={product.mainImage}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          {product.category}
                        </span>
                        {product.badge && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-brand-accent/10 text-brand-accent">
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900 group-hover:text-brand-accent truncate transition">
                        {product.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs font-bold text-gray-950 font-mono">
                          ₹{product.price}
                        </span>
                        <span className="text-[11px] text-gray-400 line-through font-mono">
                          ₹{product.originalPrice}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-brand-accent group-hover:translate-x-1 transition-all" />
                  </Link>
                ))
              )}
            </div>
          )}

          {/* Quick Shop All Footer */}
          <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
            <Link
              href="/shop"
              onClick={onClose}
              className="text-xs font-bold text-gray-900 hover:text-brand-accent inline-flex items-center gap-1"
            >
              <span>Explore All Products ({productsData.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

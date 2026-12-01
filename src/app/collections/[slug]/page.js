'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { SlidersHorizontal, ChevronDown, X, ChevronRight, Check } from 'lucide-react';
import initialProductsData from '@/data/products.json';
import ProductCard from '@/components/ProductCard';

const CATEGORY_TITLES = {
  'featured': 'Featured Ethnic Wear',
  'best-sellers': 'Best Sellers',
  'new-arrivals': 'New In Drops',
  'kurtis': 'Designer Kurtis & Anarkalis',
  'churidars': 'Suit Sets & Churidars',
  'sarees': 'Handcrafted Sarees',
  'dresses': 'Ethnic Dresses & Maxis',
  'tops': 'Indo-Western Tops & Tunics',
  'leggings': 'Churidars, Palazzos & Leggings',
  'bottoms': 'Churidars, Palazzos & Leggings',
  'plus-size': 'Plus Size (2XL - 4XL)',
  'combos': 'Value Kurti & Suit Combos',
};

export default function CollectionPage() {
  const params = useParams();
  const slug = params?.slug || 'all';

  const [productsData, setProductsData] = useState(initialProductsData);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sizeParam = new URLSearchParams(window.location.search).get('size');
      if (sizeParam) {
        const normalized = sizeParam.toUpperCase();
        const mapped = normalized === 'XXL' ? '2XL' : normalized === 'XXXL' ? '3XL' : normalized;
        setSelectedSizes([normalized, mapped].filter((v, i, a) => a.indexOf(v) === i));
      }
    }
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProductsData(data);
      })
      .catch(() => {});
  }, [slug]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [priceRange, setPriceRange] = useState('all');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Available filter choices
  const allSizes = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
  const allColors = ['Pink', 'Green', 'Yellow', 'Peach', 'White', 'Black', 'Teal', 'Lavender'];

  // Base items matching category
  const baseProducts = useMemo(() => {
    if (slug === 'all') return productsData;
    if (slug === 'featured') return productsData.filter((p) => p.isFeatured);
    if (slug === 'best-sellers') return productsData.filter((p) => p.isBestSeller);
    if (slug === 'new-arrivals') return productsData.filter((p) => p.isNewArrival);
    if (slug === 'bottoms') {
      return productsData.filter((p) => p.category === 'leggings');
    }
    return productsData.filter((p) => p.category === slug);
  }, [slug, productsData]);

  // Apply filters & sort
  const filteredProducts = useMemo(() => {
    let result = [...baseProducts];

    // Filter by size
    if (selectedSizes.length > 0) {
      result = result.filter((p) => p.sizes && p.sizes.some((s) => selectedSizes.includes(s)));
    }

    // Filter by color
    if (selectedColors.length > 0) {
      result = result.filter(
        (p) =>
          p.colors &&
          p.colors.some((c) =>
            selectedColors.some((sc) => c.name.toLowerCase().includes(sc.toLowerCase()))
          )
      );
    }

    // Filter by price
    if (priceRange === 'under-600') {
      result = result.filter((p) => p.price <= 599);
    } else if (priceRange === '600-900') {
      result = result.filter((p) => p.price >= 600 && p.price <= 900);
    } else if (priceRange === 'above-900') {
      result = result.filter((p) => p.price > 900);
    }

    // Sort
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'newest') {
      result.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    }

    return result;
  }, [baseProducts, selectedSizes, selectedColors, priceRange, sortBy]);

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleColor = (color) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const clearAllFilters = () => {
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange('all');
  };

  const hasActiveFilters =
    selectedSizes.length > 0 || selectedColors.length > 0 || priceRange !== 'all';

  const title = CATEGORY_TITLES[slug] || slug.replace('-', ' ').toUpperCase();

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="border-b border-gray-100 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center text-xs text-gray-400 space-x-2">
            <Link href="/" className="hover:text-gray-900 transition">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/shop" className="hover:text-gray-900 transition">
              Shop
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 font-semibold uppercase">{title}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 py-4 sm:py-10">
        {/* Title Banner */}
        <div className="mb-4 px-3 sm:px-0">
          <h1 className="text-xl sm:text-3xl font-semibold tracking-tight text-[#786762] uppercase">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-[#8B7B75] mt-1">
            Showing {filteredProducts.length} curated designs.
          </p>
        </div>

        {/* Top Control Bar: Filter Toggle & Sort Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 px-3 sm:px-0 border-b border-gray-100">
          <button
            onClick={() => setIsMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-none bg-[#FC6295] text-white text-xs font-bold uppercase tracking-wider"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters ({selectedSizes.length + selectedColors.length + (priceRange !== 'all' ? 1 : 0)})</span>
          </button>

          {/* Active Filter Badges */}
          <div className="hidden lg:flex items-center gap-2 flex-wrap">
            {hasActiveFilters && (
              <>
                <span className="text-xs text-gray-400 font-semibold mr-1">Active:</span>
                {selectedSizes.map((s) => (
                  <span
                    key={s}
                    onClick={() => toggleSize(s)}
                    className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 cursor-pointer hover:bg-gray-200"
                  >
                    Size: {s} <X className="w-3 h-3" />
                  </span>
                ))}
                {selectedColors.map((c) => (
                  <span
                    key={c}
                    onClick={() => toggleColor(c)}
                    className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 cursor-pointer hover:bg-gray-200"
                  >
                    Color: {c} <X className="w-3 h-3" />
                  </span>
                ))}
                {priceRange !== 'all' && (
                  <span
                    onClick={() => setPriceRange('all')}
                    className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 cursor-pointer hover:bg-gray-200"
                  >
                    Price Filter <X className="w-3 h-3" />
                  </span>
                )}
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-brand-accent font-bold hover:underline ml-2"
                >
                  Clear All
                </button>
              </>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-bold text-gray-900 border border-gray-200 rounded-xl px-3 py-2 bg-white outline-none focus:border-brand-dark"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {/* Layout: Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 space-y-6 pr-4">
            {/* Size Filter */}
            <div className="border-b border-gray-100 pb-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-3">
                Size
              </h3>
              <div className="flex flex-wrap gap-2">
                {allSizes.map((size) => {
                  const isSelected = selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`w-9 h-9 rounded-xl border text-xs font-bold font-mono transition flex items-center justify-center ${
                        isSelected
                          ? 'bg-brand-dark text-white border-brand-dark shadow'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Filter */}
            <div className="border-b border-gray-100 pb-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-3">
                Color
              </h3>
              <div className="space-y-2">
                {allColors.map((color) => {
                  const isSelected = selectedColors.includes(color);
                  return (
                    <label
                      key={color}
                      onClick={() => toggleColor(color)}
                      className="flex items-center gap-2.5 text-xs text-gray-700 font-medium cursor-pointer select-none hover:text-black"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="rounded border-gray-300 text-brand-dark focus:ring-brand-dark"
                      />
                      <span>{color}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Price Filter */}
            <div className="pb-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-3">
                Price
              </h3>
              <div className="space-y-2 text-xs">
                {[
                  { label: 'All Prices', value: 'all' },
                  { label: 'Under ₹600', value: 'under-600' },
                  { label: '₹600 - ₹900', value: '600-900' },
                  { label: 'Above ₹900', value: 'above-900' },
                ].map((tier) => (
                  <label
                    key={tier.value}
                    onClick={() => setPriceRange(tier.value)}
                    className="flex items-center gap-2.5 text-gray-700 font-medium cursor-pointer select-none hover:text-black"
                  >
                    <input
                      type="radio"
                      name="price-filter"
                      checked={priceRange === tier.value}
                      onChange={() => {}}
                      className="text-brand-dark focus:ring-brand-dark"
                    />
                    <span>{tier.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center bg-gray-50 rounded-3xl p-8">
                <h3 className="text-base font-bold text-gray-900 mb-2">No matching products found</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
                  Try adjusting or clearing your filters to see more results.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 rounded-full bg-brand-dark text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-[4px] gap-y-4 sm:gap-3 sm:gap-y-6 animate-fade-in">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMobileFiltersOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white shadow-2xl p-6 flex flex-col z-10 animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-base font-bold uppercase tracking-tight text-gray-900">
                Filters
              </h2>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="p-1 text-gray-400 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-6">
              {/* Sizes */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2">
                  Sizes
                </h4>
                <div className="flex flex-wrap gap-2">
                  {allSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`w-9 h-9 rounded-xl border text-xs font-bold font-mono ${
                        selectedSizes.includes(size)
                          ? 'bg-brand-dark text-white'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2">
                  Colors
                </h4>
                <div className="space-y-2">
                  {allColors.map((color) => (
                    <label
                      key={color}
                      onClick={() => toggleColor(color)}
                      className="flex items-center gap-2 text-xs text-gray-700"
                    >
                      <input
                        type="checkbox"
                        checked={selectedColors.includes(color)}
                        onChange={() => {}}
                      />
                      <span>{color}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2">
                  Price
                </h4>
                <div className="space-y-2 text-xs text-gray-700">
                  {[
                    { label: 'All Prices', value: 'all' },
                    { label: 'Under ₹600', value: 'under-600' },
                    { label: '₹600 - ₹900', value: '600-900' },
                    { label: 'Above ₹900', value: 'above-900' },
                  ].map((tier) => (
                    <label
                      key={tier.value}
                      onClick={() => setPriceRange(tier.value)}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="radio"
                        name="mobile-price"
                        checked={priceRange === tier.value}
                        onChange={() => {}}
                      />
                      <span>{tier.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-2">
              <button
                onClick={clearAllFilters}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-xs font-bold uppercase"
              >
                Reset
              </button>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="flex-1 py-3 rounded-xl bg-brand-dark text-white text-xs font-bold uppercase"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

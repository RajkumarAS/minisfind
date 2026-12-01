'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, ShoppingBag, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState(product.sizes ? product.sizes[0] : 'M');
  const [showQuickSizes, setShowQuickSizes] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isSoldOut =
    Boolean(product.isSoldOut) ||
    (typeof product.stockQuantity === 'number' && product.stockQuantity <= 0);

  const handleQuickAdd = (size) => {
    if (isSoldOut) return;
    addToCart(product, size, product.colors ? product.colors[0]?.name : null);
    setShowQuickSizes(false);
  };

  return (
    <div
      className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowQuickSizes(false);
      }}
    >
      {/* Product Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-100">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          {/* Main Image */}
          <img
            src={product.mainImage}
            alt={product.name}
            className={`w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105 ${
              product.hoverImage && isHovered ? 'opacity-0' : 'opacity-100'
            }`}
            loading="lazy"
          />

          {/* Secondary Hover Image */}
          {product.hoverImage && (
            <img
              src={product.hoverImage}
              alt={`${product.name} alternate view`}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105 ${
                isHovered ? 'opacity-100' : 'opacity-0'
              }`}
              loading="lazy"
            />
          )}
        </Link>

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5 z-10 pointer-events-none">
          {isSoldOut ? (
            <span className="bg-neutral-900 text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm w-fit inline-block whitespace-nowrap self-start">
              SOLD OUT
            </span>
          ) : (
            <>
              {product.discountPercent && (
                <span className="bg-brand-accent text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm w-fit inline-block whitespace-nowrap self-start">
                  {product.discountPercent}% OFF
                </span>
              )}
              {product.badge && (
                <span className="bg-black/85 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm w-fit inline-block whitespace-nowrap self-start">
                  {product.badge}
                </span>
              )}
            </>
          )}
        </div>

        {/* Quick Sizes Overlay on Desktop */}
        {!isSoldOut && showQuickSizes && (
          <div className="absolute inset-x-2 bottom-2 p-3 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-gray-100 z-20 animate-fade-in">
            <p className="text-[11px] font-bold text-gray-500 mb-2 uppercase tracking-wider text-center">
              Select Size
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {product.sizes?.map((size) => (
                <button
                  key={size}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleQuickAdd(size);
                  }}
                  className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-xs font-bold text-gray-800 hover:bg-brand-dark hover:text-white hover:border-brand-dark transition flex items-center justify-center font-mono"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick Add Button Bar (Visible on card hover) */}
        {!isSoldOut && !showQuickSizes && (
          <div className="absolute inset-x-3 bottom-3 hidden lg:block opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
            <button
              onClick={(e) => {
                e.preventDefault();
                setShowQuickSizes(true);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-white/95 hover:bg-black hover:text-white backdrop-blur-md text-gray-900 text-xs font-bold uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 border border-gray-100"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Quick Add</span>
            </button>
          </div>
        )}
      </div>

      {/* Card Body Details */}
      <div className="p-2.5 sm:p-4 flex flex-col justify-between flex-1">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-gray-400 mb-1">
            <span className="uppercase font-semibold tracking-wider">{product.category}</span>
            {product.rating && (
              <span className="flex items-center gap-1 text-amber-500 font-bold">
                <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                <span className="text-gray-700">{product.rating}</span>
              </span>
            )}
          </div>

          {/* Title */}
          <Link
            href={`/products/${product.slug}`}
            className="text-xs sm:text-sm font-semibold text-gray-900 hover:text-brand-accent line-clamp-1 transition"
          >
            {product.name}
          </Link>

          {/* Color Swatches */}
          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2">
              {product.colors.slice(0, 4).map((c, i) => (
                <span
                  key={i}
                  title={c.name}
                  className="w-3 h-3 rounded-full border border-gray-300 ring-1 ring-white"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              {product.colors.length > 4 && (
                <span className="text-[10px] text-gray-400 font-medium">
                  +{product.colors.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Price & Buy Now CTA */}
        <div className="pt-2.5 sm:pt-3 border-t border-gray-100 flex items-center justify-between gap-1.5 mt-2">
          <div className="flex items-baseline gap-1 sm:gap-1.5 min-w-0">
            <span className="text-xs sm:text-base font-extrabold text-gray-950 font-mono leading-none">
              ₹{product.price}
            </span>
            {product.originalPrice && (
              <span className="text-[10px] sm:text-xs text-gray-400 line-through font-mono leading-none">
                ₹{product.originalPrice}
              </span>
            )}
          </div>

          <button
            onClick={() => {
              if (isSoldOut) return;
              addToCart(product, selectedSize, product.colors ? product.colors[0]?.name : null);
            }}
            disabled={isSoldOut}
            className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition whitespace-nowrap flex-shrink-0 shadow-sm ${
              isSoldOut
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-brand-dark text-white hover:bg-brand-accent'
            }`}
          >
            {isSoldOut ? (
              <span>Sold Out</span>
            ) : (
              <>
                <ShoppingBag className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                <span className="sm:hidden">Buy</span>
                <span className="hidden sm:inline">Buy Now</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

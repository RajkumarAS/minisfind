'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Star, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';

function isVideoUrl(url) {
  if (!url) return false;
  return /\.(mp4|mov|webm|m4v)(\?.*)?$/i.test(url) || url.includes('/video/upload/');
}

export default function ProductCard({ product }) {
  const { addToCart, showToast } = useCart();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('minisfind_wishlist') || '[]');
      if (saved.includes(product.id)) setIsWishlisted(true);
    } catch {}
  }, [product.id]);

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const saved = JSON.parse(localStorage.getItem('minisfind_wishlist') || '[]');
      let updated;
      if (isWishlisted) {
        updated = saved.filter((id) => id !== product.id);
        showToast?.('Removed from Wishlist', 'info');
      } else {
        updated = [...saved, product.id];
        showToast?.('Saved to Wishlist', 'success');
      }
      localStorage.setItem('minisfind_wishlist', JSON.stringify(updated));
      setIsWishlisted(!isWishlisted);
    } catch {}
  };

  const handleQuickBagClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSoldOut) return;
    const validSizes = Array.isArray(product.sizes) ? product.sizes.filter(Boolean) : [];
    if (validSizes.length > 1 || (validSizes.length === 1 && validSizes[0] !== 'Free Size')) {
      setShowSizePicker((prev) => !prev);
    } else {
      addToCart(product, validSizes[0] || 'Free Size', product.colors?.[0]?.name || null);
    }
  };

  const handlePickSize = (e, size) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, size, product.colors?.[0]?.name || null);
    setShowSizePicker(false);
  };

  const isSoldOut = Boolean(product.outOfStock);
  const discount =
    product.discount ||
    (product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0);

  const imageList = Array.isArray(product.images) ? product.images : [];
  const primaryImage =
    imageList.find((img) => !isVideoUrl(img)) ||
    imageList[0] ||
    '/images/landing-banner-silk-sarees.jpg';

  const badgeLabel = product.badge || (product.featured ? 'BESTSELLER' : null);
  const ratingValue = product.rating ? Number(product.rating).toFixed(1) : '4.7';

  return (
    <div className="group flex flex-col bg-white rounded-none overflow-hidden transition-all duration-300">
      {/* Sharp Square Image Frame (Zero Radius) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-none bg-[#F5F0EB]">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105 ${
              isSoldOut ? 'opacity-65 grayscale-[30%]' : ''
            }`}
          />
        </Link>

        {/* Top-Right Outline Wishlist Heart */}
        <button
          onClick={toggleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-2 right-2 z-10 p-1 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)] hover:scale-110 transition"
        >
          <Heart
            className={`w-[19px] h-[19px] stroke-[1.85] transition ${
              isWishlisted ? 'fill-[#FC6295] text-[#FC6295]' : 'text-white fill-black/15'
            }`}
          />
        </button>

        {/* Bottom-Left Flat Ochre Ribbon */}
        {isSoldOut ? (
          <div className="absolute bottom-2 left-0 z-10 bg-gray-900 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none">
            SOLD OUT
          </div>
        ) : badgeLabel ? (
          <div className="absolute bottom-2 left-0 z-10 bg-[#DFBC71] text-[#141414] text-[9px] sm:text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none">
            {badgeLabel}
          </div>
        ) : null}

        {/* Bottom-Right White Rating Tag */}
        <div className="absolute bottom-2 right-1.5 z-10 bg-white/95 px-1.5 py-0.5 rounded-none flex items-center gap-0.5 shadow-sm">
          <span className="text-[10px] font-semibold text-gray-900 leading-none">{ratingValue}</span>
          <Star className="w-2.5 h-2.5 fill-emerald-600 stroke-emerald-600" />
        </div>

        {/* Quick Size Popover Drawer */}
        {showSizePicker && !isSoldOut && (
          <div
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="absolute inset-x-1.5 bottom-1.5 z-20 bg-white/95 backdrop-blur-md rounded-none p-2 shadow-xl border border-[#FC6295]"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#FC6295]">
                Select Size
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSizePicker(false);
                }}
                className="text-gray-400 hover:text-gray-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {(product.sizes || ['S', 'M', 'L', 'XL']).map((sz) => (
                <button
                  key={sz}
                  onClick={(e) => handlePickSize(e, sz)}
                  className="px-2 py-0.5 text-[10.5px] font-bold rounded-none border border-[#FC6295]/40 bg-white text-[#786762] hover:bg-[#FC6295] hover:text-white hover:border-[#FC6295] transition"
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Product Info Row */}
      <div className="pt-2 pb-1 px-1.5 sm:px-0.5 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-1.5">
          <Link
            href={`/products/${product.slug}`}
            className="text-[12.5px] sm:text-[13px] font-medium text-[#786762] hover:text-[#FC6295] line-clamp-2 leading-[1.3] transition flex-1 min-h-[32px]"
          >
            {product.name}
          </Link>

          <button
            onClick={handleQuickBagClick}
            disabled={isSoldOut}
            aria-label="Quick add to bag"
            title={isSoldOut ? 'Out of Stock' : 'Quick Add to Bag'}
            className={`w-8 h-8 rounded-none flex items-center justify-center flex-shrink-0 transition ${
              isSoldOut
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-[#FC6295] hover:bg-[#e14b7d] text-white active:scale-95'
            }`}
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.9]" />
          </button>
        </div>

        {/* Price + Discount Row */}
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 mt-0.5">
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[11px] sm:text-[11.5px] text-[#9A8D89] line-through">
              ₹{Number(product.originalPrice).toLocaleString('en-IN')}
            </span>
          )}
          <span className="text-[13px] sm:text-[14px] font-semibold text-[#786762]">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </span>
          {discount > 0 && (
            <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#FC6295]">
              {discount}% OFF
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

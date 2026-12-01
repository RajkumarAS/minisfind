'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Heart,
  Share2,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Ruler,
  ShoppingBag,
  Search,
  MapPin,
  X,
  Tag,
  Layers,
  Copy,
  Check,
  MessageCircle,
  Instagram,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import initialProductsData from '@/data/products.json';
import ProductCarousel from '@/components/ProductCarousel';
import SizeGuideModal from '@/components/SizeGuideModal';
import CustomerReviews from '@/components/CustomerReviews';
import ReviewPopupModal from '@/components/ReviewPopupModal';
import KoskiiSearchModal from '@/components/KoskiiSearchModal';

function isVideoMedia(url) {
  if (!url) return false;
  return (
    url.match(/\.(mp4|mov|webm|m4v)(\?.*)?$/i) ||
    url.includes('/video/upload/') ||
    url.startsWith('data:video/')
  );
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug;

  const [productsData, setProductsData] = useState(initialProductsData);
  const [product, setProduct] = useState(() =>
    initialProductsData.find((p) => p.slug === slug) || null
  );
  const [loading, setLoading] = useState(!initialProductsData.find((p) => p.slug === slug));

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.products;
        if (Array.isArray(list) && list.length > 0) {
          setProductsData(list);
          const found = list.find((p) => p.slug === slug);
          if (found) setProduct(found);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <div className="w-9 h-9 border-2 border-[#FC6295] border-t-transparent rounded-full animate-spin" />
        <p className="mt-3 text-xs font-medium uppercase tracking-widest text-[#FC6295]">
          Loading Style...
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center bg-white">
        <h1 className="font-serif-editorial text-3xl font-bold text-[#786762]">
          Style Not Found
        </h1>
        <p className="text-sm text-gray-500 mt-2">
          This piece may have sold out or moved to a new seasonal edit.
        </p>
        <Link
          href="/collections/all"
          className="mt-5 px-6 py-2.5 bg-[#FC6295] text-white text-xs font-bold uppercase tracking-wider"
        >
          Explore All Collections
        </Link>
      </div>
    );
  }

  return <ProductDetailContent product={product} productsData={productsData} />;
}

function ProductDetailContent({ product, productsData }) {
  const router = useRouter();
  const { addToCart, openCart, totalItems, showToast } = useCart();

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : ['/images/landing-banner-silk-sarees.jpg'];

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    product.colors && product.colors.length > 0 ? product.colors[0].name : ''
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size'
  );
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isReviewPopupOpen, setIsReviewPopupOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);

  const [pincode, setPincode] = useState('');
  const [pincodeMsg, setPincodeMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const [openAccordion, setOpenAccordion] = useState('details');
  const touchStartX = useRef(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('minisfind_wishlist') || '[]');
      setIsWishlisted(saved.includes(product.id));
    } catch {}
  }, [product.id]);

  const toggleWishlist = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('minisfind_wishlist') || '[]');
      const updated = isWishlisted
        ? saved.filter((id) => id !== product.id)
        : [...saved, product.id];
      localStorage.setItem('minisfind_wishlist', JSON.stringify(updated));
      setIsWishlisted(!isWishlisted);
      showToast?.(
        isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist',
        isWishlisted ? 'info' : 'success'
      );
    } catch {}
  };

  const getProductUrl = () => {
    if (typeof window !== 'undefined') return window.location.href;
    return `https://minisfind.com/products/${product.slug}`;
  };

  const handleShareWhatsApp = () => {
    const url = getProductUrl();
    const text = `Check out "${product.name}" for ₹${Number(product.price).toLocaleString(
      'en-IN'
    )} on Mini's Find ✨\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    setIsShareOpen(false);
  };

  const handleShareInstagram = async () => {
    const url = getProductUrl();
    try {
      await navigator.clipboard?.writeText(
        `Loved "${product.name}" (₹${Number(product.price).toLocaleString('en-IN')}) at Mini's Find! ${url}`
      );
      showToast?.('Product link copied! Paste directly into Instagram DM or Story ✨', 'success');
    } catch {}
    window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    setIsShareOpen(false);
  };

  const handleCopyProductLink = async () => {
    try {
      await navigator.clipboard?.writeText(getProductUrl());
      setCopiedLink(true);
      showToast?.('Link copied to clipboard!', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    const cleaned = pincode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPincodeMsg('Please enter a valid 6-digit Indian pincode.');
      return;
    }
    const metroPrefix = ['1', '4', '5', '6'];
    const eta = metroPrefix.includes(cleaned[0])
      ? 'Estimated delivery in 2–3 business days'
      : 'Estimated delivery in 3–5 business days';
    setPincodeMsg(`✓ Available for ${cleaned} • Dispatched within 48 hrs • ${eta}.`);
  };

  const handleCopyCoupon = () => {
    navigator.clipboard?.writeText('FLASH5');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    showToast?.('Coupon FLASH5 copied!', 'success');
  };

  const scrollToSimilar = () => {
    const el = document.getElementById('you-may-also-like');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const isOutOfStock = Boolean(product.outOfStock);
  const discount =
    product.discount ||
    (product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0);

  const ratingValue = product.rating ? Number(product.rating).toFixed(1) : '4.8';
  const skuCode =
    product.sku ||
    `MF-${String(product.id || product.slug || '001')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 10)}`;

  const relatedProducts = productsData
    .filter((p) => p.slug !== product.slug && p.category === product.category)
    .concat(productsData.filter((p) => p.slug !== product.slug && p.category !== product.category))
    .slice(0, 8);

  const activeMedia = gallery[activeImgIdx] || gallery[0];

  return (
    <div className="bg-white min-h-screen pb-20 lg:pb-12">
      {/* DESKTOP MINIMAL UTILITY BAR (No Storefront Nav Header) */}
      <div className="hidden lg:flex items-center justify-between max-w-7xl mx-auto px-6 py-3 border-b border-gray-100">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <button
            onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
            className="inline-flex items-center gap-1 font-semibold text-[#786762] hover:text-[#FC6295] transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <span className="text-gray-300">|</span>
          <Link href="/" className="hover:text-[#FC6295]">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <Link href={`/collections/${product.category || 'all'}`} className="capitalize hover:text-[#FC6295]">
            {product.category || 'Collections'}
          </Link>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="text-[#786762] font-medium truncate max-w-md">{product.name}</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setSearchOpen(true)}
            className="text-gray-700 hover:text-[#FC6295] transition"
            aria-label="Search styles"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={openCart}
            className="relative text-gray-800 hover:text-[#FC6295] transition"
            aria-label="Shopping bag"
          >
            <ShoppingBag className="w-4 h-4" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#FC6295] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* MAIN PRODUCT SECTION */}
      <div className="max-w-7xl mx-auto px-0 lg:px-6 lg:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-start">
          {/* LEFT: FULL-BLEED MOBILE / SQUARE DESKTOP GALLERY */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-2.5">
            {gallery.length > 1 && (
              <div className="hidden sm:flex flex-col gap-2 w-20 max-h-[640px] overflow-y-auto no-scrollbar flex-shrink-0">
                {gallery.map((mediaUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImgIdx(idx)}
                    className={`relative w-full aspect-[3/4] rounded-none overflow-hidden border transition ${
                      idx === activeImgIdx
                        ? 'border-[#FC6295] ring-1 ring-[#FC6295]'
                        : 'border-gray-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {isVideoMedia(mediaUrl) ? (
                      <video src={mediaUrl} muted playsInline className="w-full h-full object-cover" />
                    ) : (
                      <img
                        src={mediaUrl}
                        alt={`${product.name} view ${idx + 1}`}
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Main Photo Frame */}
            <div
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                const diff = touchStartX.current - e.changedTouches[0].clientX;
                if (diff > 45) setActiveImgIdx((prev) => (prev + 1) % gallery.length);
                else if (diff < -45)
                  setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
              }}
              className="relative flex-1 aspect-[3/4] rounded-none overflow-hidden bg-[#F5F0EB]"
            >
              {isVideoMedia(activeMedia) ? (
                <video
                  key={activeMedia}
                  src={activeMedia}
                  controls
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={activeMedia}
                  alt={product.name}
                  onClick={() => setIsLightboxOpen(true)}
                  className="w-full h-full object-cover object-top cursor-zoom-in"
                />
              )}

              {/* MOBILE OVERLAY TOP CONTROLS (< Back | Search + Heart) */}
              <div className="lg:hidden absolute top-3 left-3 right-3 z-10 flex items-start justify-between">
                <button
                  onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
                  aria-label="Go back"
                  className="p-1.5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]"
                >
                  <ChevronLeft className="w-6 h-6 stroke-[2.2]" />
                </button>

                <div className="flex flex-col items-center gap-3">
                  <button
                    onClick={() => setSearchOpen(true)}
                    aria-label="Search"
                    className="p-1 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]"
                  >
                    <Search className="w-5 h-5 stroke-[2]" />
                  </button>
                  <button
                    onClick={toggleWishlist}
                    aria-label="Toggle wishlist"
                    className="p-1 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]"
                  >
                    <Heart
                      className={`w-5 h-5 stroke-[2] ${
                        isWishlisted ? 'fill-[#FC6295] text-[#FC6295]' : 'text-white fill-black/15'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Desktop Wishlist & Share floating */}
              <div className="hidden lg:flex absolute top-3 right-3 z-10 flex-col gap-2">
                <button
                  onClick={toggleWishlist}
                  aria-label="Toggle wishlist"
                  className="w-9 h-9 bg-white/95 border border-gray-200 flex items-center justify-center text-gray-800 hover:text-[#FC6295] shadow-sm transition"
                >
                  <Heart
                    className={`w-4 h-4 ${isWishlisted ? 'fill-[#FC6295] text-[#FC6295]' : ''}`}
                  />
                </button>
                <button
                  onClick={() => setIsShareOpen(true)}
                  aria-label="Share product"
                  className="w-9 h-9 bg-white/95 border border-gray-200 flex items-center justify-center text-gray-800 hover:text-[#FC6295] shadow-sm transition"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {/* Bottom-Left View Similar Pill */}
              {relatedProducts.length > 0 && (
                <button
                  onClick={scrollToSimilar}
                  className="absolute bottom-3 left-3 z-10 bg-white/95 text-[#786762] text-[11px] font-medium px-3 py-1.5 rounded-full shadow flex items-center gap-1.5"
                >
                  <Layers className="w-3.5 h-3.5 text-[#FC6295]" />
                  <span>View Similar</span>
                </button>
              )}

              {/* Bottom-Right Share Icon on Mobile */}
              <button
                onClick={() => setIsShareOpen(true)}
                aria-label="Share product"
                className="lg:hidden absolute bottom-3 right-3 z-10 p-1.5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]"
              >
                <Share2 className="w-5 h-5" />
              </button>

              {/* Center Dot Indicators */}
              {gallery.length > 1 && (
                <div className="lg:hidden absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                  {gallery.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeImgIdx ? 'w-3.5 bg-[#FC6295]' : 'w-1.5 bg-white/65'
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* Desktop Arrows */}
              {gallery.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    aria-label="Previous image"
                    className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/85 hover:bg-[#FC6295] text-gray-900 hover:text-white items-center justify-center shadow transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveImgIdx((prev) => (prev + 1) % gallery.length)}
                    aria-label="Next image"
                    className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/85 hover:bg-[#FC6295] text-gray-900 hover:text-white items-center justify-center shadow transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RIGHT: EXACT KOSKII FONT & #786762 COLOR PRODUCT SUMMARY */}
          <div className="lg:col-span-5 px-3.5 lg:px-0 lg:sticky lg:top-6 space-y-4">
            {/* Title in Exact Poppins SemiBold #786762 */}
            <div>
              <h1 className="text-[18px] sm:text-[23px] font-semibold text-[#786762] leading-[1.32] tracking-[-0.01em]">
                {product.name}
              </h1>

              {/* Price + Right Rating Box */}
              <div className="mt-2.5 flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-[12px] font-medium uppercase text-[#8B7B75]">MRP</span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-[14px] sm:text-base text-[#8B7B75] line-through">
                        ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                      </span>
                    )}
                    <span className="text-[20px] sm:text-2xl font-semibold text-[#786762]">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </span>
                    {discount > 0 && (
                      <span className="text-[12px] sm:text-xs font-bold text-[#FC6295]">
                        {discount}% OFF
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8B7B75] mt-0.5">Inclusive of all taxes</p>
                </div>

                {/* Highlighted Rating Box (#FC6295 Border) */}
                <button
                  onClick={() => setIsReviewPopupOpen(true)}
                  className="border border-[#FC6295] px-3 py-1.5 flex items-center gap-1 text-xs font-bold text-gray-900 hover:bg-[#FFF5F8] transition flex-shrink-0"
                >
                  <span>{ratingValue}</span>
                  <Star className="w-3.5 h-3.5 fill-emerald-600 stroke-emerald-600" />
                </button>
              </div>
            </div>

            {/* DESKTOP ONLY Primary Dual CTAs (Hidden on mobile so ONLY the frozen bottom bar appears on mobile!) */}
            <div className="hidden lg:grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => {
                  if (isOutOfStock) return;
                  addToCart(product, selectedSize, selectedColor);
                  router.push('/checkout');
                }}
                disabled={isOutOfStock}
                className={`h-12 rounded-none font-semibold text-xs uppercase tracking-[0.08em] transition ${
                  isOutOfStock
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-[#FC6295] hover:bg-[#e14b7d] text-white'
                }`}
              >
                {isOutOfStock ? 'SOLD OUT' : 'BUY NOW'}
              </button>

              <button
                onClick={() => {
                  if (isOutOfStock) return;
                  addToCart(product, selectedSize, selectedColor);
                }}
                disabled={isOutOfStock}
                className={`h-12 rounded-none font-semibold text-xs uppercase tracking-[0.08em] transition ${
                  isOutOfStock
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-[#FC6295] hover:bg-[#e14b7d] text-white'
                }`}
              >
                ADD TO BAG
              </button>
            </div>

            {/* Color Swatches */}
            {product.colors && product.colors.length > 0 && (
              <div className="pt-1">
                <p className="text-xs font-medium uppercase tracking-wider text-[#8B7B75] mb-2">
                  Color: <span className="text-[#786762] font-semibold">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {product.colors.map((c, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedColor(c.name)}
                      title={c.name}
                      className={`w-7 h-7 rounded-full border-2 p-0.5 transition ${
                        selectedColor === c.name ? 'border-[#FC6295] scale-110' : 'border-gray-300'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-black/10"
                        style={{ backgroundColor: c.hex || '#FC6295' }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector + Size Guide */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#8B7B75]">
                    Select Size: <span className="text-[#786762] font-semibold">{selectedSize}</span>
                  </p>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#FC6295] underline underline-offset-2"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] px-3 py-1.5 rounded-none text-xs font-semibold uppercase tracking-wider border transition ${
                        selectedSize === size
                          ? 'bg-[#FC6295] text-white border-[#FC6295]'
                          : 'bg-white text-[#786762] border-gray-300 hover:border-[#FC6295]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Highlighted Offer Strip (#FC6295 Border & Accent) */}
            <div className="bg-[#FFF5F8] border border-dashed border-[#FC6295] px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Tag className="w-4 h-4 text-[#FC6295] flex-shrink-0" />
                <p className="text-xs text-[#786762]">
                  Extra <strong>5% OFF</strong> ₹1,990+ • Code{' '}
                  <strong className="text-[#FC6295]">FLASH5</strong>
                </p>
              </div>
              <button
                onClick={handleCopyCoupon}
                className="text-[10px] font-bold uppercase tracking-wider text-[#FC6295] border border-[#FC6295] bg-white px-2.5 py-1 hover:bg-[#FC6295] hover:text-white transition"
              >
                {copiedCode ? 'COPIED ✓' : 'COPY'}
              </button>
            </div>

            {/* Pincode Delivery Check */}
            <div className="pt-1">
              <form
                onSubmit={handleCheckPincode}
                className="flex items-center border border-[#FC6295]/50 focus-within:border-[#FC6295] px-3 h-11 bg-white"
              >
                <MapPin className="w-4 h-4 text-[#FC6295] mr-2 flex-shrink-0" />
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter pincode to check delivery"
                  className="flex-1 text-xs text-[#786762] placeholder:text-gray-400 focus:outline-none bg-transparent"
                />
                <button
                  type="submit"
                  className="text-xs font-semibold text-[#FC6295] hover:opacity-80 inline-flex items-center gap-0.5 flex-shrink-0"
                >
                  Check <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </form>
              {pincodeMsg && (
                <p className="mt-1.5 text-[11.5px] font-medium text-emerald-700">{pincodeMsg}</p>
              )}
            </div>

            {/* Compact Trust Row */}
            <div className="grid grid-cols-3 gap-2 py-2.5 px-2 bg-[#FAF6F2] border border-[#EFE6DA] text-center">
              <div className="flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-[#FC6295]" />
                <span className="text-[10px] font-medium text-[#786762]">48-Hr Dispatch</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-[#FC6295]" />
                <span className="text-[10px] font-medium text-[#786762]">7-Day Exchange</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#FC6295]" />
                <span className="text-[10px] font-medium text-[#786762]">Quality Checked</span>
              </div>
            </div>

            {/* Expandable Specification Accordions */}
            <div className="divide-y divide-gray-200 border-y border-gray-200">
              <div>
                <button
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'details' ? null : 'details')
                  }
                  className="w-full py-3.5 flex items-center justify-between text-left"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-[#786762]">
                    PRODUCT DETAILS
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#FC6295] transition-transform ${
                      openAccordion === 'details' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'details' && (
                  <div className="pb-4 text-xs text-gray-600 space-y-2.5 leading-relaxed">
                    <p>{product.description || 'Crafted in our signature boutique finish for festive and wedding celebrations.'}</p>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 pt-2 border-t border-gray-100 text-xs">
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase">SKU</span>
                        <span className="font-medium text-[#786762]">{skuCode}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase">Fabric</span>
                        <span className="font-medium text-[#786762]">
                          {product.fabric || 'Designer Silk / Chiffon Blend'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase">Includes</span>
                        <span className="font-medium text-[#786762]">
                          {product.category === 'sarees'
                            ? 'Saree (5.5m) + Blouse Piece (0.8m)'
                            : 'Complete Ensemble'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase">Care</span>
                        <span className="font-medium text-[#786762]">Dry Clean Only</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <button
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'shipping' ? null : 'shipping')
                  }
                  className="w-full py-3.5 flex items-center justify-between text-left"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-[#786762]">
                    SHIPPING &amp; DELIVERY
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#FC6295] transition-transform ${
                      openAccordion === 'shipping' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'shipping' && (
                  <div className="pb-4 text-xs text-gray-600 space-y-1.5 leading-relaxed">
                    <p>• Dispatched within 24–48 working hours.</p>
                    <p>• Metro cities: 1–3 working days | Rest of India: 3–5 working days.</p>
                  </div>
                )}
              </div>

              <div>
                <button
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'returns' ? null : 'returns')
                  }
                  className="w-full py-3.5 flex items-center justify-between text-left"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-[#786762]">
                    RETURNS &amp; EXCHANGES
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#FC6295] transition-transform ${
                      openAccordion === 'returns' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'returns' && (
                  <div className="pb-4 text-xs text-gray-600 space-y-1.5 leading-relaxed">
                    <p>• 7-day easy exchange or return on unworn items with original tags intact.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* YOU MAY ALSO LIKE */}
        {relatedProducts.length > 0 && (
          <div className="mt-6 lg:mt-10">
            <ProductCarousel title="YOU MAY ALSO LIKE" products={relatedProducts} />
          </div>
        )}

        {/* Customer Reviews */}
        <div className="mt-6 px-3.5 lg:px-0">
          <CustomerReviews
            productId={product.id}
            productName={product.name}
            initialRating={product.rating}
            initialCount={product.reviewCount}
          />
        </div>
      </div>

      {/* MOBILE FROZEN BOTTOM ACTION BAR (ONLY ONE SET OF BUTTONS ON MOBILE) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 px-3 py-2.5 flex items-center gap-2.5 shadow-[0_-6px_22px_rgba(0,0,0,0.08)]">
        <button
          onClick={() => {
            if (isOutOfStock) return;
            addToCart(product, selectedSize, selectedColor);
            router.push('/checkout');
          }}
          disabled={isOutOfStock}
          className={`flex-1 h-11 rounded-none font-semibold text-xs uppercase tracking-[0.08em] transition ${
            isOutOfStock
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-[#FC6295] hover:bg-[#e14b7d] text-white'
          }`}
        >
          {isOutOfStock ? 'SOLD OUT' : 'BUY NOW'}
        </button>

        <button
          onClick={() => {
            if (isOutOfStock) return;
            addToCart(product, selectedSize, selectedColor);
          }}
          disabled={isOutOfStock}
          className={`flex-1 h-11 rounded-none font-semibold text-xs uppercase tracking-[0.08em] transition ${
            isOutOfStock
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-[#FC6295] hover:bg-[#e14b7d] text-white'
          }`}
        >
          ADD TO BAG
        </button>
      </div>

      {/* Share Sheet Modal (WhatsApp + Instagram + Copy Link) */}
      {isShareOpen && (
        <div
          onClick={() => setIsShareOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-md p-5 shadow-2xl border-t sm:border border-gray-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#786762]">
                Share This Look
              </h3>
              <button
                onClick={() => setIsShareOpen(false)}
                className="p-1 text-gray-400 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 grid grid-cols-2 gap-3">
              <button
                onClick={handleShareWhatsApp}
                className="flex flex-col items-center justify-center gap-2 py-4 border border-emerald-500/40 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-800 transition"
              >
                <MessageCircle className="w-6 h-6" />
                <span className="text-xs font-bold uppercase tracking-wider">WhatsApp</span>
              </button>

              <button
                onClick={handleShareInstagram}
                className="flex flex-col items-center justify-center gap-2 py-4 border border-[#FC6295] bg-[#FFF5F8] hover:bg-[#FC6295] hover:text-white text-[#FC6295] transition"
              >
                <Instagram className="w-6 h-6" />
                <span className="text-xs font-bold uppercase tracking-wider">Instagram</span>
              </button>
            </div>

            <button
              onClick={handleCopyProductLink}
              className="w-full h-11 bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Product Link Copied!' : 'Copy Product Link'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Koskii Search Overlay */}
      <KoskiiSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        initialProducts={productsData}
      />

      {/* Fullscreen Koskii-Style Gallery Popup with Bottom Thumbnails */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          {/* Top Bar */}
          <div className="h-13 px-3 sm:px-6 py-3 flex items-center justify-between border-b border-gray-100 flex-shrink-0">
            <button
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Back to product"
              className="p-1.5 -ml-1 text-[#786762] hover:text-[#FC6295] transition"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <span className="text-xs font-semibold text-[#786762] tracking-wider">
              {activeImgIdx + 1} / {gallery.length}
            </span>
            <button
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close zoom"
              className="p-1.5 text-[#786762] hover:text-[#FC6295] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Zoom Showcase (Swipeable on Mobile, Arrows on Desktop) */}
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              const diff = touchStartX.current - e.changedTouches[0].clientX;
              if (diff > 45) setActiveImgIdx((prev) => (prev + 1) % gallery.length);
              else if (diff < -45)
                setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
            }}
            className="flex-1 relative flex items-center justify-center bg-[#FAF8F6] overflow-hidden p-2 sm:p-6"
          >
            {isVideoMedia(activeMedia) ? (
              <video
                key={activeMedia}
                src={activeMedia}
                controls
                autoPlay
                loop
                muted
                playsInline
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <img
                src={activeMedia}
                alt={`${product.name} zoom ${activeImgIdx + 1}`}
                className="max-h-full max-w-full object-contain"
              />
            )}

            {gallery.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="Previous image"
                  className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-[#FC6295] text-[#786762] hover:text-white border border-gray-200 items-center justify-center shadow transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setActiveImgIdx((prev) => (prev + 1) % gallery.length)}
                  aria-label="Next image"
                  className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-[#FC6295] text-[#786762] hover:text-white border border-gray-200 items-center justify-center shadow transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Scrollable Next-Images Thumbnail Strip */}
          {gallery.length > 1 && (
            <div className="px-3 sm:px-6 py-3 border-t border-gray-100 bg-white flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto no-scrollbar flex-shrink-0">
              {gallery.map((mediaUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImgIdx(idx)}
                  className={`relative w-20 h-24 sm:w-24 sm:h-28 flex-shrink-0 rounded-xl overflow-hidden border-2 transition ${
                    idx === activeImgIdx
                      ? 'border-[#FC6295] ring-2 ring-[#FC6295]/30'
                      : 'border-gray-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  {isVideoMedia(mediaUrl) ? (
                    <video src={mediaUrl} muted playsInline className="w-full h-full object-cover" />
                  ) : (
                    <img
                      src={mediaUrl}
                      alt={`${product.name} thumb ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
      <ReviewPopupModal
        isOpen={isReviewPopupOpen}
        onClose={() => setIsReviewPopupOpen(false)}
        product={product}
      />
    </div>
  );
}

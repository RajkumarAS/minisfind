'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import {
  Star,
  ShoppingBag,
  Heart,
  Share2,
  Truck,
  RotateCcw,
  ShieldCheck,
  Ruler,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Check,
  Sparkles,
  Maximize2,
  X,
  ZoomIn,
  Play,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import initialProductsData from '@/data/products.json';
import ProductCarousel from '@/components/ProductCarousel';
import SizeGuideModal from '@/components/SizeGuideModal';
import CustomerReviews from '@/components/CustomerReviews';
import ReviewPopupModal from '@/components/ReviewPopupModal';

function isVideoMedia(url) {
  if (!url) return false;
  try {
    return /\.(mp4|webm|mov)(\?|&|$)/i.test(decodeURIComponent(String(url).split('#')[0]));
  } catch {
    return /\.(mp4|webm|mov)(\?|&|$)/i.test(String(url));
  }
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug;
  const [liveProducts, setLiveProducts] = useState(initialProductsData);
  const [fetchedOnce, setFetchedOnce] = useState(false);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setLiveProducts(data);
      })
      .catch(() => {})
      .finally(() => setFetchedOnce(true));
  }, [slug]);

  const product = liveProducts.find((p) => p.slug === slug);

  if (!product && !fetchedOnce) {
    return (
      <div className="py-24 text-center px-4 max-w-md mx-auto text-sm text-gray-500">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-24 text-center px-4 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h1>
        <p className="text-sm text-gray-500 mb-6">
          The requested product may have moved or is temporarily unavailable.
        </p>
        <Link
          href="/"
          className="px-6 py-3 rounded-full bg-brand-dark text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition"
        >
          Return to Storefront
        </Link>
      </div>
    );
  }

  return <ProductDetailContent product={product} productsData={liveProducts} />;
}

function ProductDetailContent({ product, productsData }) {

  const { addToCart } = useCart();
  const router = useRouter();
  const colorScrollRef = useRef(null);
  const stockCount = product.isSoldOut
    ? 0
    : typeof product.stockQuantity === 'number'
    ? Math.max(0, product.stockQuantity)
    : 15;
  const isOutOfStock = Boolean(product.isSoldOut) || stockCount <= 0;

  const initialColor = product.colors?.[0] || { name: 'Standard', image: product.mainImage };
  const [selectedColor, setSelectedColor] = useState(initialColor.name);
  const [gallery, setGallery] = useState(
    initialColor.images && initialColor.images.length > 0
      ? initialColor.images
      : product.images && product.images.length > 0
      ? product.images
      : [product.mainImage]
  );
  const [selectedImage, setSelectedImage] = useState(
    initialColor.image || product.images?.[0] || product.mainImage
  );
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'M');
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState('');
  const [activeAccordion, setActiveAccordion] = useState('description');
  const [isReviewsPopupOpen, setIsReviewsPopupOpen] = useState(false);

  const handleOpenLightbox = (index = -1) => {
    if (index >= 0) {
      setLightboxIndex(index);
    } else {
      const currentIdx = gallery.indexOf(selectedImage);
      setLightboxIndex(currentIdx >= 0 ? currentIdx : 0);
    }
    setIsLightboxOpen(true);
  };

  // Keyboard navigation & body scroll lock for Lightbox Full View
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % gallery.length);
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [isLightboxOpen, gallery.length]);

  // Handle color change: update images, gallery, and URL; or navigate if separate product
  const handleSelectColor = (color) => {
    setSelectedColor(color.name);

    // If this color is linked to a different product slug, navigate to that product page
    if (color.productSlug && color.productSlug !== product.slug) {
      router.push(`/products/${color.productSlug}`);
      return;
    }

    const baseGallery =
      color.images && color.images.length > 0
        ? color.images
        : color.image
        ? [color.image, ...(product.images || [])]
        : product.images || [product.mainImage];
    const newGallery = [
      ...baseGallery.filter(Boolean).slice(0, 8),
      ...(product.videoUrl ? [product.videoUrl] : []),
    ].filter((v, i, a) => v && a.indexOf(v) === i);

    setGallery(newGallery);
    setSelectedImage(color.image || newGallery[0]);

    // Update URL query parameter seamlessly
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('color', color.name);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const scrollColors = (direction) => {
    if (colorScrollRef.current) {
      const offset = direction === 'left' ? -220 : 220;
      colorScrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // Check URL query param ?color= on load
  useEffect(() => {
    if (typeof window !== 'undefined' && product.colors && product.colors.length > 0) {
      const urlParams = new URLSearchParams(window.location.search);
      const colorParam = urlParams.get('color');
      if (colorParam) {
        const matched = product.colors.find(
          (c) => c.name.toLowerCase() === colorParam.toLowerCase()
        );
        if (matched) {
          handleSelectColor(matched);
        }
      }
    }
  }, [product.slug]);

  // Reset when product changes
  useEffect(() => {
    if (product) {
      const firstCol = product.colors?.[0] || { name: 'Standard', image: product.mainImage };
      setSelectedColor(firstCol.name);
      const baseGal =
        firstCol.images && firstCol.images.length > 0
          ? firstCol.images
          : product.images && product.images.length > 0
          ? product.images
          : [product.mainImage];
      const firstGal = [
        ...baseGal.filter(Boolean).slice(0, 8),
        ...(product.videoUrl ? [product.videoUrl] : []),
      ].filter((v, i, a) => v && a.indexOf(v) === i);
      setGallery(firstGal);
      setSelectedImage(firstCol.image || firstGal[0] || product.mainImage);
    }
  }, [product.id, product.slug]);

  useEffect(() => {
    const syncLocation = () => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('minisfind_pincode');
        const savedCity = localStorage.getItem('minisfind_city');
        if (saved) {
          setPincode(saved);
          setPincodeResult(
            `Delivery available to ${savedCity ? savedCity + ' (' + saved + ')' : saved} in 2-3 business days! Free Shipping & COD eligible.`
          );
        }
      }
    };

    syncLocation();
    window.addEventListener('minisfind_location_changed', syncLocation);
    return () => window.removeEventListener('minisfind_location_changed', syncLocation);
  }, []);

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode.trim().length === 6) {
      setPincodeResult('Delivery available in 2-3 business days! Free Shipping & COD eligible.');
    } else {
      setPincodeResult('Please enter a valid 6-digit Indian PIN code.');
    }
  };

  const handleAddToCart = (directBuy = false) => {
    addToCart(product, selectedSize, selectedColor, quantity);
    if (directBuy) {
      // opens cart drawer
    }
  };

  const relatedProducts = productsData
    .filter((p) => p.category === product.category && p.id !== product.id)
    .concat(productsData.filter((p) => p.isFeatured && p.id !== product.id))
    .slice(0, 4);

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
            <Link
              href={`/collections/${product.category}`}
              className="hover:text-gray-900 uppercase font-medium transition"
            >
              {product.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 font-semibold truncate max-w-[200px] sm:max-w-none">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* Main PDP Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Thumbnails list (Supports up to 8 images + Video/GIF) */}
            {gallery.length > 1 && (
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[580px] pb-2 sm:pb-0 flex-shrink-0 no-scrollbar">
                {gallery.map((mediaUrl, idx) => {
                  const isVid = isVideoMedia(mediaUrl);
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(mediaUrl)}
                      className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 transition flex-shrink-0 bg-gray-100 cursor-pointer ${
                        selectedImage === mediaUrl ? 'border-brand-accent shadow' : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      {isVid ? (
                        <div className="w-full h-full bg-gray-950 flex flex-col items-center justify-center text-white gap-1">
                          <Play className="w-5 h-5 fill-white" />
                          <span className="text-[9px] font-bold uppercase tracking-wider">Video</span>
                        </div>
                      ) : (
                        <img src={mediaUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Media Display (Image / GIF / Video) */}
            <div
              onClick={() => handleOpenLightbox()}
              className="flex-1 relative aspect-[3/4] rounded-3xl overflow-hidden bg-gray-100 shadow-md cursor-zoom-in group select-none"
              title="Click for full view"
            >
              {isVideoMedia(selectedImage) ? (
                <video
                  src={selectedImage}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  onClick={(e) => e.stopPropagation()}
                  className="w-full h-full object-cover object-center bg-black"
                />
              ) : (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-cover object-center transition-all duration-500 group-hover:scale-[1.03]"
                />
              )}

              {/* Floating Full View Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenLightbox();
                }}
                className="absolute bottom-4 right-4 z-10 px-3.5 py-1.5 rounded-full bg-black/80 hover:bg-black backdrop-blur-md text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition-all duration-200 group-hover:scale-105 cursor-pointer"
                title="Open in full view"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full View</span>
              </button>

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col items-start gap-2 z-10 pointer-events-none">
                {isOutOfStock ? (
                  <span className="bg-black text-white text-xs font-extrabold uppercase px-3 py-1 rounded-md shadow w-fit inline-block whitespace-nowrap self-start">
                    SOLD OUT
                  </span>
                ) : (
                  <>
                    {product.discountPercent && (
                      <span className="bg-brand-accent text-white text-xs font-extrabold uppercase px-2.5 py-1 rounded-md shadow w-fit inline-block whitespace-nowrap self-start">
                        {product.discountPercent}% OFF
                      </span>
                    )}
                    {product.badge && (
                      <span className="bg-black/85 backdrop-blur-md text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-md shadow w-fit inline-block whitespace-nowrap self-start">
                        {product.badge}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Product Details & Purchase Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              {/* Category & Rating */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                  {product.category}
                </span>
                {product.rating && (
                  <button
                    type="button"
                    onClick={() => setIsReviewsPopupOpen(true)}
                    className="flex items-center gap-1.5 text-xs text-gray-800 bg-amber-50 hover:bg-amber-100 px-3 py-1 rounded-xl border-2 border-[#C9305C]/60 transition shadow-sm cursor-pointer"
                    title="Open customer reviews popup"
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                    <span className="font-bold text-gray-900">{product.rating}</span>
                    <span className="text-gray-600 hover:text-black font-semibold">({product.reviewsCount} reviews)</span>
                  </button>
                )}
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight leading-tight">
                {product.name}
              </h1>

              {/* Pricing */}
              <div className="flex items-baseline gap-3 mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-gray-950 font-mono">
                  ₹{product.price}
                </span>
                {product.originalPrice && (
                  <span className="text-base sm:text-lg text-gray-400 line-through font-mono">
                    ₹{product.originalPrice}
                  </span>
                )}
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  Inclusive of all taxes
                </span>
              </div>
            </div>

            {/* Color Selection - Image Option (Maxzone / Myntra Style) */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-gray-950 uppercase tracking-wider text-xs">
                      Color :
                    </span>
                    <span className="font-bold text-gray-900 text-xs sm:text-sm bg-gray-100 px-2.5 py-0.5 rounded-md border border-gray-200">
                      {selectedColor}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-gray-400">
                    {product.colors.length} {product.colors.length === 1 ? 'Option' : 'Options'}
                  </span>
                </div>

                {/* Color Image Carousel with Navigation Arrows */}
                <div className="relative group/carousel">
                  {/* Left scroll arrow */}
                  {product.colors.length > 3 && (
                    <button
                      type="button"
                      onClick={() => scrollColors('left')}
                      className="absolute -left-2 sm:-left-3 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 border border-gray-200 shadow-md flex items-center justify-center text-gray-700 hover:text-black hover:bg-white transition cursor-pointer"
                      aria-label="Scroll colors left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  )}

                  {/* Horizontal Thumbnails Row */}
                  <div
                    ref={colorScrollRef}
                    className="flex items-start gap-2.5 sm:gap-3 overflow-x-auto scroll-smooth scrollbar-none py-1.5 px-0.5"
                  >
                    {product.colors.map((color, idx) => {
                      const isSelected = selectedColor === color.name;
                      const thumbUrl = color.image || color.images?.[0] || product.mainImage;

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectColor(color)}
                          className="flex flex-col items-center flex-shrink-0 group cursor-pointer text-left focus:outline-none transition-all duration-200 w-[72px] sm:w-[84px]"
                          title={`Select ${color.name}`}
                        >
                          {/* Image Box */}
                          <div
                            className={`relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 transition-all duration-200 ${
                              isSelected
                                ? 'ring-2 ring-gray-950 ring-offset-2 border-2 border-gray-950 shadow-md scale-[1.02]'
                                : 'border border-gray-200 hover:border-gray-400 hover:shadow-xs'
                            }`}
                          >
                            <img
                              src={thumbUrl}
                              alt={color.name}
                              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />

                            {/* Small color pip in corner */}
                            {color.hex && (
                              <span
                                className="absolute bottom-1 right-1 w-3 h-3 rounded-full border border-white shadow-xs"
                                style={{ backgroundColor: color.hex }}
                              />
                            )}

                            {/* Checkmark when active */}
                            {isSelected && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-gray-950 text-white flex items-center justify-center shadow-xs">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                          </div>

                          {/* Color Name Label under thumbnail */}
                          <span
                            className={`mt-1.5 text-[11px] leading-tight text-center truncate w-full block transition-colors ${
                              isSelected
                                ? 'font-extrabold text-gray-950'
                                : 'font-medium text-gray-600 group-hover:text-gray-900'
                            }`}
                          >
                            {color.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right scroll arrow */}
                  {product.colors.length > 3 && (
                    <button
                      type="button"
                      onClick={() => scrollColors('right')}
                      className="absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 border border-gray-200 shadow-md flex items-center justify-center text-gray-700 hover:text-black hover:bg-white transition cursor-pointer"
                      aria-label="Scroll colors right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-900">
                    Select Size: <span className="font-normal text-gray-600">{selectedSize}</span>
                  </span>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-accent hover:underline"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Guide</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`h-11 min-w-[50px] px-3 rounded-xl border text-xs font-bold font-mono transition-all flex items-center justify-center ${
                          isSelected
                            ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                            : 'bg-white text-gray-800 border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Controls & CTA Buttons */}
            <div className="space-y-3 pt-3 border-t border-gray-100">
              <div className="flex gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-3 text-gray-500 hover:bg-gray-200 transition text-sm font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 text-sm font-extrabold font-mono text-gray-900 min-w-[28px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, stockCount), q + 1))}
                    className="px-3 py-3 text-gray-500 hover:bg-gray-200 transition text-sm font-bold"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={() => handleAddToCart(false)}
                  disabled={isOutOfStock}
                  className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg ${
                    isOutOfStock
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-brand-dark hover:bg-black text-white'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'Sold Out' : `Add to Bag (${stockCount} left)`}</span>
                </button>
              </div>

              {/* Buy Now Button */}
              {!isOutOfStock && (
                <button
                  onClick={() => handleAddToCart(true)}
                  className="w-full py-3.5 px-6 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white font-bold text-xs uppercase tracking-wider transition shadow-md"
                >
                  Buy It Now
                </button>
              )}
            </div>

            {/* Pincode Delivery Checker */}
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2">
              <span className="text-xs font-bold text-gray-900 block">
                Estimated Delivery & Prepaid Express Availability
              </span>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit Pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-mono outline-none focus:border-brand-dark"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black transition"
                >
                  Check
                </button>
              </form>
              {pincodeResult && (
                <p className="text-[11px] font-medium text-emerald-700 animate-fade-in flex items-center gap-1.5 pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span>{pincodeResult}</span>
                </p>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] text-gray-500">
              <div className="p-2.5 rounded-xl bg-gray-50 flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-brand-dark" />
                <span className="font-semibold text-gray-800">Free Shipping</span>
                <span className="text-[10px]">On orders &gt; ₹499</span>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-brand-dark" />
                <span className="font-semibold text-gray-800">7-Day Return</span>
                <span className="text-[10px]">Doorstep pickup</span>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-brand-dark" />
                <span className="font-semibold text-gray-800">100% Cotton</span>
                <span className="text-[10px]">Bio-washed fabric</span>
              </div>
            </div>

            {/* Accordion Tabs */}
            <div className="pt-4 border-t border-gray-100 divide-y divide-gray-100 text-xs">
              {/* Description */}
              <div className="py-3">
                <button
                  onClick={() =>
                    setActiveAccordion(activeAccordion === 'description' ? null : 'description')
                  }
                  className="w-full flex items-center justify-between font-bold text-gray-900 uppercase tracking-wider text-left"
                >
                  <span>Product Details</span>
                  <span>{activeAccordion === 'description' ? '−' : '+'}</span>
                </button>
                {activeAccordion === 'description' && (
                  <div className="pt-2 text-gray-600 leading-relaxed space-y-2 animate-fade-in">
                    <p>{product.description}</p>
                    <ul className="list-disc pl-4 space-y-1 pt-1">
                      <li>Fit: Modern relaxed silhouette designed for Indian builds</li>
                      <li>Collar: Reinforced shape-retention anti-roll neck rib</li>
                      <li>Occasion: Versatile everyday wear from work from home to dinner</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Fabric & Care */}
              <div className="py-3">
                <button
                  onClick={() => setActiveAccordion(activeAccordion === 'fabric' ? null : 'fabric')}
                  className="w-full flex items-center justify-between font-bold text-gray-900 uppercase tracking-wider text-left"
                >
                  <span>Fabric & Care</span>
                  <span>{activeAccordion === 'fabric' ? '−' : '+'}</span>
                </button>
                {activeAccordion === 'fabric' && (
                  <div className="pt-2 text-gray-600 leading-relaxed space-y-2 animate-fade-in">
                    <p>
                      <strong>Material:</strong> {product.fabric}
                    </p>
                    <p>
                      <strong>Wash Care:</strong> {product.care}
                    </p>
                  </div>
                )}
              </div>

              {/* Shipping & Returns */}
              <div className="py-3">
                <button
                  onClick={() =>
                    setActiveAccordion(activeAccordion === 'shipping' ? null : 'shipping')
                  }
                  className="w-full flex items-center justify-between font-bold text-gray-900 uppercase tracking-wider text-left"
                >
                  <span>Shipping & Hassle-Free Returns</span>
                  <span>{activeAccordion === 'shipping' ? '−' : '+'}</span>
                </button>
                {activeAccordion === 'shipping' && (
                  <div className="pt-2 text-gray-600 leading-relaxed space-y-1.5 animate-fade-in">
                    <p>• Dispatched within 24 hours from our Tiruppur facility.</p>
                    <p>• Standard delivery across India in 2-4 business days.</p>
                    <p>• 7-day hassle-free doorstep returns and instant size exchanges.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <CustomerReviews
          productId={product.id}
          productName={product.name}
          initialRating={product.rating}
          initialCount={product.reviewsCount}
        />

        {/* Related Products Carousel */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-12 border-t border-gray-100">
            <ProductCarousel
              title="You May Also Like"
              subtitle="Pair this essential with complementary minimalist cuts"
              products={relatedProducts}
            />
          </div>
        )}
      </div>

      {/* Size Guide Modal */}
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />

      {/* Highlighted Reviews Popup Modal */}
      <ReviewPopupModal
        isOpen={isReviewsPopupOpen}
        onClose={() => setIsReviewsPopupOpen(false)}
        product={product}
      />

      {/* ========================================================= */}
      {/* FULL VIEW LIGHTBOX MODAL WITH CLOSE BUTTON */}
      {/* ========================================================= */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          {/* Top Bar: Title & Prominent Close Button */}
          <div className="flex items-center justify-between z-10 w-full max-w-7xl mx-auto px-2 py-2 border-b border-white/10">
            <div className="text-white">
              <h4 className="text-sm sm:text-base font-bold truncate max-w-[220px] sm:max-w-md">
                {product.name}
              </h4>
              <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                <span className="text-brand-accent font-semibold">{selectedColor}</span>
                <span>•</span>
                <span>
                  Image {lightboxIndex + 1} of {gallery.length}
                </span>
              </div>
            </div>

            {/* Prominent Close Button */}
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/25 active:bg-white/30 text-white flex items-center gap-1.5 transition shadow-lg cursor-pointer border border-white/20 text-xs font-bold uppercase tracking-wider"
              aria-label="Close full view"
            >
              <span>Close</span>
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {/* Center Area: Full Resolution Image & Navigation Arrows */}
          <div
            className="relative flex-1 flex items-center justify-center my-3 sm:my-5 overflow-hidden"
            onClick={() => setIsLightboxOpen(false)}
          >
            {/* Prev Arrow */}
            {gallery.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
                }}
                className="absolute left-2 sm:left-6 z-20 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center border border-white/25 shadow-2xl transition cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
            )}

            {/* Full Media */}
            {isVideoMedia(gallery[lightboxIndex] || selectedImage) ? (
              <video
                src={gallery[lightboxIndex] || selectedImage}
                autoPlay
                loop
                playsInline
                controls
                onClick={(e) => e.stopPropagation()}
                className="max-h-[70vh] sm:max-h-[76vh] max-w-full w-auto object-contain select-none rounded-2xl shadow-2xl bg-black"
              />
            ) : (
              <img
                src={gallery[lightboxIndex] || selectedImage}
                alt={`${product.name} full view`}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[70vh] sm:max-h-[76vh] max-w-full w-auto object-contain select-none rounded-2xl shadow-2xl transition-all duration-300"
              />
            )}

            {/* Next Arrow */}
            {gallery.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) => (prev + 1) % gallery.length);
                }}
                className="absolute right-2 sm:right-6 z-20 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center border border-white/25 shadow-2xl transition cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6 stroke-[2.5]" />
              </button>
            )}
          </div>

          {/* Bottom Bar: Thumbnails Strip */}
          {gallery.length > 1 && (
            <div className="flex items-center justify-center gap-2.5 sm:gap-4 overflow-x-auto py-2 z-10 w-full max-w-lg mx-auto">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setLightboxIndex(i);
                    setSelectedImage(img);
                  }}
                  className={`w-14 h-18 sm:w-16 sm:h-20 rounded-xl overflow-hidden border-2 transition flex-shrink-0 cursor-pointer ${
                    lightboxIndex === i
                      ? 'border-brand-accent scale-105 shadow-xl ring-2 ring-brand-accent/50'
                      : 'border-white/20 hover:border-white/60 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Menu,
  X,
  Search,
  ShoppingBag,
  Heart,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Star,
  Check,
  Sparkles,
  Layers,
  ArrowRight,
  Tag,
  Phone,
  Truck,
  Shield,
  Percent,
  Ruler,
  Plus,
  Minus,
  Instagram,
  Youtube,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Info,
  Zap,
  Maximize2,
  User,
  LogOut,
  Smartphone,
  KeyRound,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import initialProductsData from '@/data/products.json';
import siteConfig from '@/data/site-config.json';
import SearchModal from '@/components/SearchModal';
import SizeGuideModal from '@/components/SizeGuideModal';
import ReviewPopupModal from '@/components/ReviewPopupModal';

// Fallback 5 Home Screen Categories (Configurable dynamically via /admin)
const DEFAULT_HOME_CATEGORIES = [
  {
    id: 'kurtis',
    name: 'Kurtis',
    category: 'kurtis',
    subKey: 'ALL',
    image: '/images/model-scallop-yellow-saree.png',
  },
  {
    id: 'sarees',
    name: 'Sarees',
    category: 'sarees',
    subKey: 'ALL',
    image: '/images/model-scallop-yellow-saree.png',
  },
  {
    id: 'accessories',
    name: 'Accessories',
    category: 'tops',
    subKey: 'ALL',
    image: '/images/model-scallop-yellow-saree.png',
  },
  {
    id: 'tissue-silk',
    name: 'Tissue Silk',
    category: 'sarees',
    subKey: 'tissue',
    image: '/images/model-scallop-yellow-saree.png',
  },
  {
    id: 'cloud-cotton',
    name: 'Cloud Cotton',
    category: 'kurtis',
    subKey: 'cotton',
    image: '/images/model-scallop-yellow-saree.png',
  },
];

// Fallback Trending Video Reels (Configurable dynamically via /admin)
const DEFAULT_VIDEO_REELS = [
  {
    id: 1,
    title: 'Premium Tissue Saree Accented with Sequin Shine',
    category: 'SAREES • TISSUE',
    price: 2770,
    originalPrice: 4770,
    discount: '42% OFF',
    views: '58K',
    reelIndex: 1,
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 2,
    title: 'Blush Breeze Mul Cotton Saree',
    category: 'SAREES • MULMUL',
    price: 2955,
    originalPrice: 5955,
    discount: '50% OFF',
    views: '87K',
    reelIndex: 2,
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 3,
    title: 'Regal Split Elegance Handloom Tissue Cotton Saree',
    category: 'SAREES • HANDLOOM',
    price: 2795,
    originalPrice: 4795,
    discount: '42% OFF',
    views: '1L',
    reelIndex: 3,
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 4,
    title: 'Mul Tones – Vibrant Checks Edition Saree',
    category: 'SAREES • CHECKS',
    price: 2885,
    originalPrice: 4995,
    discount: '42% OFF',
    views: '1.2L',
    reelIndex: 4,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 5,
    title: 'Threads of Joy – Multicolor Handloom Silk Saree',
    category: 'SAREES • SILK',
    price: 2848,
    originalPrice: 3948,
    discount: '28% OFF',
    views: '44K',
    reelIndex: 5,
    image: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 6,
    title: 'Peach Blossom Block Print Anarkali Kurti',
    category: 'KURTIS • ANARKALI',
    price: 699,
    originalPrice: 1399,
    discount: '50% OFF',
    views: '95K',
    reelIndex: 6,
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 7,
    title: 'Chanderi Zari Border Pure Cotton Saree',
    category: 'SAREES • CHANDERI',
    price: 1499,
    originalPrice: 2999,
    discount: '50% OFF',
    views: '110K',
    reelIndex: 7,
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 8,
    title: 'Noor Velvet Embroidered Kurta Set',
    category: 'KURTA SETS • VELVET',
    price: 2499,
    originalPrice: 4999,
    discount: '50% OFF',
    views: '78K',
    reelIndex: 8,
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 9,
    title: 'Pastel Pink Floral Digital Print Organza Saree',
    category: 'SAREES • ORGANZA',
    price: 999,
    originalPrice: 1999,
    discount: '50% OFF',
    views: '63K',
    reelIndex: 9,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 10,
    title: 'Gulabi Handcrafted Pure Silk Banarasi Saree',
    category: 'SAREES • BANARASI',
    price: 3299,
    originalPrice: 5499,
    discount: '40% OFF',
    views: '1.5L',
    reelIndex: 10,
    image: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=800&auto=format&fit=crop',
  },
];

export default function ReelFeed() {
  const { addToCart, openCart, totalItems, isCartOpen } = useCart();

  const getProductStock = (p) => {
    if (!p || p.isSoldOut) return 0;
    return typeof p.stockQuantity === 'number' ? Math.max(0, p.stockQuantity) : 15;
  };

  // Dynamic live products & homepage/menu CMS state (synced from /api/products & /api/config)
  const [productsList, setProductsList] = useState(initialProductsData);
  const [reelsConfig, setReelsConfig] = useState(
    siteConfig.reelsHome || {
      landingBannerImage: '/images/landing-banner-silk-sarees.jpg',
      videosEyebrow: 'WATCH & SHOP',
      videosHeading: 'See it. Love it. Own it.',
      homeCategories: DEFAULT_HOME_CATEGORIES,
      videos: DEFAULT_VIDEO_REELS,
      drawerMenus: [],
      reelSubcategories: {},
    }
  );

  // Mobile OTP Account Authentication states
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authStep, setAuthStep] = useState('phone'); // 'phone' | 'otp'
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authOtp, setAuthOtp] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    // Load saved OTP session
    try {
      const saved = localStorage.getItem('minisfind_user');
      if (saved) setLoggedInUser(JSON.parse(saved));
    } catch {}

    // Fetch live updates saved via /admin
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProductsList(data);
      })
      .catch(() => {});

    fetch('/api/config', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.reelsHome) setReelsConfig(data.reelsHome);
      })
      .catch(() => {});
  }, []);

  // Refresh inventory counts whenever Cart Drawer closes (reflects Razorpay stock deduction)
  useEffect(() => {
    if (!isCartOpen) {
      fetch('/api/products', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) setProductsList(data);
        })
        .catch(() => {});
    }
  }, [isCartOpen]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    const clean = authPhone.replace(/\D/g, '');
    if (clean.length !== 10) {
      setAuthError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', phone: clean, name: authName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not send OTP.');
      } else {
        setAuthStep('otp');
        setAuthMessage(data.message || `OTP sent to +91 ${clean}`);
      }
    } catch {
      setAuthError('Network error while sending OTP.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          phone: authPhone.replace(/\D/g, ''),
          otp: authOtp.trim(),
          name: authName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid OTP.');
      } else if (data.user) {
        setLoggedInUser(data.user);
        try {
          localStorage.setItem('minisfind_user', JSON.stringify(data.user));
        } catch {}
        setIsAuthModalOpen(false);
        setAuthStep('phone');
        setAuthOtp('');
        setAuthMessage('');
      }
    } catch {
      setAuthError('Verification failed. Please retry.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogoutUser = () => {
    setLoggedInUser(null);
    try {
      localStorage.removeItem('minisfind_user');
    } catch {}
  };

  // Navigation & Drawer states
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState('kurtis');

  // Footer Newsletter states
  const [footerEmail, setFooterEmail] = useState('');
  const [footerSubscribed, setFooterSubscribed] = useState(false);

  const handleFooterSubscribe = (e) => {
    e.preventDefault();
    if (!footerEmail.trim()) return;
    setFooterSubscribed(true);
    setTimeout(() => {
      setFooterEmail('');
    }, 4000);
  };

  // Active Category & Subcategory Filter
  const [selectedMainCategory, setSelectedMainCategory] = useState('ALL');
  const [activeSubCategory, setActiveSubCategory] = useState('ALL');

  // 10 Video Reels Carousel state & scroll handler
  const [currentVideoIdx, setCurrentVideoIdx] = useState(0);
  const videoCarouselRef = useRef(null);

  // Visible dynamic categories & videos from CMS
  const visibleHomeCategories = (reelsConfig?.homeCategories || DEFAULT_HOME_CATEGORIES).filter(
    (c) => !c.hidden
  );
  const homeCatTotalPages = Math.max(1, Math.ceil(visibleHomeCategories.length / 3));

  const visibleVideoReels = (reelsConfig?.videos || DEFAULT_VIDEO_REELS).filter((v) => !v.hidden);

  // Home Category 3-per-grid Carousel state & scroll handler
  const [homeCategoryPage, setHomeCategoryPage] = useState(0);
  const homeCategoryCarouselRef = useRef(null);

  const handleHomeCategoryScroll = (e) => {
    const el = e.currentTarget;
    if (el && el.clientWidth > 0) {
      const page = Math.round(el.scrollLeft / el.clientWidth);
      setHomeCategoryPage(Math.min(Math.max(0, page), homeCatTotalPages - 1));
    }
  };

  const scrollHomeCategoryPage = (pageIdx) => {
    if (homeCategoryCarouselRef.current) {
      const width = homeCategoryCarouselRef.current.clientWidth;
      homeCategoryCarouselRef.current.scrollTo({
        left: pageIdx * width,
        behavior: 'smooth',
      });
      setHomeCategoryPage(pageIdx);
    }
  };

  const handleVideoCarouselScroll = (e) => {
    const el = e.currentTarget;
    if (el && el.clientWidth > 0) {
      const cardWidth = el.clientWidth * 0.84;
      const index = Math.round(el.scrollLeft / cardWidth);
      setCurrentVideoIdx(Math.min(Math.max(0, index), Math.max(0, visibleVideoReels.length - 1)));
    }
  };

  const scrollVideoCarouselTo = (index) => {
    if (videoCarouselRef.current) {
      const cardWidth = videoCarouselRef.current.clientWidth * 0.84;
      videoCarouselRef.current.scrollTo({
        left: index * cardWidth,
        behavior: 'smooth',
      });
      setCurrentVideoIdx(index);
    }
  };

  // Saree Subcategory pagination (Page 1 vs Page 2)
  const [sareePage, setSareePage] = useState(1);

  // Quick Add / Buy Now Modal states (color pick, size pick, size chart, qty)
  const [cartModalProduct, setCartModalProduct] = useState(null);
  const [cartModalColor, setCartModalColor] = useState(null);
  const [cartModalSize, setCartModalSize] = useState('M');
  const [cartModalQty, setCartModalQty] = useState(1);
  const [cartModalMode, setCartModalMode] = useState('buy_now'); // 'buy_now' | 'add_to_cart'
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // Product Info & Pincode Delivery Check Modal states
  const [infoModalProduct, setInfoModalProduct] = useState(null);
  const [pincodeInput, setPincodeInput] = useState('560038');
  const [deliveryCheckResult, setDeliveryCheckResult] = useState({
    pincode: '560038',
    city: 'Bengaluru / Express Zone',
    twoHourAvailable: true,
    nextDayAvailable: true,
    twoDayAvailable: true,
    error: '',
  });

  // Full View Image Modal state: { product, photoIndex }
  const [fullViewModal, setFullViewModal] = useState(null);

  const checkDeliveryByPincode = (rawPin) => {
    const clean = (rawPin ?? pincodeInput).replace(/\D/g, '').trim();
    if (clean.length !== 6) {
      setDeliveryCheckResult({
        pincode: clean,
        city: '',
        twoHourAvailable: false,
        nextDayAvailable: false,
        twoDayAvailable: false,
        error: 'Please enter a valid 6-digit Indian pincode.',
      });
      return;
    }

    const prefix2 = clean.slice(0, 2);
    const prefix3 = clean.slice(0, 3);
    const cityMap = {
      '560': 'Bengaluru',
      '600': 'Chennai',
      '641': 'Tiruppur / Coimbatore',
      '400': 'Mumbai',
      '110': 'Delhi NCR',
      '500': 'Hyderabad',
      '682': 'Kochi',
      '700': 'Kolkata',
    };

    const isExpressHub = ['56', '60', '64', '40', '11', '50', '68', '70'].includes(prefix2);
    const matchedCity = cityMap[prefix3] || (isExpressHub ? 'Metro Express Zone' : 'Standard Delivery Zone');

    setDeliveryCheckResult({
      pincode: clean,
      city: matchedCity,
      twoHourAvailable: isExpressHub,
      nextDayAvailable: true,
      twoDayAvailable: true,
      error: '',
    });
  };

  const [reviewModalProduct, setReviewModalProduct] = useState(null);

  const handleOpenInfoModal = (product, e) => {
    if (e) e.stopPropagation();
    setInfoModalProduct(product);
  };

  const handleOpenReviewModal = (product, e) => {
    if (e) e.stopPropagation();
    setReviewModalProduct(product);
  };

  const handleOpenFullView = (product, photoIndex, e) => {
    if (e) e.stopPropagation();
    setFullViewModal({ product, photoIndex });
  };

  // Per-product state: { [productId]: { colorName, photoIndex, isWishlisted } }
  const [productState, setProductState] = useState(() => {
    const initial = {};
    initialProductsData.forEach((p) => {
      const defaultColor = p.colors?.[0]?.name || 'Standard';
      initial[p.id] = {
        colorName: defaultColor,
        photoIndex: 0,
        isWishlisted: false,
      };
    });
    return initial;
  });

  // Ensure newly added admin products receive default state entries
  useEffect(() => {
    setProductState((prev) => {
      let changed = false;
      const next = { ...prev };
      productsList.forEach((p) => {
        if (!next[p.id]) {
          changed = true;
          next[p.id] = {
            colorName: p.colors?.[0]?.name || 'Standard',
            photoIndex: 0,
            isWishlisted: false,
          };
        }
      });
      return changed ? next : prev;
    });
  }, [productsList]);

  // Track currently active reel index in viewport (0: Landing Screen, 1+: Products)
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const containerRef = useRef(null);
  const reelRefs = useRef([]);

  // Touch gesture tracking for horizontal photo swiping
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  // Filter products according to category/subcategory (with safe category fallback)
  const rawFilteredProducts = productsList.filter((p) => {
    if (selectedMainCategory === 'ALL' && activeSubCategory === 'ALL') return true;

    if (selectedMainCategory !== 'ALL' && p.category !== selectedMainCategory) {
      return false;
    }

    if (activeSubCategory === 'ALL') return true;

    const query = activeSubCategory.toLowerCase();
    const nameMatch = p.name.toLowerCase().includes(query);
    const descMatch = (p.description || '').toLowerCase().includes(query);
    const slugMatch = p.slug.toLowerCase().includes(query);
    return nameMatch || descMatch || slugMatch;
  });

  const filteredProducts =
    rawFilteredProducts.length > 0
      ? rawFilteredProducts
      : productsList.filter(
          (p) => selectedMainCategory === 'ALL' || p.category === selectedMainCategory
        );

  // Trending products displayed on the Home screen
  const homeTrendingProducts = productsList.slice(0, 6);

  // Current active product
  const activeProduct =
    activeReelIndex > 0 && filteredProducts[activeReelIndex - 1]
      ? filteredProducts[activeReelIndex - 1]
      : filteredProducts[0] || productsList[0];

  const activeCategory =
    activeReelIndex === 0
      ? 'HOME'
      : activeProduct?.category || (selectedMainCategory !== 'ALL' ? selectedMainCategory : 'kurtis');

  const isVideoAsset = (url) => {
    if (!url) return false;
    try {
      return /\.(mp4|webm|mov)(\?|&|$)/i.test(decodeURIComponent(String(url).split('#')[0]));
    } catch {
      return /\.(mp4|webm|mov)(\?|&|$)/i.test(String(url));
    }
  };

  // Helper to get photos (+ optional Video/GIF) for a product under its currently selected color (up to 8 images)
  const getProductPhotos = (product) => {
    const state = productState[product.id];
    const currentColorName = state?.colorName;
    let baseList = [];

    if (product.colors && product.colors.length > 0) {
      const col = product.colors.find((c) => c.name === currentColorName) || product.colors[0];
      if (col.images && col.images.length > 0) baseList = col.images;
      else if (col.image) baseList = [col.image, ...(product.images || [])];
    }
    if (baseList.length === 0) {
      baseList =
        product.images && product.images.length > 0
          ? product.images
          : [product.mainImage || 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=1200&auto=format&fit=crop'];
    }

    return [
      ...baseList.filter(Boolean).slice(0, 8),
      ...(product.videoUrl ? [product.videoUrl] : []),
    ].filter((v, i, a) => v && a.indexOf(v) === i);
  };

  // Color selection
  const handleSelectColor = (productId, colorName) => {
    setProductState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        colorName,
        photoIndex: 0,
      },
    }));
  };

  // Photo navigation within product (horizontal story)
  const handleNextPhoto = (product, e) => {
    if (e) e.stopPropagation();
    const photos = getProductPhotos(product);
    setProductState((prev) => {
      const currentIdx = prev[product.id]?.photoIndex || 0;
      const nextIdx = (currentIdx + 1) % photos.length;
      return {
        ...prev,
        [product.id]: {
          ...prev[product.id],
          photoIndex: nextIdx,
        },
      };
    });
  };

  const handlePrevPhoto = (product, e) => {
    if (e) e.stopPropagation();
    const photos = getProductPhotos(product);
    setProductState((prev) => {
      const currentIdx = prev[product.id]?.photoIndex || 0;
      const prevIdx = (currentIdx - 1 + photos.length) % photos.length;
      return {
        ...prev,
        [product.id]: {
          ...prev[product.id],
          photoIndex: prevIdx,
        },
      };
    });
  };

  // Wishlist toggle
  const handleToggleWishlist = (productId, e) => {
    if (e) e.stopPropagation();
    setProductState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        isWishlisted: !prev[productId]?.isWishlisted,
      },
    }));
  };

  // Open Quick Add to Cart popup modal with color pick, size pick, size chart, and quantity
  const handleOpenAddToCart = (product, e) => {
    if (e) e.stopPropagation();
    const state = productState[product.id];
    const currentColor = state?.colorName || product.colors?.[0]?.name || 'Standard';
    const defaultSize = product.sizes?.[0] || 'M';
    setCartModalMode('add_to_cart');
    setCartModalProduct(product);
    setCartModalColor(currentColor);
    setCartModalSize(defaultSize);
    setCartModalQty(1);
  };

  // Open Buy Now popup modal so user can select their Color & Size before buying
  const handleOpenBuyNow = (product, e) => {
    if (e) e.stopPropagation();
    const state = productState[product.id];
    const currentColor = state?.colorName || product.colors?.[0]?.name || 'Standard';
    const defaultSize = product.sizes?.[0] || 'M';
    setCartModalMode('buy_now');
    setCartModalProduct(product);
    setCartModalColor(currentColor);
    setCartModalSize(defaultSize);
    setCartModalQty(1);
  };

  // Confirm selection inside Modal: adds chosen size & color to cart and opens Cart Drawer
  const handleConfirmAddToCart = () => {
    if (!cartModalProduct) return;
    addToCart(cartModalProduct, cartModalSize, cartModalColor, cartModalQty);
    setCartModalProduct(null);
    openCart();
  };

  // Scroll to a specific reel index (0: Landing Screen, 1+: Products)
  const scrollToReel = (index) => {
    if (index === 0) {
      handleGoHome();
      return;
    }
    if (index > 0 && index <= filteredProducts.length) {
      reelRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveReelIndex(index);
    }
  };

  // Return to Homepage / Landing Screen when top logo or Home is clicked
  const handleGoHome = () => {
    setSelectedMainCategory('ALL');
    setActiveSubCategory('ALL');
    setSareePage(1);
    setActiveReelIndex(0);
    const scrollUp = () => {
      if (containerRef.current) {
        containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (reelRefs.current[0]) {
        reelRefs.current[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    scrollUp();
    setTimeout(scrollUp, 50);
  };

  // Handle clicking a category circle pill on the Landing Screen
  const handleCategoryPillClick = (cat, subKey) => {
    setSelectedMainCategory(cat);
    setActiveSubCategory(subKey || 'ALL');
    setTimeout(() => {
      scrollToReel(1);
    }, 100);
  };

  // Horizontal touch swipe handling on photos
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (product, e) => {
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;

    if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0) {
        handleNextPhoto(product);
      } else {
        handlePrevPhoto(product);
      }
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isSearchOpen || isMenuOpen) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToReel(Math.min(activeReelIndex + 1, filteredProducts.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToReel(Math.max(activeReelIndex - 1, 0));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (activeProduct && activeReelIndex > 0) handleNextPhoto(activeProduct);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (activeProduct && activeReelIndex > 0) handlePrevPhoto(activeProduct);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeReelIndex, filteredProducts.length, activeProduct, isSearchOpen, isMenuOpen]);

  // IntersectionObserver to track visible reel
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.dataset.reelIndex);
            if (!isNaN(index)) {
              setActiveReelIndex(index);
            }
          }
        });
      },
      { threshold: 0.55 }
    );

    reelRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [filteredProducts]);

  // Menu Drawer Categories Data (Synced dynamically from /api/config & /admin, filtering hidden items)
  const defaultDrawerCategories = [
    {
      id: 'kurtis',
      name: 'Kurtis',
      mainCat: 'kurtis',
      submenus: [
        { label: 'Single Kurtis / Daily Wear', key: 'single' },
        { label: 'Anarkali & Flared Kurtis', key: 'anarkali' },
        { label: 'College & Office Wear', key: 'cotton' },
        { label: 'Festive Embroidered Kurtis', key: 'chikankari' },
      ],
    },
    {
      id: 'sarees',
      name: 'Sarees',
      mainCat: 'sarees',
      submenus: [
        { label: 'Mulmul & Pure Cotton Sarees', key: 'cotton' },
        { label: 'Tissue Silk & Soft Silk', key: 'tissue' },
        { label: 'Organza & Georgette Prints', key: 'organza' },
        { label: 'Mangalagiri & Mysore Silk', key: 'mangalagiri' },
        { label: 'Kanchi Pattu & Zari Border', key: 'zari' },
      ],
    },
    {
      id: 'accessories',
      name: 'Accessories',
      mainCat: 'tops',
      submenus: [
        { label: 'Handcrafted Dupattas & Stoles', key: 'dupatta' },
        { label: 'Ethnic Jewellery & Jhumkas', key: 'jewellery' },
        { label: 'Festive Potli Bags & Clutches', key: 'potli' },
        { label: 'Indo-Western Short Tops', key: 'peplum' },
      ],
    },
  ];

  const drawerCategories = (
    reelsConfig?.drawerMenus?.length > 0 ? reelsConfig.drawerMenus : defaultDrawerCategories
  )
    .filter((m) => !m.hidden)
    .map((m) => ({
      ...m,
      submenus: (m.submenus || []).filter((s) => !s.hidden),
    }));

  // Frozen Bottom 3-Buttons Configuration (Synced with /admin subcategories)
  const sareePage1 = (
    reelsConfig?.reelSubcategories?.sareesPage1 || [
      { label: 'COTTON', key: 'cotton' },
      { label: 'SILK', key: 'silk' },
      { label: 'TISSUE', key: 'tissue' },
    ]
  ).filter((b) => !b.hidden);

  const sareePage2 = (
    reelsConfig?.reelSubcategories?.sareesPage2 || [
      { label: 'MANGALGIRI', key: 'mangalagiri' },
      { label: 'SEMI SILK', key: 'semi-silk' },
      { label: 'KANCHI PATTU', key: 'kanchi' },
    ]
  ).filter((b) => !b.hidden);

  const kurtiButtons = (
    reelsConfig?.reelSubcategories?.kurtis || [
      { label: 'SINGLE', key: 'single' },
      { label: 'CO-ORDS', key: 'co-ord' },
      { label: '3 PIECES', key: 'suit' },
    ]
  ).filter((b) => !b.hidden);

  const accessoryButtons = (
    reelsConfig?.reelSubcategories?.accessories || [
      { label: 'DUPATTAS', key: 'dupatta' },
      { label: 'JEWELLERY', key: 'jewellery' },
      { label: 'POTLI BAGS', key: 'potli' },
    ]
  ).filter((b) => !b.hidden);

  const mainCategoryButtons = [
    { label: 'KURTIS', category: 'kurtis' },
    { label: 'SAREES', category: 'sarees' },
    { label: 'ACCESSORIES', category: 'tops' },
  ];

  // Determine which 3 buttons to display in the frozen bottom bar
  let currentBottomButtons = [];
  if (activeCategory === 'sarees') {
    currentBottomButtons = sareePage === 1 ? sareePage1 : sareePage2;
  } else if (activeCategory === 'kurtis') {
    currentBottomButtons = kurtiButtons;
  } else if (activeCategory === 'tops') {
    currentBottomButtons = accessoryButtons;
  } else {
    currentBottomButtons = mainCategoryButtons.map((b) => ({ label: b.label, key: b.category }));
  }

  // Handle clicking one of the frozen bottom 3 buttons
  const handleBottomButtonClick = (btn) => {
    if (activeCategory === 'sarees') {
      setActiveSubCategory(btn.key);
      setSelectedMainCategory('sarees');
    } else if (activeCategory === 'kurtis') {
      setActiveSubCategory(btn.key);
      setSelectedMainCategory('kurtis');
    } else if (activeCategory === 'tops') {
      setActiveSubCategory(btn.key);
      setSelectedMainCategory('tops');
    } else {
      setSelectedMainCategory(btn.key);
      setActiveSubCategory('ALL');
    }

    setTimeout(() => {
      scrollToReel(1);
    }, 100);
  };

  // Handle drawer selection
  const handleDrawerSelect = (mainCat, subKey) => {
    setSelectedMainCategory(mainCat);
    setActiveSubCategory(subKey || 'ALL');
    setIsMenuOpen(false);
    setTimeout(() => {
      scrollToReel(1);
    }, 120);
  };

  return (
    <div className="w-full h-full min-h-[100dvh] max-h-[100dvh] bg-black text-white relative flex justify-center overflow-hidden select-none">
      {/* Background ambient luxury glow on large screens */}
      <div className="hidden md:block absolute inset-0 bg-gradient-radial from-[#310A1A]/40 via-black to-black pointer-events-none" />

      {/* Main Reels Viewport Frame (Exact 390-440px on desktop, 100vw on mobile, 100dvh tall) */}
      <div className="w-full h-full min-h-[100dvh] max-h-[100dvh] md:max-w-[430px] relative bg-[#0C0207] md:shadow-[0_0_60px_rgba(0,0,0,0.9)] md:border-x md:border-white/10 overflow-hidden flex flex-col">

        {/* ========================================================= */}
        {/* FIXED TOP BAR: Left Menu | Center Logo (Click -> Home) | Right Search & Cart */}
        {/* Enhanced gradient ensures logo, menu & search buttons stay 100% visible against any background */}
        {/* ========================================================= */}
        <header className="absolute top-0 inset-x-0 z-40 pt-3.5 pb-8 px-4 flex items-center justify-between pointer-events-auto bg-gradient-to-b from-black/95 via-black/70 via-55% to-transparent drop-shadow-md">
          {/* LEFT: Menu Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-white/90 hover:text-white hover:bg-white/10 active:scale-95 transition cursor-pointer"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-6 h-6 stroke-[2.2]" />
          </button>

          {/* CENTER: Mini's Find Logo in Script Font (Redirects to Homepage on click!) */}
          <button
            type="button"
            onClick={handleGoHome}
            className="font-pacifico text-2xl tracking-wide text-white drop-shadow-md hover:scale-105 transition transform text-center cursor-pointer focus:outline-none"
            title="Go to Homepage"
          >
            Mini&apos;s Find
          </button>

          {/* RIGHT: Search + Shopping Bag with Count */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/90 hover:text-white hover:bg-white/10 active:scale-95 transition cursor-pointer"
              aria-label="Search Collection"
            >
              <Search className="w-5 h-5 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={openCart}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-white/90 hover:text-white hover:bg-white/10 active:scale-95 transition cursor-pointer"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 bg-[#C9305C] text-white text-[10px] font-bold rounded-full flex items-center justify-center font-mono shadow-md animate-pulse">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* ========================================================= */}
        {/* VERTICAL SCROLL-SNAP CONTAINER */}
        {/* Item 0: Landing Banner + Category Story Strip (Image 2 - Andamen Style) */}
        {/* Item 1+: Full-Bleed Product Reels */}
        {/* ========================================================= */}
        <div
          ref={containerRef}
          className="w-full h-full min-h-[100dvh] max-h-[100dvh] overflow-y-scroll snap-y snap-mandatory no-scrollbar relative"
        >

          {/* ========================================================= */}
          {/* SCREEN 0: SAME-SCREEN LANDING BANNER + 5 CATEGORIES -> VIDEOS -> TRENDING -> FOOTER */}
          {/* ========================================================= */}
          <div
            data-reel-index="0"
            ref={(el) => (reelRefs.current[0] = el)}
            className="w-full h-full min-h-[100dvh] max-h-[100dvh] snap-start relative flex-shrink-0 overflow-y-auto no-scrollbar bg-[#0C0207] flex flex-col justify-start"
          >
            {/* PART 1: FULL-BLEED LANDING BANNER + 3-PER-GRID BIG CATEGORIES (Neat spacing, zero blank black gap) */}
            <div className="w-full relative flex-shrink-0 h-[calc(100dvh-76px)] min-h-[540px] flex flex-col justify-between overflow-hidden bg-[#0C0207] pb-3">
              {/* Top: Full-Bleed Banner Image (Edge-to-edge left & right, zero side space, zero border radius) */}
              <div className="flex-1 min-h-0 w-full relative overflow-hidden">
                <img
                  src={reelsConfig?.landingBannerImage || '/images/landing-banner-silk-sarees.jpg'}
                  alt="Traditional Silk Sarees"
                  className="w-full h-full object-cover object-top block pointer-events-none"
                />
                {/* Soft bottom edge transition into category bar */}
                <div className="absolute bottom-0 inset-x-0 h-14 bg-gradient-to-t from-[#0C0207] to-transparent pointer-events-none" />
              </div>

              {/* Bottom of Same Screen: 3-Per-Grid Bigger Categories (Scroll right for remaining) */}
              <div className="flex-shrink-0 w-full pt-1 pb-1 bg-[#0C0207]">
                <div className="flex items-center justify-between px-3.5 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#E8C5A5] font-serif-editorial">
                    SHOP BY CATEGORY
                  </span>
                  {homeCatTotalPages > 1 && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: homeCatTotalPages }).map((_, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => scrollHomeCategoryPage(pIdx)}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                              homeCategoryPage === pIdx ? 'w-4 bg-[#C9305C]' : 'w-1.5 bg-white/30'
                            }`}
                            aria-label={`Category page ${pIdx + 1}`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          scrollHomeCategoryPage((homeCategoryPage + 1) % homeCatTotalPages)
                        }
                        className="text-[9.5px] font-bold text-white/70 hover:text-white tracking-wider font-mono cursor-pointer uppercase"
                      >
                        {homeCategoryPage + 1 < homeCatTotalPages ? 'MORE ›' : '‹ BACK'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Horizontal Snap Carousel: 3 categories per grid page */}
                <div
                  ref={homeCategoryCarouselRef}
                  onScroll={handleHomeCategoryScroll}
                  className="w-full flex items-stretch overflow-x-auto snap-x snap-mandatory no-scrollbar"
                >
                  {Array.from({ length: homeCatTotalPages }).map((_, pageIdx) => (
                    <div
                      key={pageIdx}
                      className="w-full min-w-full flex-shrink-0 snap-center grid grid-cols-3 gap-2 px-3 py-0.5"
                    >
                      {visibleHomeCategories.slice(pageIdx * 3, pageIdx * 3 + 3).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryPillClick(cat.category, cat.subKey)}
                          className="flex flex-col items-center group cursor-pointer focus:outline-none transition-transform active:scale-95"
                        >
                          <div className="w-[88px] h-[88px] sm:w-[96px] sm:h-[96px] relative flex items-center justify-center drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] group-hover:scale-105 transition-transform duration-200">
                            <img
                              src={cat.image || '/images/model-scallop-yellow-saree.png'}
                              alt={cat.name}
                              className="w-full h-full object-contain pointer-events-none"
                            />
                          </div>
                          <span className="mt-1 px-2.5 py-0.5 rounded-full bg-white/12 group-hover:bg-[#C9305C] border border-white/20 text-[10.5px] font-bold text-white tracking-wide whitespace-nowrap transition-colors">
                            {cat.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* PART 2: VIDEOS ALREADY ADDED (Mobile shows 1 video prominently, scroll right for more) */}
            <div className="w-full relative flex-shrink-0 pt-10 pb-6 px-2 bg-gradient-to-b from-[#0C0207] via-[#160611] to-black flex flex-col items-center">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#E8C5A5] mb-1">
                {reelsConfig?.videosEyebrow || 'WATCH & SHOP'}
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-extrabold text-[#F8E7D8] text-center mb-4 tracking-tight drop-shadow-md">
                {reelsConfig?.videosHeading || 'See it. Love it. Own it.'}
              </h2>

              {/* Video Cards Carousel */}
              <div className="w-full flex flex-col items-center">
                <div
                  ref={videoCarouselRef}
                  onScroll={handleVideoCarouselScroll}
                  className="w-full flex items-stretch gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar px-6 py-2"
                >
                  {visibleVideoReels.map((video, idx) => (
                    <div
                      key={video.id}
                      onClick={() => {
                        setSelectedMainCategory('ALL');
                        setActiveSubCategory('ALL');
                        setTimeout(
                          () =>
                            scrollToReel(
                              Math.min(video.reelIndex || idx + 1, Math.max(1, productsList.length))
                            ),
                          50
                        );
                      }}
                      className="w-[84vw] max-w-[330px] flex-shrink-0 snap-center rounded-2xl overflow-hidden bg-[#180A14] border border-white/15 shadow-2xl relative flex flex-col group cursor-pointer transition-all active:scale-[0.99]"
                    >
                      {/* Video or Poster Thumbnail */}
                      <div className="relative w-full aspect-[9/15] overflow-hidden bg-black">
                        {video.videoUrl ? (
                          <video
                            src={video.videoUrl}
                            poster={video.image}
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={video.image}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        )}

                        {/* Top-Left: View Count Pill */}
                        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/25 text-white text-[11px] font-bold flex items-center gap-1.5 font-mono shadow-md">
                          <span className="text-xs">👁</span>
                          <span>{video.views}</span>
                        </span>

                        {/* Top-Right: Reel Index Indicator */}
                        <span className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-md bg-white/15 backdrop-blur-md border border-white/20 text-white/90 text-[9px] font-semibold tracking-wider font-mono">
                          REEL {idx + 1}/{visibleVideoReels.length}
                        </span>

                        {/* Center Play Icon */}
                        {!video.videoUrl && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-14 h-14 rounded-full bg-black/45 backdrop-blur-md border border-white/35 flex items-center justify-center text-white shadow-2xl group-hover:scale-110 group-hover:bg-[#C9305C]/80 transition-all duration-300">
                              <svg className="w-6 h-6 fill-white ml-0.5" viewBox="0 0 24 24">
                                <polygon points="5 3 19 12 5 21 5 3"></polygon>
                              </svg>
                            </div>
                          </div>
                        )}

                        {/* Bottom Gradient with Product Info */}
                        <div className="absolute inset-x-0 bottom-0 pt-16 pb-4 px-4 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col justify-end">
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#E8C5A5] mb-1">
                            {video.category}
                          </span>
                          <h3 className="font-serif-editorial text-base sm:text-lg font-bold text-white tracking-tight leading-snug drop-shadow-md line-clamp-2">
                            {video.title}
                          </h3>

                          {/* Price Row */}
                          <div className="flex items-baseline gap-2 mt-2">
                            <span className="text-lg font-extrabold text-white font-mono tracking-tight">
                              ₹{video.price}
                            </span>
                            <span className="text-xs text-white/50 line-through font-mono">
                              ₹{video.originalPrice}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-[#C9305C] text-white uppercase tracking-wider">
                              {video.discount}
                            </span>
                          </div>

                          {/* Tap to Watch Pill */}
                          <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/15">
                            <span className="text-[11px] font-bold text-white/90 uppercase tracking-wider flex items-center gap-1">
                              <span>TAP TO WATCH REEL</span>
                              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                            </span>
                            <span className="text-[10px] font-mono text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                              In Stock
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination Dots & Navigation Controls */}
                <div className="flex items-center justify-between w-full px-6 mt-3 mb-2">
                  <div className="flex items-center gap-1.5">
                    {visibleVideoReels.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        type="button"
                        onClick={() => scrollVideoCarouselTo(dotIdx)}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          currentVideoIdx === dotIdx ? 'w-5 bg-[#C9305C]' : 'w-1.5 bg-white/30'
                        }`}
                        aria-label={`Video ${dotIdx + 1}`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-white/60">
                      {currentVideoIdx + 1} of {visibleVideoReels.length}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => scrollVideoCarouselTo(Math.max(0, currentVideoIdx - 1))}
                        disabled={currentVideoIdx === 0}
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-white transition cursor-pointer"
                        aria-label="Previous Video"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          scrollVideoCarouselTo(
                            Math.min(Math.max(0, visibleVideoReels.length - 1), currentVideoIdx + 1)
                          )
                        }
                        disabled={currentVideoIdx >= visibleVideoReels.length - 1}
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-white transition cursor-pointer"
                        aria-label="Next Video"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PART 3: TRENDING PRODUCTS (2-Column Grid of Bestselling & Trending Pieces) */}
            <div className="w-full relative flex-shrink-0 pt-6 pb-8 px-3 bg-gradient-to-b from-black via-[#14050D] to-[#0f0f11] flex flex-col items-center">
              <div className="w-full px-1 mb-4 flex items-end justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#E8C5A5] block mb-0.5">
                    MOST LOVED STYLES
                  </span>
                  <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Trending Products
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMainCategory('ALL');
                    setActiveSubCategory('ALL');
                    setTimeout(() => scrollToReel(1), 50);
                  }}
                  className="text-[10px] font-bold uppercase tracking-wider text-[#C9305C] hover:text-white transition flex items-center gap-0.5 cursor-pointer"
                >
                  <span>VIEW REELS</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 2-Column Trending Product Cards */}
              <div className="w-full grid grid-cols-2 gap-3">
                {homeTrendingProducts.map((product) => {
                  const fullIdx = productsList.findIndex((p) => p.id === product.id);
                  return (
                    <div
                      key={product.id}
                      onClick={() => {
                        setSelectedMainCategory('ALL');
                        setActiveSubCategory('ALL');
                        setTimeout(() => scrollToReel(fullIdx >= 0 ? fullIdx + 1 : 1), 60);
                      }}
                      className="rounded-2xl overflow-hidden bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#C9305C]/50 transition-all duration-300 flex flex-col group cursor-pointer shadow-lg"
                    >
                      {/* Product Photo */}
                      <div className="relative w-full aspect-[3/4] overflow-hidden bg-black/40">
                        <img
                          src={product.mainImage || product.images?.[0]}
                          alt={product.name}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                        {product.discountPercent && (
                          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#C9305C] text-white text-[8.5px] font-extrabold uppercase tracking-wider shadow">
                            {product.discountPercent}% OFF
                          </span>
                        )}
                        {product.rating && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/65 backdrop-blur-md text-amber-400 text-[9px] font-bold flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-amber-400" />
                            <span>{product.rating}</span>
                          </span>
                        )}
                      </div>

                      {/* Card Content */}
                      <div className="p-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-[8.5px] font-extrabold uppercase tracking-widest text-[#E8C5A5] block">
                            {product.category?.toUpperCase()}
                          </span>
                          <h4 className="font-serif-editorial text-xs font-bold text-white tracking-tight mt-0.5 line-clamp-2 leading-snug">
                            {product.name}
                          </h4>
                        </div>

                        <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between gap-1">
                          <div className="flex items-baseline gap-1 font-mono">
                            <span className="text-xs font-extrabold text-white">₹{product.price}</span>
                            {product.originalPrice && (
                              <span className="text-[9.5px] text-white/45 line-through">₹{product.originalPrice}</span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleOpenAddToCart(product, e)}
                            className="px-2 py-1 rounded-lg bg-white/15 hover:bg-[#C9305C] text-white text-[9px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1"
                          >
                            <ShoppingBag className="w-2.5 h-2.5" />
                            <span>ADD</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedMainCategory('ALL');
                  setActiveSubCategory('ALL');
                  setTimeout(() => scrollToReel(1), 50);
                }}
                className="mt-6 inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-[#C9305C] hover:bg-[#b0224d] text-white text-[11px] font-bold uppercase tracking-wider shadow-lg shadow-[#C9305C]/30 active:scale-95 transition cursor-pointer"
              >
                <span>EXPLORE ALL REELS</span>
                <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
              </button>
            </div>

            {/* PART 4: BRAND FOOTER */}
            <footer className="w-full relative flex-shrink-0 bg-[#0f0f11] text-gray-300 pt-8 pb-24 px-4 border-t border-white/10">
              {/* Mini's Find Club Newsletter Box */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6">
                <span className="text-[9.5px] font-bold uppercase tracking-widest text-[#C9305C] block mb-1">
                  JOIN THE MINI&apos;S FIND CLUB
                </span>
                <h4 className="font-serif-editorial text-base font-bold text-white">
                  Unlock 10% Off Your First Prepaid Order
                </h4>
                <p className="text-[11px] text-gray-400 mt-1 mb-3">
                  Early drop access, festive VIP sales &amp; fabric care guides.
                </p>

                {footerSubscribed ? (
                  <div className="flex items-center gap-2 p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-[11px] font-semibold">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Welcome! Use code <strong>MINIS10</strong> at checkout.</span>
                  </div>
                ) : (
                  <form onSubmit={handleFooterSubscribe} className="flex gap-1.5">
                    <input
                      type="email"
                      required
                      placeholder="Enter your email"
                      value={footerEmail}
                      onChange={(e) => setFooterEmail(e.target.value)}
                      className="flex-1 min-w-0 px-3 py-2 rounded-full bg-white/10 border border-white/15 text-white placeholder-gray-400 text-xs outline-none focus:border-[#C9305C] transition"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full bg-[#C9305C] hover:bg-[#b0224d] text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 flex-shrink-0 cursor-pointer transition"
                    >
                      <span>Join</span>
                      <Send className="w-3 h-3" />
                    </button>
                  </form>
                )}
              </div>

              {/* Brand Blurb & Socials */}
              <div className="mb-6">
                <span className="font-pacifico text-xl text-white tracking-wide block mb-1.5">
                  Mini&apos;s Find
                </span>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Contemporary Indian ethnic wear, handcrafted designer kurtis, Chanderi suit sets, and pure festive sarees designed for all-day elegance.
                </p>
                <div className="flex items-center gap-2.5 mt-3">
                  <a
                    href={siteConfig.contact.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#C9305C] transition"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={siteConfig.contact.social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#C9305C] transition"
                    aria-label="YouTube"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Quick Links 2-Column */}
              <div className="grid grid-cols-2 gap-4 pb-6 border-b border-white/10 text-[11px]">
                <div className="space-y-1.5">
                  <h5 className="text-[10px] font-bold uppercase tracking-widest text-white mb-2">
                    Explore
                  </h5>
                  <div>
                    <button
                      type="button"
                      onClick={() => handleCategoryPillClick('kurtis', 'ALL')}
                      className="text-gray-400 hover:text-white transition cursor-pointer"
                    >
                      Kurtis &amp; Anarkalis
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => handleCategoryPillClick('sarees', 'ALL')}
                      className="text-gray-400 hover:text-white transition cursor-pointer"
                    >
                      Handcrafted Sarees
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => handleCategoryPillClick('churidars', 'ALL')}
                      className="text-gray-400 hover:text-white transition cursor-pointer"
                    >
                      3-Piece Suit Sets
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => handleCategoryPillClick('tops', 'ALL')}
                      className="text-gray-400 hover:text-white transition cursor-pointer"
                    >
                      Accessories &amp; Tops
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h5 className="text-[10px] font-bold uppercase tracking-widest text-white mb-2">
                    Customer Care
                  </h5>
                  <div>
                    <Link href="/track-order" className="text-gray-400 hover:text-white transition">
                      Track Your Order
                    </Link>
                  </div>
                  <div>
                    <Link href="/policies/returns" className="text-gray-400 hover:text-white transition">
                      7-Day Exchanges
                    </Link>
                  </div>
                  <div>
                    <Link href="/policies/shipping" className="text-gray-400 hover:text-white transition">
                      Shipping Info
                    </Link>
                  </div>
                  <div>
                    <Link href="/policies/privacy" className="text-gray-400 hover:text-white transition">
                      Privacy Policy
                    </Link>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="py-5 border-b border-white/10 space-y-2 text-[11px] text-gray-400">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#C9305C] flex-shrink-0 mt-0.5" />
                  <span className="leading-snug">{siteConfig.contact.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#C9305C] flex-shrink-0" />
                  <a href={`tel:${siteConfig.contact.phone}`} className="hover:text-white">
                    {siteConfig.contact.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#C9305C] flex-shrink-0" />
                  <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-white">
                    {siteConfig.contact.email}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#C9305C] flex-shrink-0" />
                  <span>{siteConfig.contact.hours}</span>
                </div>
              </div>

              {/* Payment Badges & Copyright */}
              <div className="pt-4 flex flex-col items-center gap-2.5 text-center">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {['UPI', 'VISA', 'MASTERCARD', 'RUPAY', 'COD'].map((method) => (
                    <span
                      key={method}
                      className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] font-mono font-bold text-gray-300"
                    >
                      {method}
                    </span>
                  ))}
                </div>
                <p className="text-[10px] text-gray-500">
                  © 2026 Mini&apos;s Find. All rights reserved.
                </p>
              </div>
            </footer>
          </div>

          {/* ========================================================= */}
          {/* PRODUCT REELS (Each Product = 1 Full-Screen Reel) */}
          {/* ========================================================= */}
          {filteredProducts.map((product, pIdx) => {
            const state = productState[product.id] || {
              colorName: product.colors?.[0]?.name || 'Standard',
              photoIndex: 0,
              isWishlisted: false,
            };

            const photos = getProductPhotos(product);
            const currentPhoto = photos[state.photoIndex] || photos[0];
            const isWishlisted = !!state.isWishlisted;

            return (
              <div
                key={product.id}
                data-reel-index={pIdx + 1}
                ref={(el) => (reelRefs.current[pIdx + 1] = el)}
                className="w-full h-full min-h-[100dvh] max-h-[100dvh] snap-start relative flex-shrink-0 overflow-hidden bg-black flex flex-col justify-between"
                onTouchStart={handleTouchStart}
                onTouchEnd={(e) => handleTouchEnd(product, e)}
              >
                {/* STORY PROGRESS BARS (Directly under top bar) */}
                <div className="absolute top-[56px] inset-x-0 z-30 flex items-center gap-1.5 px-4 pointer-events-none">
                  {photos.map((_, dotIdx) => (
                    <div
                      key={dotIdx}
                      className="h-[2.5px] flex-1 rounded-full transition-all duration-300 overflow-hidden bg-white/30"
                    >
                      <div
                        className={`h-full bg-white transition-all duration-300 ${
                          dotIdx === state.photoIndex
                            ? 'w-full'
                            : dotIdx < state.photoIndex
                            ? 'w-full'
                            : 'w-0'
                        }`}
                      />
                    </div>
                  ))}
                </div>

                {/* FULL-BLEED VERTICAL PRODUCT IMAGE / VIDEO / GIF */}
                <div className="absolute inset-0 z-0">
                  {isVideoAsset(currentPhoto) ? (
                    <video
                      src={currentPhoto}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover object-center pointer-events-none"
                    />
                  ) : (
                    <img
                      src={currentPhoto}
                      alt={product.name}
                      className="w-full h-full object-cover object-center pointer-events-none"
                    />
                  )}

                  {/* Gradient covering ONLY till product title (Leaving upper 68%+ completely bright and clear) */}
                  <div className="absolute bottom-0 inset-x-0 h-[290px] bg-gradient-to-t from-[#0C0207] via-[#0C0207]/85 via-50% to-transparent pointer-events-none z-10" />
                </div>

                {/* TAP IMAGE TO OPEN FULL VIEW POPUP */}
                <button
                  type="button"
                  onClick={(e) => handleOpenFullView(product, state.photoIndex, e)}
                  aria-label="Open Full View Image"
                  className="absolute inset-0 z-10 w-full h-full cursor-zoom-in focus:outline-none pointer-events-auto"
                />

                {/* SUBTLE FULL VIEW EXPAND ICON TOP-RIGHT */}
                <button
                  type="button"
                  onClick={(e) => handleOpenFullView(product, state.photoIndex, e)}
                  aria-label="Full View Image"
                  title="Tap for Full View"
                  className="absolute top-[74px] right-3 z-20 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md border border-white/25 text-white/90 hover:text-white hover:bg-black/60 flex items-center justify-center active:scale-95 transition shadow-md cursor-pointer pointer-events-auto"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>

                {/* FLOATING PREV / NEXT ARROWS ON EDGES */}
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => handlePrevPhoto(product, e)}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/60 active:scale-95 transition shadow-lg cursor-pointer pointer-events-auto"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleNextPhoto(product, e)}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/60 active:scale-95 transition shadow-lg cursor-pointer pointer-events-auto"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                {/* VERTICAL DOTS INDICATOR ON RIGHT EDGE */}
                {photos.length > 1 && (
                  <div className="absolute right-2 top-[44%] -translate-y-1/2 z-20 flex flex-col items-center gap-1.5 pointer-events-none">
                    {photos.map((_, dotIdx) => (
                      <span
                        key={dotIdx}
                        className={`w-1 rounded-full transition-all duration-300 ${
                          dotIdx === state.photoIndex ? 'h-3.5 bg-white' : 'h-1 bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* ========================================================= */}
                {/* PRODUCT INFO AREA (Moved Up to bottom-[148px]) */}
                {/* ========================================================= */}
                <div className="absolute bottom-[148px] inset-x-0 z-20 px-4 pointer-events-auto">
                  {/* Category Label + Highlighted Clickable Review Box */}
                  <div className="flex items-center gap-2 mb-1 drop-shadow-md flex-wrap">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-white/90">
                      {product.category?.toUpperCase() || 'ETHNIC'} • {activeSubCategory !== 'ALL' ? activeSubCategory.toUpperCase() : 'FESTIVE'}
                    </span>
                    {product.rating && (
                      <button
                        type="button"
                        onClick={(e) => handleOpenReviewModal(product, e)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded-lg border-2 border-[#C9305C]/80 bg-black/60 hover:bg-[#C9305C]/30 text-[10px] font-bold text-amber-300 shadow-[0_0_12px_rgba(201,48,92,0.35)] cursor-pointer transition active:scale-95"
                        title="Tap to view & scroll customer reviews"
                      >
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{product.rating}</span>
                        <span className="text-white/80 font-semibold">
                          ({product.reviewsCount || 120} Reviews ›)
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Product Name (Playfair Serif Font) */}
                  <h2 className="font-serif-editorial text-lg sm:text-xl font-bold text-white tracking-tight leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] line-clamp-2">
                    {product.name}
                  </h2>

                  {/* Pricing */}
                  <div className="flex items-baseline gap-2 mt-1.5 drop-shadow-md">
                    <span className="text-xl font-extrabold text-white font-mono tracking-tight">
                      ₹{product.price}
                    </span>
                    {product.originalPrice && (
                      <span className="text-xs text-white/50 line-through font-mono">
                        ₹{product.originalPrice}
                      </span>
                    )}
                    {product.discountPercent && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-[#C9305C] text-white uppercase tracking-wider">
                        {product.discountPercent}% OFF
                      </span>
                    )}
                    {(() => {
                      const stk = getProductStock(product);
                      if (stk <= 0) {
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-rose-600/90 text-white uppercase tracking-wider">
                            SOLD OUT
                          </span>
                        );
                      }
                      if (stk <= 5) {
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-amber-500/90 text-black uppercase tracking-wider">
                            ONLY {stk} LEFT
                          </span>
                        );
                      }
                      return (
                        <span className="text-[10px] font-semibold text-emerald-400">
                          • {stk} in stock
                        </span>
                      );
                    })()}
                  </div>

                  {/* Bottom Row of Info Block: COLOUR Swatches (Left) + INFO Button Directly Above BUY NOW (Right) */}
                  <div className="mt-1 flex items-center justify-between gap-2">
                    {product.colors && product.colors.length > 0 ? (
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 px-1 min-w-0">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-white/70 flex-shrink-0">
                          COLOUR
                        </span>
                        <div className="flex items-center gap-2.5 py-1 px-0.5">
                          {product.colors.map((color, cIdx) => {
                            const isSelected = state.colorName === color.name;
                            return (
                              <button
                                key={cIdx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectColor(product.id, color.name);
                                }}
                                title={color.name}
                                className={`w-5 h-5 rounded-full transition-all duration-200 cursor-pointer flex-shrink-0 box-border ${
                                  isSelected
                                    ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0C0207] scale-110 shadow-md'
                                    : 'border border-white/40 hover:scale-105 opacity-80'
                                }`}
                                style={{ backgroundColor: color.hex || '#C9305C' }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="py-2" />
                    )}

                    {/* INFO Button positioned directly above BUY NOW */}
                    <button
                      type="button"
                      onClick={(e) => handleOpenInfoModal(product, e)}
                      aria-label="Product Info & Delivery Check"
                      className="h-8 px-3 rounded-full glass-btn text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-white/25 active:scale-95 transition shadow-md cursor-pointer flex-shrink-0"
                    >
                      <Info className="w-3.5 h-3.5 stroke-[2.2]" />
                      <span>INFO</span>
                    </button>
                  </div>
                </div>

                {/* ========================================================= */}
                {/* ACTION ROW: Wishlist Heart + ADD TO CART + BUY NOW */}
                {/* Raised to bottom-[92px] -> Generous 28px clearance from bottom 3 buttons */}
                {/* ZERO OVERLAP! All buttons exact 44px height */}
                {/* ========================================================= */}
                <div className="absolute bottom-[92px] inset-x-0 z-20 px-3 sm:px-4 flex items-center gap-2 pointer-events-auto">
                  {/* Glass Heart (Wishlist Button: Exact 44px height matching Cart button, with balanced 16px icon) */}
                  <button
                    type="button"
                    onClick={(e) => handleToggleWishlist(product.id, e)}
                    aria-label="Wishlist"
                    className={`w-[44px] h-[44px] max-h-[44px] min-h-[44px] rounded-xl glass-btn flex items-center justify-center transition-transform active:scale-90 flex-shrink-0 cursor-pointer box-border ${
                      isWishlisted ? 'border-[#C9305C] bg-[#C9305C]/25' : ''
                    }`}
                    style={{ height: '44px', width: '44px' }}
                  >
                    <Heart
                      className={`w-4 h-4 transition-all duration-300 ${
                        isWishlisted
                          ? 'fill-[#C9305C] stroke-[#C9305C] scale-110'
                          : 'stroke-white fill-transparent'
                      }`}
                    />
                  </button>

                  {/* Secondary Glass ADD TO CART Button (Exact 44px height) */}
                  <button
                    type="button"
                    disabled={getProductStock(product) <= 0}
                    onClick={(e) => handleOpenAddToCart(product, e)}
                    className="h-[44px] max-h-[44px] min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-md active:scale-[0.98] text-white font-bold text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 flex-1 shadow-md transition cursor-pointer box-border disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ height: '44px' }}
                  >
                    <ShoppingBag className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>{getProductStock(product) <= 0 ? 'SOLD OUT' : 'ADD TO CART'}</span>
                  </button>

                  {/* Primary Rose BUY NOW Button (Exact 44px height) */}
                  <button
                    type="button"
                    disabled={getProductStock(product) <= 0}
                    onClick={(e) => handleOpenBuyNow(product, e)}
                    className="h-[44px] max-h-[44px] min-h-[44px] rounded-xl bg-[#C9305C] hover:bg-[#b0224d] active:scale-[0.98] text-white font-bold text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 flex-1 shadow-lg shadow-[#C9305C]/35 transition cursor-pointer box-border disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ height: '44px' }}
                  >
                    <Sparkles className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>{getProductStock(product) <= 0 ? 'UNAVAILABLE' : 'BUY NOW'}</span>
                  </button>
                </div>

              </div>
            );
          })}
        </div>

        {/* ========================================================= */}
        {/* FROZEN STATIC BOTTOM 3-BUTTON CATEGORY BAR */}
        {/* Compact 38px height - ZERO OVERLAP */}
        {/* ========================================================= */}
        <div className="absolute bottom-0 inset-x-0 z-30 pb-2.5 pt-2 px-4 bg-gradient-to-t from-black via-black/95 to-transparent pointer-events-auto border-t border-white/5">
          <div className="flex items-center gap-2 w-full">
            {currentBottomButtons.map((btn, bIdx) => {
              const isActive =
                activeSubCategory.toLowerCase() === btn.key?.toLowerCase() ||
                (activeSubCategory === 'ALL' && bIdx === 0 && activeReelIndex > 0);

              return (
                <button
                  key={bIdx}
                  type="button"
                  onClick={() => handleBottomButtonClick(btn)}
                  className={`flex-1 h-[38px] rounded-xl text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center px-1.5 truncate ${
                    isActive
                      ? 'bg-white text-gray-950 font-extrabold shadow-md border border-white'
                      : 'bg-white/10 hover:bg-white/20 text-white/80 border border-white/20'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Sub-bar Navigation Hints */}
          <div className="flex items-center justify-between px-1 pt-1.5 text-[9px] font-bold text-white/60 tracking-wider">
            {activeCategory === 'sarees' ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (sareePage === 2) setSareePage(1);
                    else handleGoHome();
                  }}
                  className="hover:text-white transition flex items-center gap-0.5 cursor-pointer uppercase"
                >
                  {sareePage === 2 ? '‹ PREV 3' : '‹ HOME'}
                </button>

                <div className="flex items-center gap-1">
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      sareePage === 1 ? 'bg-white scale-110' : 'bg-white/40'
                    }`}
                  />
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      sareePage === 2 ? 'bg-white scale-110' : 'bg-white/40'
                    }`}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (sareePage === 1) setSareePage(2);
                    else setSareePage(1);
                  }}
                  className="hover:text-white transition flex items-center gap-0.5 cursor-pointer uppercase"
                >
                  {sareePage === 1 ? 'NEXT 3 ›' : 'PAGE 1 ›'}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="hover:text-white transition cursor-pointer uppercase"
                >
                  ‹ HOME
                </button>

                <span className="text-[9px] text-white/40">
                  {activeReelIndex === 0
                    ? 'EXPLORE COLLECTION'
                    : `PRODUCT ${activeReelIndex} OF ${filteredProducts.length}`}
                </span>

                <span className="text-white/60 uppercase">
                  {activeReelIndex === 0 ? 'SWIPE UP ↕' : 'SWIPE ↕'}
                </span>
              </>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* SLIDE-OUT MENU DRAWER (Kurtis, Sarees, Accessories) */}
        {/* ========================================================= */}
        {isMenuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
              onClick={() => setIsMenuOpen(false)}
            />

            <div className="relative w-[300px] sm:w-[320px] max-w-[85vw] h-full bg-[#12040B] border-r border-white/10 shadow-2xl flex flex-col z-10 animate-fade-in overflow-hidden">
              <div className="pt-5 pb-4 px-5 border-b border-white/10 flex items-center justify-between bg-black/40">
                <div className="flex flex-col">
                  <span className="font-pacifico text-2xl text-white">Mini&apos;s Find</span>
                  <span className="text-[10px] text-white/50 tracking-widest uppercase font-semibold mt-0.5">
                    Curated Ethnic Wear
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 no-scrollbar">
                {/* ACCOUNT & MESSAGE OTP LOGIN CARD */}
                <div className="rounded-2xl border border-[#C9305C]/35 bg-gradient-to-br from-[#C9305C]/15 to-white/[0.03] p-3.5">
                  {loggedInUser ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-[#C9305C] text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                            {(loggedInUser.name || 'M')[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {loggedInUser.name}
                            </div>
                            <div className="text-[10px] font-mono text-emerald-300 flex items-center gap-1">
                              <Check className="w-2.5 h-2.5" /> {loggedInUser.phone}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleLogoutUser}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-500/25 text-white/75 hover:text-white transition cursor-pointer"
                          title="Logout"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-white/10 text-[10px]">
                        <Link
                          href="/track-order"
                          onClick={() => setIsMenuOpen(false)}
                          className="py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-center font-bold text-white transition"
                        >
                          My Orders
                        </Link>
                        <Link
                          href="/admin"
                          onClick={() => setIsMenuOpen(false)}
                          className="py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-center font-bold text-amber-300 transition"
                        >
                          Admin Hub
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-[#E8C5A5]">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">My Account</div>
                          <div className="text-[10px] text-white/60">Login via SMS / OTP</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsAuthModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#C9305C] hover:bg-[#b0224d] text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer transition"
                      >
                        Login OTP
                      </button>
                    </div>
                  )}
                </div>

                {drawerCategories.map((cat) => {
                  const isExpanded = expandedMenu === cat.id;

                  return (
                    <div
                      key={cat.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden transition"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedMenu(isExpanded ? null : cat.id)}
                        className="w-full flex items-center justify-between p-3.5 text-left hover:bg-white/[0.06] transition cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-2 h-2 rounded-full bg-[#C9305C]" />
                          <span className="font-serif-editorial text-base font-bold text-white tracking-wide">
                            {cat.name}
                          </span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-white/70">
                            {cat.submenus.length}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-white/60 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-white' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1 space-y-1 bg-black/20 border-t border-white/5">
                          {cat.submenus.map((sub, sIdx) => (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => handleDrawerSelect(cat.mainCat, sub.key)}
                              className="w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-medium text-white/75 hover:text-white hover:bg-white/10 transition text-left cursor-pointer"
                            >
                              <span>{sub.label}</span>
                              <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="pt-4 border-t border-white/10 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleGoHome();
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white/90 flex items-center gap-2.5 transition cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-[#C9305C]" />
                    <span>Home & All Collections</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsSearchOpen(true);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white/90 flex items-center gap-2.5 transition cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-[#C9305C]" />
                    <span>Search Products</span>
                  </button>
                </div>
              </div>

              <div className="p-4 border-t border-white/10 bg-black/60 text-center">
                <span className="text-[10px] text-white/40 block">
                  🌸 Free Delivery Above ₹499 • COD Available
                </span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ========================================================= */}
      {/* QUICK ADD TO CART BOTTOM SHEET / POPUP MODAL */}
      {/* Gives color pick, size pick, size chart, and qty */}
      {/* ========================================================= */}
      {cartModalProduct && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center animate-fade-in">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setCartModalProduct(null)}
          />

          {/* Modal Bottom Sheet */}
          <div className="relative w-full sm:max-w-md max-h-[88vh] bg-[#14040D] border-t sm:border border-white/20 rounded-t-[28px] sm:rounded-3xl shadow-2xl flex flex-col z-10 overflow-hidden text-white animate-slide-up">
            {/* Mobile Drag Indicator */}
            <div className="w-10 h-1 bg-white/25 rounded-full mx-auto mt-2.5 mb-1 sm:hidden" />

            {/* Header: Product Preview & Close Button */}
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-start justify-between gap-3 bg-black/40">
              <div className="flex items-center gap-3">
                {/* Thumbnail of active color */}
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-black/50 border border-white/20 flex-shrink-0 shadow-md">
                  <img
                    src={
                      cartModalProduct.colors?.find((c) => c.name === cartModalColor)?.image ||
                      cartModalProduct.colors?.find((c) => c.name === cartModalColor)?.images?.[0] ||
                      cartModalProduct.mainImage
                    }
                    alt={cartModalProduct.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                {/* Title & Price */}
                <div className="flex flex-col">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C9305C]">
                    {cartModalProduct.category?.toUpperCase()}
                  </span>
                  <h3 className="font-serif-editorial text-sm sm:text-base font-bold text-white line-clamp-1 leading-snug">
                    {cartModalProduct.name}
                  </h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-base sm:text-lg font-extrabold text-white font-mono">
                      ₹{cartModalProduct.price}
                    </span>
                    {cartModalProduct.originalPrice && (
                      <span className="text-xs text-white/40 line-through font-mono">
                        ₹{cartModalProduct.originalPrice}
                      </span>
                    )}
                    {cartModalProduct.discountPercent && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-[#C9305C] text-white">
                        {cartModalProduct.discountPercent}% OFF
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-emerald-400 font-medium mt-0.5 flex items-center gap-1">
                    <Check className="w-3 h-3 stroke-[3]" />{' '}
                    {getProductStock(cartModalProduct) <= 0
                      ? 'Currently Sold Out'
                      : `In Stock (${getProductStock(cartModalProduct)} left) • Dispatches in 24h`}
                  </span>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setCartModalProduct(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer flex-shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body: Color Pick, Size Pick, Size Guide, Qty */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar">
              {/* 1. COLOR SELECTION WITH IMAGE SWATCHES (Previous PDP style) */}
              {cartModalProduct.colors && cartModalProduct.colors.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                        Color:
                      </span>
                      <span className="text-xs font-semibold text-white/80 bg-white/10 px-2 py-0.5 rounded-md">
                        {cartModalColor}
                      </span>
                    </div>
                    <span className="text-[10px] font-medium text-white/50">
                      {cartModalProduct.colors.length} options
                    </span>
                  </div>

                  {/* Color Image Carousel (Generous pt-2.5 pb-2.5 padding ensures top & bottom borders are completely visible with zero cutoff) */}
                  <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pt-2.5 pb-2.5 px-1">
                    {cartModalProduct.colors.map((color, cIdx) => {
                      const isSelected = cartModalColor === color.name;
                      const thumbUrl = color.image || color.images?.[0] || cartModalProduct.mainImage;

                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => setCartModalColor(color.name)}
                          className="flex flex-col items-center flex-shrink-0 group cursor-pointer text-left focus:outline-none w-[66px]"
                        >
                          <div
                            className={`relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-black/40 transition-all duration-150 box-border ${
                              isSelected
                                ? 'border-2 border-[#C9305C] shadow-[0_0_12px_rgba(201,48,92,0.6)] ring-1 ring-[#C9305C]/50'
                                : 'border border-white/20 hover:border-white/50 opacity-75'
                            }`}
                          >
                            <img
                              src={thumbUrl}
                              alt={color.name}
                              className="w-full h-full object-cover object-top"
                            />
                            {color.hex && (
                              <span
                                className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-white shadow-xs"
                                style={{ backgroundColor: color.hex }}
                              />
                            )}
                            {isSelected && (
                              <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#C9305C] text-white flex items-center justify-center shadow-xs">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <span
                            className={`mt-1.5 text-[10px] leading-tight text-center truncate w-full block ${
                              isSelected ? 'font-bold text-white' : 'font-medium text-white/60'
                            }`}
                          >
                            {color.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. SIZE SELECTION & SIZE GUIDE BUTTON */}
              {cartModalProduct.sizes && cartModalProduct.sizes.length > 0 && (
                <div className="pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                      Select Size: <span className="font-normal text-white/70">{cartModalSize}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#C9305C] hover:underline cursor-pointer"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      <span>Size Guide</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {cartModalProduct.sizes.map((size) => {
                      const isSelected = cartModalSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setCartModalSize(size)}
                          className={`h-10 min-w-[46px] px-3 rounded-xl border text-xs font-bold font-mono transition-all flex items-center justify-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#C9305C] text-white border-[#C9305C] shadow-md scale-105'
                              : 'bg-white/10 text-white/80 border-white/20 hover:bg-white/20 hover:border-white/40'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. QUANTITY SELECTOR */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                  Quantity
                </span>
                <div className="flex items-center border border-white/20 rounded-xl overflow-hidden bg-white/5">
                  <button
                    type="button"
                    onClick={() => setCartModalQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-white/70 hover:bg-white/10 active:scale-95 transition cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-extrabold font-mono text-white">
                    {cartModalQty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCartModalQty((q) =>
                        Math.min(Math.max(1, getProductStock(cartModalProduct)), q + 1)
                      )
                    }
                    className="w-9 h-9 flex items-center justify-center text-white/70 hover:bg-white/10 active:scale-95 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer: Confirm ADD TO BAG / BUY NOW */}
            <div className="p-4 border-t border-white/10 bg-black/40">
              <button
                type="button"
                onClick={handleConfirmAddToCart}
                className="w-full py-3.5 rounded-xl bg-[#C9305C] hover:bg-[#b0224d] active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#C9305C]/35 transition cursor-pointer"
              >
                {cartModalMode === 'buy_now' ? (
                  <>
                    <Sparkles className="w-4 h-4 stroke-[2.2]" />
                    <span>BUY NOW • ₹{cartModalProduct.price * cartModalQty}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 stroke-[2.2]" />
                    <span>ADD TO BAG • ₹{cartModalProduct.price * cartModalQty}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PRODUCT DETAILS & PINCODE DELIVERY CHECK POPUP (From INFO Button) */}
      {/* ========================================================= */}
      {infoModalProduct && (
        <div className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center">
          <div
            onClick={() => setInfoModalProduct(null)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
          />

          <div className="relative z-10 w-full max-w-[430px] max-h-[88dvh] bg-[#14040D] border-t sm:border border-white/20 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white">
            {/* Modal Header */}
            <div className="flex items-start justify-between p-4 sm:p-5 border-b border-white/10">
              <div className="flex gap-3 items-center min-w-0">
                <div className="w-14 h-[72px] rounded-xl overflow-hidden bg-black/40 border border-white/15 flex-shrink-0">
                  <img
                    src={infoModalProduct.mainImage || infoModalProduct.images?.[0]}
                    alt={infoModalProduct.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C9305C]">
                    PRODUCT INFO • {infoModalProduct.category?.toUpperCase()}
                  </span>
                  <h3 className="font-serif-editorial text-sm sm:text-base font-bold text-white line-clamp-2 leading-snug">
                    {infoModalProduct.name}
                  </h3>
                  <div className="flex items-baseline gap-2 mt-1 font-mono">
                    <span className="text-base font-extrabold text-white">
                      ₹{infoModalProduct.price}
                    </span>
                    {infoModalProduct.originalPrice && (
                      <span className="text-xs text-white/40 line-through">
                        ₹{infoModalProduct.originalPrice}
                      </span>
                    )}
                    {infoModalProduct.rating && (
                      <button
                        type="button"
                        onClick={() => {
                          const p = infoModalProduct;
                          setInfoModalProduct(null);
                          setReviewModalProduct(p);
                        }}
                        className="text-[10px] font-bold text-amber-300 flex items-center gap-1 ml-1 px-2 py-0.5 rounded-lg border border-[#C9305C]/70 bg-[#C9305C]/15 hover:bg-[#C9305C]/30 cursor-pointer"
                      >
                        <span>★ {infoModalProduct.rating} ({infoModalProduct.reviewsCount || 120} Reviews ›)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInfoModalProduct(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer flex-shrink-0"
                aria-label="Close Product Info"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body: Product Details + Delivery Pincode Checker */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 no-scrollbar">
              {/* 1. Product Details Section */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#E8C5A5] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#C9305C]" />
                  <span>Product Details</span>
                </h4>

                <p className="text-xs text-white/85 leading-relaxed">
                  {infoModalProduct.description ||
                    'Handcrafted pure ethnic silhouette tailored for comfortable all-day festive & everyday wear.'}
                </p>

                <div className="grid grid-cols-1 gap-2 bg-white/5 border border-white/10 rounded-2xl p-3.5 text-xs">
                  {infoModalProduct.fabric && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                        Fabric &amp; Craft
                      </span>
                      <span className="text-white/90 font-medium">{infoModalProduct.fabric}</span>
                    </div>
                  )}
                  {infoModalProduct.care && (
                    <div className="flex flex-col gap-0.5 pt-2 border-t border-white/10">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                        Wash Care
                      </span>
                      <span className="text-white/90 font-medium">{infoModalProduct.care}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="text-white/60">Available Sizes</span>
                    <span className="font-mono font-bold text-white">
                      {infoModalProduct.sizes?.join(', ') || 'Free Size'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="text-white/60">Returns &amp; Exchange</span>
                    <span className="font-semibold text-emerald-400">7-Day Doorstep Exchange</span>
                  </div>
                </div>
              </div>

              {/* 2. Delivery Pincode Check & Delivery Speeds */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#E8C5A5] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C9305C]" />
                  <span>Check Delivery Status</span>
                </h4>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    checkDeliveryByPincode(pincodeInput);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    maxLength={6}
                    inputMode="numeric"
                    placeholder="Enter 6-digit delivery pincode"
                    value={pincodeInput}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPincodeInput(val);
                      if (val.length === 6) checkDeliveryByPincode(val);
                    }}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-xs font-mono tracking-wider outline-none focus:border-[#C9305C] transition"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#C9305C] hover:bg-[#b0224d] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer transition active:scale-95 flex-shrink-0"
                  >
                    Check
                  </button>
                </form>

                {/* Quick Sample Pincodes */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  <span className="text-white/50">Try:</span>
                  {[
                    { pin: '560038', label: 'Bengaluru' },
                    { pin: '600001', label: 'Chennai' },
                    { pin: '641001', label: 'Tiruppur' },
                    { pin: '302001', label: 'Jaipur' },
                  ].map((item) => (
                    <button
                      key={item.pin}
                      type="button"
                      onClick={() => {
                        setPincodeInput(item.pin);
                        checkDeliveryByPincode(item.pin);
                      }}
                      className={`px-2 py-0.5 rounded-md border font-mono cursor-pointer transition ${
                        pincodeInput === item.pin
                          ? 'bg-[#C9305C]/25 border-[#C9305C] text-white'
                          : 'bg-white/5 border-white/15 text-white/70 hover:text-white'
                      }`}
                    >
                      {item.pin} ({item.label})
                    </button>
                  ))}
                </div>

                {/* Delivery Result Box */}
                {deliveryCheckResult.error ? (
                  <p className="text-xs text-rose-400 font-medium">{deliveryCheckResult.error}</p>
                ) : (
                  <div className="space-y-2 bg-white/5 border border-white/15 rounded-2xl p-3.5">
                    <div className="flex items-center justify-between text-[11px] pb-2 border-b border-white/10">
                      <span className="text-white/70">
                        Delivering to{' '}
                        <strong className="text-white font-mono">{deliveryCheckResult.pincode}</strong>
                      </span>
                      <span className="text-emerald-400 font-bold">{deliveryCheckResult.city}</span>
                    </div>

                    {/* Option 1: 2 Hours Express Delivery */}
                    <div className="flex items-start gap-2.5 py-1">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          deliveryCheckResult.twoHourAvailable
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-white/10 text-white/40'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">
                            {deliveryCheckResult.twoHourAvailable
                              ? '2 Hours Delivery Available'
                              : '2 Hours Express Unavailable'}
                          </span>
                          {deliveryCheckResult.twoHourAvailable && (
                            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                              EXPRESS
                            </span>
                          )}
                        </div>
                        <p className="text-[10.5px] text-white/60">
                          {deliveryCheckResult.twoHourAvailable
                            ? 'Lightning dispatch from nearest city studio • Order before 7 PM'
                            : 'Use Next Day Priority Delivery below for this pincode'}
                        </p>
                      </div>
                    </div>

                    {/* Option 2: Next Day Delivery */}
                    <div className="flex items-start gap-2.5 py-1 border-t border-white/10 pt-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">Next Day Delivery</span>
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                            TOMORROW
                          </span>
                        </div>
                        <p className="text-[10.5px] text-white/60">
                          Guaranteed priority air delivery by tomorrow evening
                        </p>
                      </div>
                    </div>

                    {/* Option 3: 2 Days Standard Delivery */}
                    <div className="flex items-start gap-2.5 py-1 border-t border-white/10 pt-2">
                      <div className="w-7 h-7 rounded-lg bg-[#C9305C]/25 text-[#ff7ca3] flex items-center justify-center flex-shrink-0">
                        <Truck className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">2 Days Delivery</span>
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                            FREE SHIPPING
                          </span>
                        </div>
                        <p className="text-[10.5px] text-white/60">
                          Free tracked doorstep delivery &amp; Cash on Delivery eligible
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer: Direct ADD TO CART / BUY NOW */}
            <div className="p-4 border-t border-white/10 bg-black/40 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const p = infoModalProduct;
                  setInfoModalProduct(null);
                  handleOpenAddToCart(p);
                }}
                className="flex-1 h-11 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>ADD TO CART</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = infoModalProduct;
                  setInfoModalProduct(null);
                  handleOpenBuyNow(p);
                }}
                className="flex-1 h-11 rounded-xl bg-[#C9305C] hover:bg-[#b0224d] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-[#C9305C]/35 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>BUY NOW</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* FULL-VIEW IMAGE POPUP MODAL (Opened when clicking product image) */}
      {/* ========================================================= */}
      {fullViewModal && (() => {
        const fvProduct = fullViewModal.product;
        const fvPhotos = getProductPhotos(fvProduct);
        const fvIdx = fullViewModal.photoIndex % fvPhotos.length;
        const fvSrc = fvPhotos[fvIdx] || fvProduct.mainImage;

        return (
          <div className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-between p-4 select-none">
            {/* Top Bar: Title + Prominent Close Button */}
            <div className="w-full max-w-[460px] flex items-center justify-between gap-3 pt-1 z-20">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#E8C5A5] block">
                  {fvProduct.category?.toUpperCase()} • {fvIdx + 1} / {fvPhotos.length}
                </span>
                <h4 className="font-serif-editorial text-sm font-bold text-white truncate">
                  {fvProduct.name}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setFullViewModal(null)}
                className="h-9 px-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition active:scale-95 flex-shrink-0"
                aria-label="Close Full View"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            {/* Full View Media Area */}
            <div className="relative flex-1 min-h-0 w-full max-w-[520px] flex items-center justify-center my-3">
              {isVideoAsset(fvSrc) ? (
                <video
                  src={fvSrc}
                  autoPlay
                  loop
                  playsInline
                  controls
                  className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl shadow-2xl bg-black"
                />
              ) : (
                <img
                  src={fvSrc}
                  alt={fvProduct.name}
                  className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl shadow-2xl pointer-events-none"
                />
              )}

              {fvPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setFullViewModal((prev) => ({
                        ...prev,
                        photoIndex: (prev.photoIndex - 1 + fvPhotos.length) % fvPhotos.length,
                      }))
                    }
                    aria-label="Previous Full View Image"
                    className="absolute left-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 border border-white/25 text-white flex items-center justify-center cursor-pointer transition active:scale-95"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFullViewModal((prev) => ({
                        ...prev,
                        photoIndex: (prev.photoIndex + 1) % fvPhotos.length,
                      }))
                    }
                    aria-label="Next Full View Image"
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 border border-white/25 text-white flex items-center justify-center cursor-pointer transition active:scale-95"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Bottom Thumbnail Strip + Close Button */}
            <div className="w-full max-w-[430px] flex flex-col items-center gap-3 pb-2 z-20">
              {fvPhotos.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                  {fvPhotos.map((src, tIdx) => (
                    <button
                      key={tIdx}
                      type="button"
                      onClick={() =>
                        setFullViewModal((prev) => ({ ...prev, photoIndex: tIdx }))
                      }
                      className={`w-12 h-14 rounded-lg overflow-hidden border-2 transition cursor-pointer flex-shrink-0 ${
                        tIdx === fvIdx
                          ? 'border-[#C9305C] scale-105 shadow-md'
                          : 'border-white/20 opacity-60 hover:opacity-100'
                      }`}
                    >
                      {isVideoAsset(src) ? (
                        <div className="w-full h-full bg-gray-900 flex items-center justify-center text-[9px] font-bold text-white uppercase">
                          VID
                        </div>
                      ) : (
                        <img src={src} alt="" className="w-full h-full object-cover" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ========================================================= */}
      {/* ACCOUNT LOGIN VIA MESSAGE OTP MODAL */}
      {/* ========================================================= */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-[105] flex items-end sm:items-center justify-center">
          <div
            onClick={() => setIsAuthModalOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative z-10 w-full max-w-[400px] bg-[#14040D] border-t sm:border border-white/20 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#C9305C]/20 border border-[#C9305C]/50 flex items-center justify-center text-[#ff7ca3]">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif-editorial text-base font-bold text-white">
                    Login with Message OTP
                  </h3>
                  <p className="text-[10.5px] text-white/60">
                    Fast passwordless sign-in to Mini&apos;s Find
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer"
                aria-label="Close login modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {authStep === 'phone' ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/70 block mb-1">
                    Full Name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ananya"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-xs outline-none focus:border-[#C9305C]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/70 block mb-1">
                    10-Digit Mobile Number *
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-mono text-white/80">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      inputMode="numeric"
                      placeholder="98765 43210"
                      value={authPhone}
                      onChange={(e) =>
                        setAuthPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm font-mono tracking-wider outline-none focus:border-[#C9305C]"
                    />
                  </div>
                </div>

                {authError && (
                  <p className="text-xs text-rose-400 font-medium">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-[#C9305C] hover:bg-[#b0224d] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#C9305C]/30 cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? 'Sending OTP...' : 'Send Message OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                {authMessage && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium">
                    {authMessage}
                  </div>
                )}

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/70 block mb-1">
                    Enter 4-Digit OTP
                  </label>
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#C9305C]" />
                    <input
                      type="text"
                      required
                      maxLength={4}
                      inputMode="numeric"
                      placeholder="• • • •"
                      value={authOtp}
                      onChange={(e) => setAuthOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-base font-mono tracking-[0.4em] text-center outline-none focus:border-[#C9305C]"
                    />
                  </div>
                </div>

                {authError && (
                  <p className="text-xs text-rose-400 font-medium">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-[#C9305C] hover:bg-[#b0224d] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#C9305C]/30 cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? 'Verifying...' : 'Verify & Login'}
                </button>

                <div className="flex items-center justify-between text-[11px] text-white/60 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthStep('phone');
                      setAuthOtp('');
                      setAuthError('');
                    }}
                    className="hover:text-white underline cursor-pointer"
                  >
                    Change Number
                  </button>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-[#ff7ca3] hover:underline font-semibold cursor-pointer"
                  >
                    Resend OTP
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Highlighted Scrollable Customer Reviews Popup */}
      <ReviewPopupModal
        isOpen={Boolean(reviewModalProduct)}
        onClose={() => setReviewModalProduct(null)}
        product={reviewModalProduct}
      />

      {/* SIZE GUIDE MODAL POPUP */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
      />

      {/* Global Search Modal Overlay */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  ShoppingBag,
  Menu,
  User,
  Heart,
  Home,
  LayoutGrid,
  Sparkles,
  Truck,
  ChevronLeft,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import MobileDrawer from './MobileDrawer';
import AccountAuthModal from './AccountAuthModal';
import KoskiiSearchModal from './KoskiiSearchModal';

const NAV_LINKS = [
  { label: 'NEW ARRIVALS', href: '/collections/all' },
  { label: 'SAREES', href: '/collections/sarees' },
  { label: 'KURTA SETS', href: '/collections/kurtis' },
  { label: 'LUXE CLUB', href: '/luxe' },
  { label: 'LEHENGAS', href: '/collections/lehengas' },
  { label: 'SHOP BY SIZE', href: '/#shop-by-size' },
  { label: 'TRACK ORDER', href: '/track-order' },
];

const SLUG_LABELS = {
  all: 'All Collections',
  sarees: 'Sarees',
  kurtis: 'Kurta Sets',
  lehengas: 'Lehengas',
  festive: 'Festive & Materials',
  luxe: "Mini's Find Luxe",
  account: 'My Account',
  'track-order': 'Track Order',
  contact: 'Contact Us',
  checkout: 'Checkout',
};

export default function Header() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { totalItems, openCart } = useCart();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [products, setProducts] = useState([]);
  const [announcementText, setAnnouncementText] = useState(
    'EXTRA 5% OFF ON PREPAID ORDERS • USE CODE FLASH5 ON MIN. ₹1990 ✨'
  );

  const isHomePage = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const syncUser = () => {
      try {
        const raw = localStorage.getItem('minisfind_user');
        setUser(raw ? JSON.parse(raw) : null);
      } catch {}
    };
    const syncWishlist = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('minisfind_wishlist') || '[]');
        setWishlistCount(Array.isArray(saved) ? saved.length : 0);
      } catch {}
    };

    syncUser();
    syncWishlist();

    const handleOpenAuth = () => setIsAuthModalOpen(true);
    window.addEventListener('minisfind-open-auth', handleOpenAuth);
    window.addEventListener('storage', () => {
      syncUser();
      syncWishlist();
    });

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
        else if (data && Array.isArray(data.products)) setProducts(data.products);
      })
      .catch(() => {});

    fetch('/api/config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg) => {
        if (Array.isArray(cfg?.announcements) && cfg.announcements[0]) {
          setAnnouncementText(cfg.announcements[0]);
        }
      })
      .catch(() => {});

    return () => {
      window.removeEventListener('minisfind-open-auth', handleOpenAuth);
    };
  }, []);

  const hideBottomBar =
    pathname.startsWith('/products/') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/admin');

  const pathSegment = pathname.split('/').filter(Boolean).pop() || '';
  const mobilePageTitle =
    SLUG_LABELS[pathSegment] ||
    (pathSegment ? pathSegment.replace(/-/g, ' ') : "Mini's Find");

  return (
    <>
      {/* Desktop Sticky Header (Frozen Top) */}
      <header className="hidden lg:block sticky top-0 z-40 bg-white border-b border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <div className="bg-[#660E21] text-white text-[11px] font-medium tracking-wider text-center py-1.5 px-3">
          {announcementText}
        </div>

        <div className="max-w-7xl mx-auto px-6">
          <div className="h-16 flex items-center justify-between gap-6">
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
              <img src="/images/logo.png" alt="Mini's Find" className="h-8 w-auto object-contain" />
              <span className="font-serif-editorial text-[28px] font-bold tracking-tight text-[#786762] lowercase">
                mini&apos;s find
              </span>
            </Link>

            {/* Desktop Search Trigger Bar */}
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              className="flex-1 max-w-xl h-10 px-4 rounded-full bg-[#FAF6F2] border border-[#FC6295]/45 hover:border-[#FC6295] flex items-center justify-between text-xs text-gray-500 transition text-left"
            >
              <span className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[#FC6295]" />
                <span>Search Sarees, Kurta Sets, Dress Materials, Lehengas...</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#FC6295]">
                Search
              </span>
            </button>

            <div className="flex items-center gap-5 flex-shrink-0">
              <Link
                href="/track-order"
                className="flex flex-col items-center text-gray-600 hover:text-[#FC6295] transition"
              >
                <Truck className="w-5 h-5 stroke-[1.75]" />
                <span className="text-[10px] font-medium mt-0.5">Track</span>
              </Link>

              <Link
                href="/collections/all"
                className="relative flex flex-col items-center text-gray-600 hover:text-[#FC6295] transition"
              >
                <Heart className="w-5 h-5 stroke-[1.75]" />
                <span className="text-[10px] font-medium mt-0.5">Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 right-1 bg-[#FC6295] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                className="flex flex-col items-center text-gray-600 hover:text-[#FC6295] transition"
              >
                <User className="w-5 h-5 stroke-[1.75]" />
                <span className="text-[10px] font-medium mt-0.5 max-w-[68px] truncate">
                  {user?.name || (user?.phone ? `+91 ${user.phone.slice(-4)}` : 'Account')}
                </span>
              </Link>

              <button
                onClick={openCart}
                className="relative flex flex-col items-center text-gray-800 hover:text-[#FC6295] transition"
                aria-label="Open shopping bag"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.85]" />
                <span className="text-[10px] font-semibold mt-0.5">Bag</span>
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#FC6295] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          <nav className="flex items-center justify-center gap-7 border-t border-gray-100 py-2.5">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-[11.5px] font-semibold uppercase tracking-[0.12em] transition hover:text-[#FC6295] ${
                    isActive ? 'text-[#FC6295] underline underline-offset-4' : 'text-[#786762]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* MOBILE HEADER */}
      {isHomePage ? (
        <header
          className={`lg:hidden fixed top-0 left-0 right-0 z-40 transition-colors duration-300 text-white px-3 pt-2.5 pb-2.5 ${
            scrolled
              ? 'bg-[#2A1015]/95 backdrop-blur-md shadow-md'
              : 'bg-gradient-to-b from-black/65 via-black/30 to-transparent'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Link href="/" className="flex items-center gap-1.5">
              <span className="font-serif-editorial text-[26px] leading-none font-bold tracking-tight lowercase text-white drop-shadow-sm">
                mini&apos;s find
              </span>
            </Link>

            <div className="flex items-center gap-3.5">
              <Link href="/collections/all" className="relative p-0.5" aria-label="Wishlist">
                <Heart className="w-[21px] h-[21px] fill-white/15" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#FC6295] text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                className="p-0.5"
                aria-label="Account"
              >
                <User className="w-[21px] h-[21px]" />
              </Link>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSearchModalOpen(true)}
            className="w-full h-9 px-4 rounded-full flex items-center justify-between text-xs bg-white/15 backdrop-blur-sm border border-white/50 text-white/90 text-left"
          >
            <span>Search Sarees, Kurta Sets...</span>
            <Search className="w-4 h-4 flex-shrink-0" />
          </button>
        </header>
      ) : (
        <>
          {/* FROZEN FIXED TOP HEADER INSIDE CATEGORY / SUBPAGES (Matches attached Koskii Category Header) */}
          <header className="lg:hidden fixed top-0 left-0 right-0 z-40 h-[52px] bg-white border-b border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] px-3 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
                className="p-1 -ml-1 text-[#786762] hover:text-[#FC6295]"
                aria-label="Go back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <Link href="/" className="flex items-center gap-1.5 min-w-0">
                <img src="/images/logo.png" alt="Logo" className="w-6 h-6 object-contain flex-shrink-0" />
                <span className="text-[15px] font-semibold text-[#786762] capitalize truncate">
                  {mobilePageTitle}
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={() => setIsSearchModalOpen(true)}
                className="p-1 text-[#786762] hover:text-[#FC6295]"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link href="/collections/all" className="relative p-1 text-[#786762]" aria-label="Wishlist">
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#FC6295] text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <button
                onClick={openCart}
                className="relative p-1 text-[#786762]"
                aria-label="Bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#FC6295] text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </header>
          <div className="lg:hidden h-[52px]" />
        </>
      )}

      {/* Floating White Rounded Mobile Bottom Nav Bar */}
      {!hideBottomBar && (
        <nav
          aria-label="Mobile bottom navigation"
          className="lg:hidden fixed bottom-2.5 left-3 right-3 z-40 py-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-[0_6px_26px_rgba(0,0,0,0.16)] border border-gray-100 flex items-center justify-around px-2"
        >
          <Link
            href="/"
            className={`flex flex-col items-center justify-center p-1.5 transition ${
              pathname === '/' ? 'text-[#FC6295]' : 'text-gray-600'
            }`}
          >
            <Home className={`w-5 h-5 ${pathname === '/' ? 'fill-[#FC6295]/15' : ''}`} />
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center p-1.5 text-gray-600 hover:text-[#FC6295]"
            aria-label="Categories"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>

          <Link
            href="/luxe"
            className={`flex flex-col items-center justify-center p-1.5 transition ${
              pathname === '/luxe' ? 'text-[#FC6295]' : 'text-[#C89B3C]'
            }`}
            aria-label="Luxe Club Collection"
          >
            <Sparkles
              className={`w-5 h-5 ${
                pathname === '/luxe' ? 'fill-[#FC6295]/20' : 'fill-[#C89B3C]/20'
              }`}
            />
          </Link>

          <button
            onClick={openCart}
            className="relative flex flex-col items-center justify-center p-1.5 text-gray-700"
            aria-label="Shopping Bag"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-[#FC6295] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>

          <Link
            href="/account"
            className={`flex flex-col items-center justify-center p-1.5 transition ${
              pathname === '/account' ? 'text-[#FC6295]' : 'text-gray-600 hover:text-[#FC6295]'
            }`}
            aria-label="Account"
          >
            <User className={`w-5 h-5 ${pathname === '/account' ? 'fill-[#FC6295]/15' : ''}`} />
          </Link>
        </nav>
      )}

      <MobileDrawer isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      <AccountAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthChanged={(u) => setUser(u)}
      />
      <KoskiiSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        initialProducts={products}
      />
    </>
  );
}

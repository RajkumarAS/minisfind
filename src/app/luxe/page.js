'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Crown, Sparkles, Lock, ShoppingBag, Star, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import AccountAuthModal from '@/components/AccountAuthModal';
import staticProducts from '@/data/products.json';

function isVideoUrl(url) {
  if (!url) return false;
  return /\.(mp4|mov|webm|m4v)(\?.*)?$/i.test(url) || url.includes('/video/upload/');
}

const LUXE_EDITS = [
  {
    title: 'Bridal Couture',
    subtitle: 'Hand-embroidered lehengas & reception edits',
    image: '/images/wedding-bride.jpg',
    href: '/collections/lehengas',
  },
  {
    title: 'Heritage Pure Silks',
    subtitle: 'Banarasi weaves & zari heirloom drapes',
    image: '/images/landing-banner-silk-sarees.jpg',
    href: '/collections/sarees',
  },
  {
    title: 'Soiree Silhouettes',
    subtitle: 'Statement looks for sangeet & cocktail',
    image: '/images/wedding-bridesmaid.jpg',
    href: '/collections/festive',
  },
];

export default function LuxePage() {
  const router = useRouter();
  const { addToCart, showToast } = useCart();

  const [products, setProducts] = useState(staticProducts || []);
  const [user, setUser] = useState(null);
  const [clubStats, setClubStats] = useState({
    isClubMember: false,
    balance: 0,
    nearestExpiryDate: null,
  });
  const [joining, setJoining] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const loadUserAndClub = async () => {
    let parsedUser = null;
    try {
      const raw = localStorage.getItem('minisfind_user');
      parsedUser = raw ? JSON.parse(raw) : null;
    } catch {}
    setUser(parsedUser);

    if (parsedUser?.phone) {
      try {
        const res = await fetch(`/api/club?phone=${encodeURIComponent(parsedUser.phone)}`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          setClubStats(data);
        }
      } catch {}
    } else {
      setClubStats({ isClubMember: false, balance: 0, nearestExpiryDate: null });
    }
  };

  useEffect(() => {
    loadUserAndClub();
    window.addEventListener('storage', loadUserAndClub);

    fetch('/api/products', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.products;
        if (Array.isArray(list) && list.length > 0) setProducts(list);
      })
      .catch(() => {});

    return () => window.removeEventListener('storage', loadUserAndClub);
  }, []);

  const handleJoinClub = async () => {
    if (!user?.phone) {
      setIsAuthOpen(true);
      return;
    }
    setJoining(true);
    try {
      const res = await fetch('/api/club', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: user.phone, name: user.name, action: 'join' }),
      });
      const data = await res.json();
      if (res.ok) {
        setClubStats(data);
        showToast?.('Welcome to MinisFind Club! Luxe collection unlocked ✨', 'success');
      }
    } catch {
    } finally {
      setJoining(false);
    }
  };

  const handleLuxePurchase = (product, buyNow = false) => {
    if (!clubStats.isClubMember) {
      if (!user?.phone) {
        showToast?.('Sign in & join MinisFind Club to shop Luxe pieces', 'info');
        setIsAuthOpen(true);
      } else {
        handleJoinClub();
      }
      return;
    }
    const size = product.sizes?.[0] || 'Free Size';
    const color = product.colors?.[0]?.name || null;
    addToCart(product, size, color);
    if (buyNow) router.push('/checkout');
  };

  const luxeProducts = [...products].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));

  return (
    <div className="min-h-screen bg-[#0D0C0C] text-white pb-24 lg:pb-14">
      {/* 1. AJIO LUXE STYLE HERO BANNER */}
      <section className="relative border-b border-[#D4AF37]/25 overflow-hidden">
        <div className="relative h-[340px] sm:h-[420px] lg:h-[460px] w-full">
          <img
            src="/images/hero-scallop-section.jpg"
            alt="Mini's Find Luxe Collection"
            className="w-full h-full object-cover object-top opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0C0C] via-[#0D0C0C]/55 to-black/50" />

          <div className="absolute inset-0 max-w-6xl mx-auto px-4 flex flex-col items-center justify-center text-center">
            <div className="inline-flex items-center gap-2 border border-[#D4AF37]/60 bg-black/50 backdrop-blur-sm px-4 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#F1D57A] mb-3">
              <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>MEMBERS ONLY ATELIER</span>
            </div>

            <h1 className="font-serif-editorial text-4xl sm:text-6xl font-bold tracking-[0.12em] text-white uppercase">
              MINI&apos;S FIND <span className="text-[#D4AF37] italic">LUXE</span>
            </h1>

            <p className="text-xs sm:text-sm text-white/80 max-w-lg mt-3 leading-relaxed">
              Curated luxury silks, artisan stonework &amp; bridal ensembles exclusively reserved for{' '}
              <strong className="text-[#FC6295]">MinisFind Club</strong> members. Earn{' '}
              <strong className="text-[#F1D57A]">+20 Club Points</strong> on every purchase (valid 45 days).
            </p>
          </div>
        </div>
      </section>

      {/* 2. CLUB MEMBERSHIP & POINTS WALLET PANEL */}
      <section className="max-w-6xl mx-auto px-3 sm:px-6 -mt-8 relative z-10">
        <div className="bg-[#171515] border border-[#D4AF37]/45 p-5 sm:p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#F1D57A] flex items-center justify-center flex-shrink-0">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              {clubStats.isClubMember ? (
                <>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                      MinisFind Club Active
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Verified Member
                    </span>
                  </div>
                  <p className="text-xs text-white/75 mt-1">
                    Available Balance:{' '}
                    <strong className="text-[#F1D57A] font-mono text-sm">
                      {clubStats.balance} Club Points
                    </strong>{' '}
                    (1 Pt = ₹1 Discount • Valid 45 Days
                    {clubStats.nearestExpiryDate ? ` • Next expiry ${clubStats.nearestExpiryDate}` : ''})
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                    Join MinisFind Club &amp; Unlock Luxe Purchases
                  </h2>
                  <p className="text-xs text-white/75 mt-1">
                    Free membership • Earn <strong>20 Club Points</strong> on every order with{' '}
                    <strong>45-day validity</strong> to redeem on future Luxe &amp; festive orders.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="w-full md:w-auto flex-shrink-0">
            {clubStats.isClubMember ? (
              <Link
                href="/account"
                className="w-full md:w-auto px-6 py-3 border border-[#D4AF37] text-[#F1D57A] hover:bg-[#D4AF37] hover:text-black text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition"
              >
                <span>View Club Wallet</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <button
                onClick={handleJoinClub}
                disabled={joining}
                className="w-full md:w-auto px-7 py-3.5 bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {joining ? 'Joining Club...' : user ? 'Join Club Free Now' : 'Login & Join Club'}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. LUXE EDITORIAL SHOWCASE STRIP */}
      <section className="max-w-6xl mx-auto px-3 sm:px-6 pt-9">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-[0.1em] text-[#F1D57A] uppercase">
            Curated Couture Houses
          </h2>
          <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">
            LUXE CAPSULE
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:gap-4">
          {LUXE_EDITS.map((edit) => (
            <Link
              key={edit.title}
              href={edit.href}
              className="group relative aspect-[3/4] overflow-hidden border border-[#2C2824]"
            >
              <img
                src={edit.image}
                alt={edit.title}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-4">
                <p className="font-serif-editorial text-sm sm:text-xl font-bold text-[#F1D57A]">
                  {edit.title}
                </p>
                <p className="hidden sm:block text-[11px] text-white/75 mt-0.5">{edit.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. LUXE EXCLUSIVE CATALOG GRID */}
      <section className="max-w-7xl mx-auto px-1.5 sm:px-6 pt-10">
        <div className="text-center mb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D4AF37]">
            EARN 20 CLUB POINTS PER PURCHASE
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white tracking-wider uppercase mt-1">
            THE LUXE COLLECTION
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-[6px] gap-y-5 sm:gap-4">
          {luxeProducts.map((product) => {
            const img =
              (product.images || []).find((m) => !isVideoUrl(m)) ||
              '/images/landing-banner-silk-sarees.jpg';
            const isSoldOut = Boolean(product.outOfStock);

            return (
              <div
                key={product.id || product.slug}
                className="bg-[#161414] border border-[#2B2621] flex flex-col group"
              >
                <Link href={`/products/${product.slug}`} className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={img}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-2 left-2 bg-black/80 border border-[#D4AF37]/60 text-[#F1D57A] text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.16em] px-2 py-0.5">
                    LUXE EDIT
                  </div>
                  <div className="absolute bottom-2 left-2 bg-[#FC6295] text-white text-[8.5px] font-bold uppercase tracking-wider px-2 py-0.5">
                    +20 CLUB PTS
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-white flex items-center gap-0.5">
                    <span>{product.rating ? Number(product.rating).toFixed(1) : '4.9'}</span>
                    <Star className="w-2.5 h-2.5 fill-[#D4AF37] stroke-[#D4AF37]" />
                  </div>
                </Link>

                <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-xs sm:text-[13px] font-medium text-white/90 hover:text-[#F1D57A] line-clamp-2 leading-snug"
                    >
                      {product.name}
                    </Link>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-sm sm:text-base font-semibold text-[#F1D57A]">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="text-[11px] text-white/40 line-through">
                          ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>

                  {clubStats.isClubMember ? (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => handleLuxePurchase(product, true)}
                        disabled={isSoldOut}
                        className="py-2 bg-[#D4AF37] hover:bg-[#e5c150] text-black text-[10px] sm:text-xs font-bold uppercase tracking-wider transition disabled:opacity-40"
                      >
                        {isSoldOut ? 'Sold Out' : 'Buy Now'}
                      </button>
                      <button
                        onClick={() => handleLuxePurchase(product, false)}
                        disabled={isSoldOut}
                        className="py-2 bg-[#FC6295] hover:bg-[#e14b7d] text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition disabled:opacity-40"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Bag</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleLuxePurchase(product, false)}
                      className="w-full py-2.5 border border-[#D4AF37]/70 hover:bg-[#FC6295] hover:border-[#FC6295] text-[#F1D57A] hover:text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Lock className="w-3 h-3" />
                      <span>Join Club to Buy</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust Footer */}
      <div className="max-w-4xl mx-auto px-4 mt-10 text-center text-[11px] text-white/50 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
        <span>Authenticity Guaranteed • +20 Club Points credited per order (Valid 45 Days)</span>
      </div>

      <AccountAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthChanged={() => {
          loadUserAndClub();
        }}
      />
    </div>
  );
}

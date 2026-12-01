'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Crown,
  ListChecks,
  Phone,
  Ruler,
  HelpCircle,
  FileText,
  ShieldCheck,
  RotateCcw,
  ChevronRight,
  LogOut,
  X,
  Instagram,
  Facebook,
  Youtube,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import AccountAuthModal from '@/components/AccountAuthModal';
import SizeGuideModal from '@/components/SizeGuideModal';

export default function AccountPage() {
  const [user, setUser] = useState(null);
  const [clubStats, setClubStats] = useState({
    isClubMember: false,
    balance: 0,
    nearestExpiryDate: null,
    ledger: [],
  });
  const [joiningClub, setJoiningClub] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);

  const syncUserAndClub = async () => {
    let parsed = null;
    try {
      const raw = localStorage.getItem('minisfind_user');
      parsed = raw ? JSON.parse(raw) : null;
    } catch {}
    setUser(parsed);

    if (parsed?.phone) {
      try {
        const res = await fetch(`/api/club?phone=${encodeURIComponent(parsed.phone)}`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          setClubStats(data);
        }
      } catch {}
    } else {
      setClubStats({ isClubMember: false, balance: 0, nearestExpiryDate: null, ledger: [] });
    }
  };

  useEffect(() => {
    syncUserAndClub();
    window.addEventListener('storage', syncUserAndClub);
    return () => window.removeEventListener('storage', syncUserAndClub);
  }, []);

  const handleJoinClub = async () => {
    if (!user?.phone) {
      setIsClubModalOpen(false);
      setIsAuthModalOpen(true);
      return;
    }
    setJoiningClub(true);
    try {
      const res = await fetch('/api/club', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: user.phone, name: user.name, action: 'join' }),
      });
      if (res.ok) {
        const data = await res.json();
        setClubStats(data);
      }
    } catch {
    } finally {
      setJoiningClub(false);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('minisfind_user');
      setUser(null);
      setClubStats({ isClubMember: false, balance: 0, nearestExpiryDate: null, ledger: [] });
      window.dispatchEvent(new Event('storage'));
    } catch {}
  };

  const menuRows = [
    {
      id: 'club',
      title: 'MinisFind Club',
      subtitle: clubStats.isClubMember
        ? `${clubStats.balance} Club Points Active • Valid 45 days`
        : 'Earn 20 Club Points per order • Unlock Luxe',
      icon: Crown,
      onClick: () => setIsClubModalOpen(true),
    },
    {
      id: 'orders',
      title: 'Orders',
      subtitle: 'View your orders & track by Order ID',
      icon: ListChecks,
      href: '/track-order',
    },
    {
      id: 'contact',
      title: 'Contact Us',
      subtitle: 'Get help and support',
      icon: Phone,
      href: '/contact',
    },
    {
      id: 'size-chart',
      title: 'Size Chart',
      subtitle: 'Find your perfect fit',
      icon: Ruler,
      onClick: () => setIsSizeGuideOpen(true),
    },
    {
      id: 'faq',
      title: 'FAQ',
      subtitle: 'Frequently asked questions',
      icon: HelpCircle,
      href: '/policies/faq',
    },
    {
      id: 'terms',
      title: 'Terms & Conditions',
      subtitle: 'Read our terms and conditions',
      icon: FileText,
      href: '/policies/terms',
    },
    {
      id: 'privacy',
      title: 'Privacy Policy',
      subtitle: 'Our privacy and data policy',
      icon: ShieldCheck,
      href: '/policies/privacy',
    },
    {
      id: 'returns',
      title: 'Return Policy',
      subtitle: 'Our return policy',
      icon: RotateCcw,
      href: '/policies/returns',
    },
  ];

  return (
    <div className="min-h-screen bg-white pb-20 lg:pb-12">
      <div className="max-w-lg mx-auto bg-white">
        {/* TOP WELCOME / LOGIN BLOCK */}
        <div className="text-center px-4 pt-6 pb-6 border-b border-gray-100">
          {user ? (
            <>
              <div className="w-12 h-12 mx-auto mb-2.5 rounded-full bg-[#FFF0F5] text-[#FC6295] flex items-center justify-center font-bold text-lg">
                {(user.name || 'M')[0].toUpperCase()}
              </div>
              <h1 className="text-xl font-bold text-[#786762]">
                Welcome, {user.name || `+91 ${user.phone}`}!
              </h1>
              <p className="text-xs text-[#8B7B75] mt-1">
                Verified Member • +91 {user.phone}
                {clubStats.isClubMember ? ` • ${clubStats.balance} Club Pts` : ''}
              </p>
              <button
                onClick={handleLogout}
                className="mt-4 w-full py-3 border border-[#FC6295] text-[#FC6295] hover:bg-[#FC6295] hover:text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <h1 className="text-xl font-bold text-[#786762]">Welcome, Guest!</h1>
              <p className="text-xs text-[#8B7B75] mt-1.5">
                Login to access all features and track your orders
              </p>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="mt-4 w-full py-3.5 bg-[#FC6295] hover:bg-[#e14b7d] text-white text-sm font-semibold rounded-none transition shadow-sm"
              >
                Login Now
              </button>
            </>
          )}
        </div>

        {/* EXACT KOSKII ACCOUNT MENU LIST */}
        <div className="divide-y divide-gray-100 px-3">
          {menuRows.map((item) => {
            const Icon = item.icon;
            const inner = (
              <div className="flex items-center justify-between py-4 px-1 hover:bg-[#FFF5F8]/60 transition">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#FFF0F5] text-[#FC6295] flex items-center justify-center flex-shrink-0">
                    <Icon className="w-[18px] h-[18px] stroke-[1.75]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#786762] leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[11.5px] text-[#8B7B75] mt-0.5 truncate">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8B7B75] flex-shrink-0" />
              </div>
            );

            if (item.href) {
              return (
                <Link key={item.id} href={item.href} className="block">
                  {inner}
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="w-full text-left block"
              >
                {inner}
              </button>
            );
          })}
        </div>

        {/* BOTTOM BLUSH PROMO BANNER */}
        <div className="mt-6 bg-[#FCE7EE] px-6 py-8 text-center">
          <p className="text-xs sm:text-sm text-[#786762] leading-relaxed max-w-xs mx-auto font-medium">
            Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
          </p>

          <div className="flex items-center justify-center gap-3.5 my-5">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-10 h-10 rounded-full border border-[#786762]/40 flex items-center justify-center text-[#786762] hover:border-[#FC6295] hover:text-[#FC6295] transition"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-10 h-10 rounded-full border border-[#786762]/40 flex items-center justify-center text-[#786762] hover:border-[#FC6295] hover:text-[#FC6295] transition"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-10 h-10 rounded-full border border-[#786762]/40 flex items-center justify-center text-[#786762] hover:border-[#FC6295] hover:text-[#FC6295] transition"
            >
              <Youtube className="w-4 h-4" />
            </a>
          </div>

          <p className="text-xs font-semibold text-[#786762]">
            Mini&apos;s Find is now at your fingertips. Explore timeless festive styles anytime.
          </p>
        </div>
      </div>

      {/* MinisFind Club Wallet & Rewards Modal */}
      {isClubModalOpen && (
        <div
          onClick={() => setIsClubModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md p-5 shadow-2xl border border-[#FC6295]/40 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#FC6295]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#786762]">
                  MinisFind Club Wallet
                </h3>
              </div>
              <button
                onClick={() => setIsClubModalOpen(false)}
                className="text-gray-400 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {clubStats.isClubMember ? (
              <div className="bg-[#FFF5F8] border border-[#FC6295]/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#FC6295] flex items-center gap-1 uppercase">
                    <CheckCircle2 className="w-4 h-4" /> Club Member Active
                  </span>
                  <span className="text-xl font-bold text-[#786762] font-mono">
                    {clubStats.balance} PTS
                  </span>
                </div>
                <p className="text-[11px] text-[#8B7B75]">
                  1 Club Point = ₹1 instant discount at checkout • Valid for <strong>45 days</strong> from purchase.
                  {clubStats.nearestExpiryDate ? ` Next expiry: ${clubStats.nearestExpiryDate}.` : ''}
                </p>
              </div>
            ) : (
              <div className="bg-[#FFF5F8] border border-[#FC6295]/40 p-4 space-y-2">
                <p className="text-xs font-semibold text-[#786762] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FC6295]" />
                  Join MinisFind Club &amp; Earn Rewards
                </p>
                <ul className="text-xs text-[#8B7B75] space-y-1.5 leading-relaxed">
                  <li>• Earn <strong className="text-[#FC6295]">+20 Club Points</strong> on every purchase (45-day validity)</li>
                  <li>• Redeem Club Points directly at checkout (1 Pt = ₹1 off)</li>
                  <li>• Unlock exclusive access to <strong className="text-[#786762]">Mini&apos;s Find Luxe</strong> couture drops</li>
                </ul>
              </div>
            )}

            {clubStats.ledger && clubStats.ledger.length > 0 && (
              <div className="max-h-36 overflow-y-auto divide-y divide-gray-100 border border-gray-100 px-3">
                {clubStats.ledger.slice(0, 6).map((entry) => (
                  <div key={entry.id} className="py-2 flex items-center justify-between text-[11px]">
                    <span className="text-[#786762] truncate pr-2">{entry.note || entry.orderId}</span>
                    <span
                      className={`font-bold font-mono flex-shrink-0 ${
                        entry.type === 'earned' ? 'text-emerald-600' : 'text-[#FC6295]'
                      }`}
                    >
                      {entry.type === 'earned' ? `+${entry.points}` : `-${entry.points}`} pts
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {!clubStats.isClubMember ? (
                <button
                  onClick={handleJoinClub}
                  disabled={joiningClub}
                  className="sm:col-span-2 w-full py-3 bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
                >
                  {joiningClub ? 'Joining...' : user ? 'Join Club Free Now' : 'Login & Join Club'}
                </button>
              ) : (
                <Link
                  href="/luxe"
                  onClick={() => setIsClubModalOpen(false)}
                  className="sm:col-span-2 w-full py-3 bg-[#141414] hover:bg-[#FC6295] text-white text-center text-xs font-bold uppercase tracking-wider transition"
                >
                  Shop Exclusive Luxe Collection →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <AccountAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthChanged={() => syncUserAndClub()}
      />
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
    </div>
  );
}

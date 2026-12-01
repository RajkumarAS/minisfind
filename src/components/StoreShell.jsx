'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import AnnouncementBar from '@/components/AnnouncementBar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import Toast from '@/components/Toast';

export default function StoreShell({ children }) {
  const pathname = usePathname();

  // On home page ('/') and reels ('/reels'), show pure full-screen reels experience without outer announcement bar, header or footer
  const isReelsMode = pathname === '/' || pathname.startsWith('/reels');
  const isCheckoutMode = pathname.startsWith('/checkout');

  if (isReelsMode) {
    return (
      <div className="w-full h-full min-h-screen bg-black text-white relative">
        <main className="w-full h-full min-h-screen">{children}</main>
        <CartDrawer />
        <Toast />
      </div>
    );
  }

  if (isCheckoutMode) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] text-gray-900">
        <main className="min-h-screen">{children}</main>
        <Toast />
      </div>
    );
  }

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <CartDrawer />
      <Toast />
      <Footer />
    </>
  );
}

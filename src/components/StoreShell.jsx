'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

export default function StoreShell({ children }) {
  const pathname = usePathname() || '';
  const isReelsMode = pathname.startsWith('/reels');
  const isAdminMode = pathname.startsWith('/admin');
  const isProductPage = pathname.startsWith('/products/');

  return (
    <>
      {!isReelsMode && !isAdminMode && !isProductPage && <Header />}
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">{children}</div>
        {!isReelsMode && !isAdminMode && <Footer />}
      </div>
      {!isAdminMode && <CartDrawer />}
    </>
  );
}

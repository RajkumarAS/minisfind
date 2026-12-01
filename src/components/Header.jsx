'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  LayoutDashboard,
  MapPin,
  ChevronDown,
  Home,
  Tag,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import siteConfig from '@/data/site-config.json';
import MegaMenu from './MegaMenu';
import MobileDrawer from './MobileDrawer';
import SearchModal from './SearchModal';
import LocationPickerModal from './LocationPickerModal';

export default function Header() {
  const { totalItems, openCart } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [deliveryPincode, setDeliveryPincode] = useState('560038');
  const [deliveryCity, setDeliveryCity] = useState('Bengaluru');
  const hoverTimeoutRef = useRef(null);

  const navigation = siteConfig.navigation || [];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedPin = localStorage.getItem('minisfind_pincode');
      const savedCity = localStorage.getItem('minisfind_city');
      if (savedPin) setDeliveryPincode(savedPin);
      if (savedCity) setDeliveryCity(savedCity);
    }
  }, []);

  const handleSelectLocation = (pincode, city) => {
    setDeliveryPincode(pincode);
    setDeliveryCity(city);
    if (typeof window !== 'undefined') {
      localStorage.setItem('minisfind_pincode', pincode);
      localStorage.setItem('minisfind_city', city);
      // Dispatch custom storage event so other components (e.g. PDP) can update in real-time
      window.dispatchEvent(new Event('minisfind_location_changed'));
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMouseEnter = (item) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    if (item.mega && item.columns) {
      setActiveMegaMenu(item);
    } else {
      setActiveMegaMenu(null);
    }
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveMegaMenu(null);
    }, 140);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-white transition-shadow duration-300 ${
          isScrolled ? 'shadow-md border-b border-gray-200' : 'border-b border-gray-200'
        }`}
        onMouseLeave={handleMouseLeave}
      >
        {/* ========================================================= */}
        {/* DESKTOP HEADER (lg and up) */}
        {/* ========================================================= */}
        <div className="hidden lg:block max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4 xl:gap-6">
            
            {/* Left: Mini's Find Brand Logo */}
            <div className="flex items-center flex-shrink-0">
              <Link href="/" className="inline-flex items-center py-2 group" aria-label="Mini's Find Home">
                <img
                  src="/images/logo.png"
                  alt="Mini's Find"
                  className="h-9 xl:h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
                  width={180}
                  height={40}
                />
              </Link>
            </div>

            {/* Center-Left: Exactly 6 Navigation Categories with Myntra Active Line */}
            <nav className="flex items-center h-full space-x-1 xl:space-x-2 flex-shrink-0">
              {navigation.map((item, idx) => {
                const isActive = activeMegaMenu?.name === item.name;
                return (
                  <div
                    key={idx}
                    className="h-full flex items-center"
                    onMouseEnter={() => handleMouseEnter(item)}
                  >
                    <Link
                      href={item.href}
                      className={`h-full flex items-center px-2.5 xl:px-3 text-xs xl:text-[13px] font-bold tracking-wider uppercase transition-colors duration-150 border-b-[3px] ${
                        isActive
                          ? 'border-brand-accent text-brand-accent'
                          : 'border-transparent text-gray-800 hover:text-brand-accent'
                      }`}
                    >
                      <span>{item.name}</span>
                      {item.badge && (
                        <span className="ml-1.5 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-brand-accent text-white uppercase tracking-wider">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </div>
                );
              })}
            </nav>

            {/* Center-Right: Inline Search Bar */}
            <div className="flex items-center flex-1 justify-end max-w-xs xl:max-w-sm">
              <div
                onClick={() => setIsSearchOpen(true)}
                className="relative w-full flex items-center h-10 bg-gray-100 hover:bg-gray-200/80 transition-colors rounded-full px-4 cursor-pointer group border border-transparent hover:border-gray-300"
              >
                <Search className="w-4 h-4 text-gray-400 group-hover:text-brand-accent transition-colors flex-shrink-0 mr-2.5" />
                <span className="text-xs text-gray-500 font-normal truncate">
                  Search for kurtis, sarees, sets...
                </span>
              </div>
            </div>

            {/* Far Right: Actions (Profile, Wishlist, Bag, Admin) - Identical Heights & Alignment */}
            <div className="flex items-center space-x-4 xl:space-x-5 flex-shrink-0">
              {/* Profile */}
              <button
                onClick={() => {
                  alert(
                    'Customer Account Portal:\nLog in with Mobile OTP or Email to track current and past orders, save delivery addresses, and access member benefits.'
                  );
                }}
                className="flex flex-col items-center justify-center p-1 text-gray-700 hover:text-brand-accent transition group cursor-pointer min-w-[44px]"
                title="Your Profile & Orders"
              >
                <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold uppercase tracking-wider mt-1 text-gray-700 group-hover:text-brand-accent">
                  Profile
                </span>
              </button>

              {/* Wishlist */}
              <Link
                href="/collections/all"
                className="flex flex-col items-center justify-center p-1 text-gray-700 hover:text-brand-accent transition group cursor-pointer min-w-[44px]"
                title="Your Wishlist"
              >
                <Heart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold uppercase tracking-wider mt-1 text-gray-700 group-hover:text-brand-accent">
                  Wishlist
                </span>
              </Link>

              {/* Bag / Cart */}
              <button
                onClick={openCart}
                className="relative flex flex-col items-center justify-center p-1 text-gray-900 hover:text-brand-accent transition group cursor-pointer min-w-[44px]"
                aria-label="Open shopping bag"
              >
                <div className="relative">
                  <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  {totalItems > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 bg-brand-accent text-white text-[10px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center shadow-md font-mono">
                      {totalItems}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider mt-1 text-gray-900 group-hover:text-brand-accent">
                  Bag
                </span>
              </button>

              {/* Admin Hub */}
              <Link
                href="/admin"
                className="flex flex-col items-center justify-center p-1 text-gray-700 hover:text-brand-dark transition group cursor-pointer min-w-[44px]"
                title="Admin Dashboard & Inventory"
              >
                <LayoutDashboard className="w-5 h-5 text-gray-700 group-hover:scale-110 group-hover:text-brand-dark transition-transform" />
                <span className="text-[10px] font-bold uppercase tracking-wider mt-1 text-gray-700 group-hover:text-brand-dark">
                  Admin
                </span>
              </Link>
            </div>

          </div>
        </div>

        {/* ========================================================= */}
        {/* MOBILE HEADER (lg:hidden) — Compact Myntra-Style */}
        {/* ========================================================= */}
        <div className="block lg:hidden">
          {/* Top Row: Hamburger + Logo on Left, Wishlist + Bag on Right */}
          <div className="px-3 sm:px-4 h-14 flex items-center justify-between">
            {/* Left: Hamburger & Logo */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-1.5 -ml-1 text-gray-800 hover:text-black focus:outline-none"
                aria-label="Open mobile menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link href="/" className="inline-flex items-center py-1">
                <img
                  src="/images/logo.png"
                  alt="Mini's Find"
                  className="h-7 w-auto object-contain"
                  width={120}
                  height={28}
                />
              </Link>
            </div>

            {/* Right: ONLY Wishlist & Bag (Sleek, No Text, Exactly Like Myntra) */}
            <div className="flex items-center gap-1.5">
              <Link
                href="/collections/all"
                className="p-2 text-gray-800 hover:text-brand-accent transition"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>

              <button
                onClick={openCart}
                className="relative p-2 text-gray-800 hover:text-brand-accent transition"
                aria-label="Shopping bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-1 bg-brand-accent text-white text-[9px] font-bold h-3.5 min-w-[14px] px-1 rounded-full flex items-center justify-center font-mono">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Sub-Row 1: Delivery Location Line (Myntra-Style) */}
          <button
            type="button"
            onClick={() => setIsLocationModalOpen(true)}
            className="w-full px-3.5 py-1.5 bg-gray-50 border-t border-b border-gray-100 flex items-center justify-between text-[11px] text-gray-600 hover:bg-gray-100/80 active:bg-gray-100 transition text-left cursor-pointer group"
            aria-label="Change delivery location"
          >
            <span className="flex items-center gap-1 font-medium truncate">
              <MapPin className="w-3.5 h-3.5 text-brand-accent flex-shrink-0 group-hover:scale-110 transition-transform" />
              <span>Deliver to</span>
              <strong className="text-gray-900 font-bold font-mono">{deliveryPincode}</strong>
              {deliveryCity && (
                <span className="text-gray-500 font-normal truncate max-w-[130px]">
                  ({deliveryCity})
                </span>
              )}
              <ChevronDown className="w-3 h-3 text-gray-400 flex-shrink-0 group-hover:text-gray-700" />
            </span>
            <span className="text-[10px] font-bold text-emerald-600 flex-shrink-0 pl-1">
              Free Delivery
            </span>
          </button>

          {/* Sub-Row 2: Dedicated Full-Width Pill Search Bar */}
          <div className="px-3.5 py-2 bg-white">
            <div
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center w-full h-10 px-3.5 bg-white border border-gray-200 rounded-full shadow-xs cursor-pointer hover:border-gray-400 transition-colors"
            >
              <Search className="w-4 h-4 text-gray-400 mr-2.5 flex-shrink-0" />
              <span className="text-xs text-gray-400 truncate">
                Search for kurtis, sarees, suit sets...
              </span>
            </div>
          </div>
        </div>

        {/* MegaMenu Dropdown (Anchored to Header) */}
        {activeMegaMenu && (
          <MegaMenu
            item={activeMegaMenu}
            onClose={() => setActiveMegaMenu(null)}
            onMouseEnter={() => {
              if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
            }}
            onMouseLeave={handleMouseLeave}
          />
        )}
      </header>

      {/* Mobile Drawer */}
      <MobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Location Picker Modal (Device GPS Detection) */}
      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentPincode={deliveryPincode}
        currentCity={deliveryCity}
        onSelectLocation={handleSelectLocation}
      />
    </>
  );
}

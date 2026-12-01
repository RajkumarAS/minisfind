'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Instagram,
  Youtube,
  Send,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
} from 'lucide-react';
import siteConfig from '@/data/site-config.json';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
    }, 4000);
  };

  return (
    <footer className="bg-[#0f0f11] text-gray-300 pt-16 pb-12 border-t border-white/10 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Signup Row */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-10 mb-14 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-accent">
                JOIN THE MINI'S FIND CLUB
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Unlock 10% Off Your First Prepaid Order
              </h3>
              <p className="text-xs sm:text-sm text-gray-400 max-w-lg">
                Get early drop access, secret VIP bundle sales, and fabric care guides. No spam ever.
              </p>
            </div>

            <div className="lg:col-span-5">
              {subscribed ? (
                <div className="flex items-center gap-2.5 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 text-xs sm:text-sm font-semibold animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                  <span>Welcome to Minisfind! Use coupon code <strong>MINIS10</strong> at checkout.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 px-4 py-3 rounded-full bg-white/10 border border-white/15 text-white placeholder-gray-400 text-xs sm:text-sm outline-none focus:border-brand-accent transition"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-full bg-brand-accent text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-accent-hover transition flex items-center gap-1.5 shadow-lg flex-shrink-0"
                  >
                    <span>Subscribe</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* 4 Footer Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-white/10">
          {/* Brand info */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center py-1" aria-label="Mini's Find Home">
              <img
                src="/images/logo-white.png"
                alt="Mini's Find"
                className="h-9 sm:h-10 w-auto object-contain brightness-105"
                width={180}
                height={40}
              />
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed">
              Contemporary Indian ethnic wear, handcrafted designer kurtis, 3-piece Chanderi suit sets, and pure mulmul festive collections designed for modern elegance and all-day comfort.
            </p>

            {/* Social Icons */}
            <div className="flex items-center space-x-3 pt-2">
              <a
                href={siteConfig.contact.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-brand-accent hover:border-brand-accent transition"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={siteConfig.contact.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-brand-accent hover:border-brand-accent transition"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href={siteConfig.contact.social.pinterest}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-brand-accent hover:border-brand-accent transition"
                aria-label="Pinterest"
              >
                <span className="text-sm font-bold">P</span>
              </a>
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Explore
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/collections/new-arrivals" className="text-gray-400 hover:text-white transition">
                  New In Drops
                </Link>
              </li>
              <li>
                <Link href="/collections/best-sellers" className="text-gray-400 hover:text-white transition">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/collections/kurtis" className="text-gray-400 hover:text-white transition">
                  Kurtis & Anarkalis
                </Link>
              </li>
              <li>
                <Link href="/collections/churidars" className="text-gray-400 hover:text-white transition">
                  3-Piece Suit Sets
                </Link>
              </li>
              <li>
                <Link href="/collections/sarees" className="text-gray-400 hover:text-white transition">
                  Handcrafted Sarees
                </Link>
              </li>
              <li>
                <Link href="/collections/dresses" className="text-gray-400 hover:text-white transition">
                  Ethnic Maxi Dresses
                </Link>
              </li>
              <li>
                <Link href="/collections/leggings" className="text-gray-400 hover:text-white transition">
                  Churidars & Leggings
                </Link>
              </li>
              <li>
                <Link href="/collections/combos" className="text-gray-400 hover:text-white transition">
                  Kurti Combos
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/track-order" className="text-gray-400 hover:text-white transition">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/policies/returns" className="text-gray-400 hover:text-white transition">
                  Returns & Exchanges (7-Day Doorstep)
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping" className="text-gray-400 hover:text-white transition">
                  Shipping & Delivery Info
                </Link>
              </li>
              <li>
                <Link href="/policies/refund" className="text-gray-400 hover:text-white transition">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="text-gray-400 hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="text-gray-400 hover:text-white transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-brand-accent hover:underline font-bold transition">
                  Admin Dashboard & Inventory
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Block */}
          <div className="lg:col-span-3 space-y-3 text-xs">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Get In Touch
            </h4>
            <div className="space-y-2.5 text-gray-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-accent flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{siteConfig.contact.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-accent flex-shrink-0" />
                <a href={`tel:${siteConfig.contact.phone}`} className="hover:text-white">
                  {siteConfig.contact.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-accent flex-shrink-0" />
                <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-white">
                  {siteConfig.contact.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-brand-accent flex-shrink-0 mt-0.5" />
                <span>{siteConfig.contact.hours}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Payment Badges & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© 2026 Mini's Find. All rights reserved.</p>

          {/* Payment Method Icons Row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mr-1">
              Secure Payments:
            </span>
            {['UPI', 'VISA', 'MASTERCARD', 'RUPAY', 'NETBANKING', 'COD'].map((method) => (
              <span
                key={method}
                className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono font-bold text-gray-300"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

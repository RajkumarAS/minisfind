'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, ChevronDown, ChevronRight, Search, User, Truck, Phone, Mail, Package } from 'lucide-react';
import siteConfig from '@/data/site-config.json';

export default function MobileDrawer({ isOpen, onClose, onOpenSearch }) {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const navigation = siteConfig.navigation || [];

  if (!isOpen) return null;

  const toggleAccordion = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-4/5 max-w-sm bg-white shadow-2xl flex flex-col z-10 animate-fade-in">
        {/* Drawer Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <Link href="/" onClick={onClose} className="inline-flex items-center group py-1" aria-label="Mini's Find Home">
            <img
              src="/images/logo.png"
              alt="Mini's Find"
              className="h-8 w-auto object-contain"
              width={145}
              height={32}
            />
          </Link>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-900 rounded-full hover:bg-gray-100 transition"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Search */}
        <div className="p-4 border-b border-gray-100">
          <button
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full bg-gray-100 text-gray-500 text-sm hover:bg-gray-200 transition"
          >
            <Search className="w-4 h-4 text-gray-400" />
            <span>Search kurtis, suit sets, sarees...</span>
          </button>
        </div>

        {/* Nav list with accordions */}
        <div className="flex-1 overflow-y-auto px-4 py-3 divide-y divide-gray-100">
          <div className="space-y-1 pb-3">
            {navigation.map((item, idx) => {
              const hasSubmenu = item.columns && item.columns.length > 0;
              const isExpanded = expandedIndex === idx;

              return (
                <div key={idx} className="border-b border-gray-50 last:border-none">
                  {hasSubmenu ? (
                    <div>
                      <button
                        onClick={() => toggleAccordion(idx)}
                        className="w-full flex items-center justify-between py-3 text-sm font-semibold text-gray-800 hover:text-brand-accent transition text-left"
                      >
                        <span className="flex items-center gap-2">
                          {item.name}
                          {item.badge && (
                            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-brand-accent text-white">
                              {item.badge}
                            </span>
                          )}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-gray-400 transition-transform ${
                            isExpanded ? 'rotate-180 text-brand-accent' : ''
                          }`}
                        />
                      </button>

                      {/* Accordion Submenu */}
                      {isExpanded && (
                        <div className="pl-3 pr-1 pb-3 space-y-3 bg-gray-50/70 rounded-lg p-2.5 my-1">
                          {item.columns.map((col, cIdx) => (
                            <div key={cIdx} className="space-y-1.5">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
                                {col.title}
                              </span>
                              <ul className="space-y-1 pl-1">
                                {col.links.map((link, lIdx) => (
                                  <li key={lIdx}>
                                    <Link
                                      href={link.href}
                                      onClick={onClose}
                                      className="text-xs font-medium text-gray-700 hover:text-brand-accent py-1 block"
                                    >
                                      {link.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="flex items-center justify-between py-3 text-sm font-semibold text-gray-800 hover:text-brand-accent transition"
                    >
                      <span className="flex items-center gap-2">
                        {item.name}
                        {item.badge && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-brand-accent/10 text-brand-accent">
                            {item.badge}
                          </span>
                        )}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          {/* User Links */}
          <div className="pt-3 space-y-2">
            <Link
              href="/admin"
              onClick={onClose}
              className="flex items-center gap-3 py-2 text-xs font-bold text-brand-accent hover:text-black"
            >
              <Package className="w-4 h-4" />
              <span>Admin Dashboard & Inventory</span>
            </Link>
            <Link
              href="/track-order"
              onClick={onClose}
              className="flex items-center gap-3 py-2 text-xs font-medium text-gray-600 hover:text-gray-900"
            >
              <Truck className="w-4 h-4 text-gray-500" />
              <span>Track Your Order</span>
            </Link>
            <button
              onClick={() => {
                onClose();
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new Event('minisfind-open-auth'));
                }
              }}
              className="flex items-center gap-3 py-2 text-xs font-medium text-gray-600 hover:text-gray-900 w-full text-left"
            >
              <User className="w-4 h-4 text-gray-500" />
              <span>My Account / Login</span>
            </button>
          </div>
        </div>

        {/* Drawer Footer Contact */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 text-xs text-gray-500 space-y-1.5">
          <p className="font-semibold text-gray-800">Support Helpline</p>
          <a
            href={`tel:${siteConfig.contact.phone}`}
            className="flex items-center gap-2 text-gray-600 hover:text-brand-accent"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{siteConfig.contact.phone}</span>
          </a>
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="flex items-center gap-2 text-gray-600 hover:text-brand-accent"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{siteConfig.contact.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

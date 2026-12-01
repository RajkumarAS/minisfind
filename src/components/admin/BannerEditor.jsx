'use client';

import React, { useState, useEffect } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Sliders,
  Eye,
  EyeOff,
  Monitor,
  Smartphone,
} from 'lucide-react';

function FieldVisibilityToggle({ visible, onToggle, label }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition border cursor-pointer ${
        visible
          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
          : 'bg-gray-100 text-gray-500 border-gray-300 hover:bg-gray-200'
      }`}
      title={visible ? `Hide ${label}` : `Show ${label}`}
    >
      {visible ? (
        <>
          <Eye className="w-3 h-3 text-emerald-600" />
          <span>Visible</span>
        </>
      ) : (
        <>
          <EyeOff className="w-3 h-3 text-gray-400" />
          <span>Hidden</span>
        </>
      )}
    </button>
  );
}

const DEFAULT_KOSKII_HOME = {
  promoBanner: 'Save More ! Use: FLASH5 for extra 5% discount on ₹1990+',
  saleTitle: 'Festive Special',
  categories: [
    { title: 'SAREES', image: '/images/cat-sarees.png', href: '/collections/sarees' },
    { title: 'KURTA SETS', image: '/images/cat-kurta-sets.png', href: '/collections/kurtis' },
    { title: 'DRESS MATERIALS', image: '/images/cat-dress-materials.png', href: '/collections/festive' },
    { title: 'LEHENGAS', image: '/images/cat-lehengas.png', href: '/collections/lehengas' },
    { title: 'SHIMMER SHAPERS', image: '/images/cat-shapers.png', href: '/collections/sarees' },
  ],
  weddingCards: [
    { id: 'bride', title: 'The Bride', subtitle: 'Made For Big Day', image: '/images/wedding-bride.jpg', href: '/collections/lehengas' },
    { id: 'bridesmaid', title: 'The Bridesmaid', subtitle: "For The Bride's Crew", image: '/images/wedding-bridesmaid.jpg', href: '/collections/sarees' },
    { id: 'family', title: 'The Family', subtitle: 'For Every Family Celebration', image: '/images/wedding-family.jpg', href: '/collections/festive' },
    { id: 'guest', title: 'Wedding Guest Edit', subtitle: 'Looks For Every Function', image: '/images/wedding-guest.jpg', href: '/collections/kurtis' },
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
};

export default function BannerEditor({ showToast }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [previewMode, setPreviewMode] = useState('desktop'); // 'desktop' | 'mobile'
  const [previewOpen, setPreviewOpen] = useState(false);

  // Fetch site config on load
  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setConfig({
          ...data,
          koskiiHome: {
            ...DEFAULT_KOSKII_HOME,
            ...(data.koskiiHome || {}),
          },
        });
      } else {
        showToast?.('Failed to load site banner configuration', true);
      }
    } catch (err) {
      console.error('Error fetching config:', err);
      showToast?.('Error connecting to config API', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  // Handle Hero Slide Text Field Changes
  const handleHeroSlideChange = (index, field, value) => {
    if (!config) return;
    const updatedSlides = [...config.heroSlides];
    updatedSlides[index] = {
      ...updatedSlides[index],
      [field]: value,
    };
    setConfig({
      ...config,
      heroSlides: updatedSlides,
    });
  };

  // Handle Image Upload for Hero Slide (Desktop or Mobile)
  const handleHeroImageUpload = (index, field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast?.('Image is too large. Please select an image under 5MB.', true);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target?.result;
      if (base64Data) {
        handleHeroSlideChange(index, field, base64Data);
        showToast?.(
          `Slide ${index + 1} ${field === 'mobileImage' ? 'Mobile (Portrait)' : 'Desktop (Wide)'} image uploaded!`
        );
      }
    };
    reader.readAsDataURL(file);
  };

  // Add New Hero Slide
  const handleAddSlide = () => {
    if (!config) return;
    const newSlide = {
      id: Date.now(),
      tag: 'NEW FESTIVE LAUNCH',
      headline: 'Fresh Contemporary Elegance / New Season Essentials',
      subtext: 'Designed for effortless grace with breathable fabrics and deep practical pockets.',
      ctaText: 'Shop New In',
      ctaLink: '/collections/new-arrivals',
      secondaryCtaText: 'View All',
      secondaryCtaLink: '/collections/all',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1600&auto=format&fit=crop',
      mobileImage: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop',
      badgeText: 'Pure Breathable Fabrics',
      showTag: true,
      showHeadline: true,
      showSubtext: true,
      showCta: true,
      showSecondaryCta: true,
      showBadge: true,
    };
    const updatedSlides = [...config.heroSlides, newSlide];
    setConfig({
      ...config,
      heroSlides: updatedSlides,
    });
    setActiveSlideIndex(updatedSlides.length - 1);
    showToast?.('New slide added. Edit details below and click Save.');
  };

  // Remove Hero Slide
  const handleRemoveSlide = (index) => {
    if (!config || config.heroSlides.length <= 1) {
      showToast?.('You must have at least one hero slide banner.', true);
      return;
    }
    if (!window.confirm(`Delete Hero Slide ${index + 1}?`)) return;

    const updatedSlides = config.heroSlides.filter((_, i) => i !== index);
    setConfig({
      ...config,
      heroSlides: updatedSlides,
    });
    setActiveSlideIndex(Math.max(0, index - 1));
    showToast?.('Slide removed.');
  };

  // Handle Shop The Look Lifestyle Image Upload
  const handleShopTheLookImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target?.result;
      if (base64Data) {
        setConfig((prev) => ({
          ...prev,
          shopTheLook: {
            ...prev.shopTheLook,
            image: base64Data,
          },
        }));
        showToast?.('Shop The Look lifestyle banner image uploaded!');
      }
    };
    reader.readAsDataURL(file);
  };

  // Announcement bar change
  const handleAnnouncementChange = (index, value) => {
    if (!config) return;
    const updated = [...config.announcements];
    updated[index] = value;
    setConfig({ ...config, announcements: updated });
  };

  const handleAddAnnouncement = () => {
    if (!config) return;
    setConfig({
      ...config,
      announcements: [...config.announcements, '✨ Special Offer: Free delivery on all orders today!'],
    });
  };

  const handleRemoveAnnouncement = (index) => {
    if (!config || config.announcements.length <= 1) return;
    setConfig({
      ...config,
      announcements: config.announcements.filter((_, i) => i !== index),
    });
  };

  // Save Config to Server
  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        showToast?.('Homepage banners and configuration saved successfully!');
      } else {
        showToast?.('Failed to save configuration changes.', true);
      }
    } catch (err) {
      console.error('Error saving config:', err);
      showToast?.('Network error while saving banner settings.', true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <RefreshCw className="w-8 h-8 mx-auto text-brand-accent animate-spin mb-3" />
        <p className="text-sm font-semibold text-gray-500">Loading banner and hero slider configuration...</p>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-gray-200">
        <p className="text-red-500 font-bold mb-4">Could not load configuration data.</p>
        <button
          onClick={loadConfig}
          className="px-5 py-2.5 rounded-xl bg-brand-dark text-white text-xs font-bold uppercase tracking-wider"
        >
          Retry
        </button>
      </div>
    );
  }

  const currentSlide = config.heroSlides?.[activeSlideIndex] || config.heroSlides?.[0];

  return (
    <div className="space-y-10">
      {/* Top Header & Save Action Bar */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-brand-accent/10 text-brand-accent">
              HOMEPAGE CMS
            </span>
            <span className="text-xs text-gray-400 font-mono">live synced</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight">
            Homepage Banners & Hero Editor
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-2xl">
            Upload custom banner images directly from your device, customize headlines, subtext, CTA buttons, and edit promotional banners across the storefront.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={loadConfig}
            className="p-3 rounded-2xl border border-gray-200 text-gray-600 hover:text-black hover:bg-gray-50 transition"
            title="Reset to saved values"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleSaveConfig}
            disabled={saving}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-brand-accent/25 disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Banner Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* SECTION 1: HERO SLIDER EDITOR */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-gray-50 to-white">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-accent animate-pulse" />
              <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
                1. Hero Slider Carousel (Top of Home Page)
              </h3>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Currently {config.heroSlides.length} slide{config.heroSlides.length > 1 ? 's' : ''} in the rotating banner.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddSlide}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-900 text-white hover:bg-black text-xs font-bold uppercase tracking-wider transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Slide</span>
            </button>
          </div>
        </div>

        {/* Slide Selector Tabs */}
        <div className="px-6 sm:px-8 pt-6 pb-2 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2 overflow-x-auto">
          {config.heroSlides.map((slide, idx) => (
            <button
              key={slide.id || idx}
              type="button"
              onClick={() => setActiveSlideIndex(idx)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition border ${
                activeSlideIndex === idx
                  ? 'bg-white border-brand-accent text-brand-accent shadow-sm'
                  : 'bg-transparent border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <span>Slide {idx + 1}</span>
              {slide.tag && <span className="text-[10px] opacity-70 font-normal">({slide.tag.slice(0, 14)}...)</span>}
            </button>
          ))}
        </div>

        {/* Active Slide Form & Live Preview */}
        {currentSlide && (
          <div className="p-6 sm:p-8 space-y-8">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-gray-900 uppercase">
                  Editing Slide {activeSlideIndex + 1} of {config.heroSlides.length}
                </span>
                <span className="text-xs text-gray-400 font-mono">ID: {currentSlide.id}</span>
              </div>
              {config.heroSlides.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSlide(activeSlideIndex)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-bold uppercase tracking-wider transition border border-red-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Slide</span>
                </button>
              )}
            </div>

            {/* LIVE PREVIEW BANNER WITH DESKTOP / MOBILE TOGGLE */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Live Banner Preview
                </label>
                {/* Device Switcher */}
                <div className="inline-flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('desktop')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                      previewMode === 'desktop'
                        ? 'bg-white text-gray-950 shadow-xs'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5 text-brand-accent" />
                    <span>Desktop (Wide)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('mobile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                      previewMode === 'mobile'
                        ? 'bg-white text-gray-950 shadow-xs'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 text-brand-accent" />
                    <span>Mobile (Portrait)</span>
                  </button>
                </div>
              </div>

              {/* DESKTOP BANNER PREVIEW */}
              {previewMode === 'desktop' && (
                <div className="relative w-full h-[280px] sm:h-[360px] rounded-2xl overflow-hidden bg-gray-950 shadow-md border border-gray-200">
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.headline}
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
                  <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-center max-w-xl text-white space-y-3">
                    {currentSlide.showTag !== false && currentSlide.tag && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold tracking-widest uppercase w-fit">
                        <Sparkles className="w-3 h-3 text-brand-accent" />
                        <span>{currentSlide.tag || 'PROMOTIONAL TAG'}</span>
                      </div>
                    )}
                    {currentSlide.showHeadline !== false && currentSlide.headline && (
                      <h4 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
                        {currentSlide.headline || 'Headline Preview'}
                      </h4>
                    )}
                    {currentSlide.showSubtext !== false && currentSlide.subtext && (
                      <p className="text-xs sm:text-sm text-gray-200 line-clamp-2">
                        {currentSlide.subtext || 'Slide subtext preview description goes here.'}
                      </p>
                    )}
                    {((currentSlide.showCta !== false && currentSlide.ctaText) ||
                      (currentSlide.showSecondaryCta !== false && currentSlide.secondaryCtaText)) && (
                      <div className="flex items-center gap-3 pt-2">
                        {currentSlide.showCta !== false && currentSlide.ctaText && (
                          <span className="px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-bold uppercase tracking-wider shadow">
                            {currentSlide.ctaText}
                          </span>
                        )}
                        {currentSlide.showSecondaryCta !== false && currentSlide.secondaryCtaText && (
                          <span className="px-4 py-2 rounded-full bg-white/20 text-white text-xs font-semibold tracking-wider">
                            {currentSlide.secondaryCtaText}
                          </span>
                        )}
                      </div>
                    )}
                    {currentSlide.showBadge !== false && currentSlide.badgeText && (
                      <div className="text-[11px] text-amber-300 font-semibold pt-1">
                        ✦ {currentSlide.badgeText}
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-3 right-3 text-[10px] text-white/70 bg-black/60 px-2 py-0.5 rounded font-mono">
                    Desktop View (16:9 / 21:9)
                  </div>
                </div>
              )}

              {/* MOBILE BANNER PREVIEW (Phone Mockup Frame) */}
              {previewMode === 'mobile' && (
                <div className="py-4 flex justify-center bg-gray-100 rounded-2xl border border-gray-200">
                  <div className="relative w-[300px] h-[480px] rounded-[36px] overflow-hidden bg-gray-950 shadow-2xl border-[6px] border-gray-900 flex flex-col justify-end p-5 text-white">
                    {/* Screen Speaker notch */}
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-3.5 bg-gray-900 rounded-full z-30" />

                    <img
                      src={currentSlide.mobileImage || currentSlide.image}
                      alt={currentSlide.headline}
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/10 z-10" />

                    <div className="relative z-20 space-y-2.5 pb-2">
                      {currentSlide.showTag !== false && currentSlide.tag && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[9px] font-bold tracking-widest uppercase w-fit">
                          <Sparkles className="w-2.5 h-2.5 text-brand-accent" />
                          <span>{currentSlide.tag || 'PROMOTIONAL TAG'}</span>
                        </div>
                      )}
                      {currentSlide.showHeadline !== false && currentSlide.headline && (
                        <h4 className="text-base font-extrabold tracking-tight leading-snug">
                          {currentSlide.headline || 'Headline Preview'}
                        </h4>
                      )}
                      {currentSlide.showSubtext !== false && currentSlide.subtext && (
                        <p className="text-[11px] text-gray-200 line-clamp-2 leading-relaxed">
                          {currentSlide.subtext || 'Slide subtext preview description.'}
                        </p>
                      )}
                      {((currentSlide.showCta !== false && currentSlide.ctaText) ||
                        (currentSlide.showSecondaryCta !== false && currentSlide.secondaryCtaText)) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {currentSlide.showCta !== false && currentSlide.ctaText && (
                            <span className="px-3 py-1.5 rounded-full bg-brand-accent text-white text-[11px] font-bold uppercase tracking-wider shadow">
                              {currentSlide.ctaText}
                            </span>
                          )}
                          {currentSlide.showSecondaryCta !== false && currentSlide.secondaryCtaText && (
                            <span className="px-3 py-1.5 rounded-full bg-white/20 text-white text-[10px] font-semibold tracking-wider">
                              {currentSlide.secondaryCtaText}
                            </span>
                          )}
                        </div>
                      )}
                      {currentSlide.showBadge !== false && currentSlide.badgeText && (
                        <div className="text-[10px] text-amber-300 font-semibold">
                          ✦ {currentSlide.badgeText}
                        </div>
                      )}
                    </div>

                    <div className="absolute top-4 right-4 z-20 text-[9px] text-white/80 bg-black/60 px-2 py-0.5 rounded font-mono">
                      Mobile (4:5 / 9:16)
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* DUAL IMAGE CONTROLS: 2 SIZES (DESKTOP & MOBILE) */}
            <div className="bg-amber-50/70 p-6 rounded-3xl border border-amber-200/90 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/60 pb-3">
                <div className="flex items-center gap-2 text-amber-950 font-extrabold text-sm uppercase tracking-wide">
                  <Upload className="w-4 h-4 text-brand-accent" />
                  <span>2 Responsive Banner Uploads: Desktop & Mobile</span>
                </div>
                <span className="text-[11px] text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full font-semibold">
                  Independent mobile crop & aspect ratio
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 1. DESKTOP BANNER IMAGE */}
                <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-brand-dark" />
                      <span className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                        1. Desktop Banner (Landscape)
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                      1600 × 700 px
                    </span>
                  </div>

                  {/* Thumbnail preview */}
                  <div className="relative aspect-[16/7] rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                    <img
                      src={currentSlide.image}
                      alt="Desktop preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 rounded text-[10px] text-white font-mono">
                      Current Desktop Image
                    </div>
                  </div>

                  {/* File Upload */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700">
                      Upload from Computer / Drive:
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleHeroImageUpload(activeSlideIndex, 'image', e)}
                      className="block w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:uppercase file:bg-brand-dark file:text-white hover:file:bg-black cursor-pointer"
                    />
                  </div>

                  {/* Direct URL */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Or Paste Desktop Image URL:
                    </label>
                    <input
                      type="url"
                      value={currentSlide.image || ''}
                      onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'image', e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-900 focus:outline-none focus:border-brand-accent font-mono"
                    />
                  </div>
                </div>

                {/* 2. MOBILE BANNER IMAGE */}
                <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-brand-accent" />
                      <span className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                        2. Mobile Banner (Portrait)
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                      800 × 1000 px
                    </span>
                  </div>

                  {/* Thumbnail preview */}
                  <div className="relative aspect-[16/7] sm:aspect-[16/7] rounded-xl overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center">
                    <img
                      src={currentSlide.mobileImage || currentSlide.image}
                      alt="Mobile preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 rounded text-[10px] text-white font-mono">
                      {currentSlide.mobileImage ? 'Custom Mobile Image' : 'Using Desktop Fallback'}
                    </div>
                  </div>

                  {/* File Upload */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700">
                      Upload from Phone / Computer:
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleHeroImageUpload(activeSlideIndex, 'mobileImage', e)}
                      className="block w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:uppercase file:bg-brand-accent file:text-white hover:file:bg-brand-accent-hover cursor-pointer"
                    />
                  </div>

                  {/* Direct URL */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Or Paste Mobile Image URL:
                    </label>
                    <input
                      type="url"
                      value={currentSlide.mobileImage || ''}
                      onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'mobileImage', e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-900 focus:outline-none focus:border-brand-accent font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* TEXT FIELDS WITH VISIBILITY TOGGLES */}
            <div className="bg-gray-50/70 p-6 rounded-3xl border border-gray-200 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
                <div className="flex items-center gap-2 text-gray-900 font-extrabold text-sm uppercase tracking-wide">
                  <Sliders className="w-4 h-4 text-brand-accent" />
                  <span>Text Content & Element Visibility Toggles</span>
                </div>
                <span className="text-[11px] text-gray-500">
                  Switch individual elements ON (Visible) or OFF (Hidden)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Tag / Category Badge */}
                <div className="space-y-2 bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-800">
                      Promotional Tag Pill
                    </label>
                    <FieldVisibilityToggle
                      visible={currentSlide.showTag !== false}
                      onToggle={() =>
                        handleHeroSlideChange(activeSlideIndex, 'showTag', !(currentSlide.showTag !== false))
                      }
                      label="Promotional Tag"
                    />
                  </div>
                  <input
                    type="text"
                    value={currentSlide.tag || ''}
                    disabled={currentSlide.showTag === false}
                    onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'tag', e.target.value)}
                    placeholder="e.g. FESTIVE COLLECTION '26"
                    className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold transition ${
                      currentSlide.showTag === false
                        ? 'opacity-40 bg-gray-100 cursor-not-allowed text-gray-400'
                        : 'text-gray-900 bg-white focus:outline-none focus:border-brand-accent'
                    }`}
                  />
                </div>

                {/* 2. Quality / Promise Badge */}
                <div className="space-y-2 bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-800">
                      Footer Promise Badge
                    </label>
                    <FieldVisibilityToggle
                      visible={currentSlide.showBadge !== false}
                      onToggle={() =>
                        handleHeroSlideChange(activeSlideIndex, 'showBadge', !(currentSlide.showBadge !== false))
                      }
                      label="Footer Badge"
                    />
                  </div>
                  <input
                    type="text"
                    value={currentSlide.badgeText || ''}
                    disabled={currentSlide.showBadge === false}
                    onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'badgeText', e.target.value)}
                    placeholder="e.g. 100% Pure Mulmul Cotton"
                    className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm transition ${
                      currentSlide.showBadge === false
                        ? 'opacity-40 bg-gray-100 cursor-not-allowed text-gray-400'
                        : 'text-gray-900 bg-white focus:outline-none focus:border-brand-accent'
                    }`}
                  />
                </div>

                {/* 3. Headline */}
                <div className="md:col-span-2 space-y-2 bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-800">
                        Headline Text
                      </label>
                      <span className="text-[11px] text-gray-400">Use / to create a line break</span>
                    </div>
                    <FieldVisibilityToggle
                      visible={currentSlide.showHeadline !== false}
                      onToggle={() =>
                        handleHeroSlideChange(activeSlideIndex, 'showHeadline', !(currentSlide.showHeadline !== false))
                      }
                      label="Headline"
                    />
                  </div>
                  <input
                    type="text"
                    value={currentSlide.headline || ''}
                    disabled={currentSlide.showHeadline === false}
                    onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'headline', e.target.value)}
                    placeholder="e.g. Graceful Indian Silhouettes / Crafted For The Modern Woman"
                    className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-bold transition ${
                      currentSlide.showHeadline === false
                        ? 'opacity-40 bg-gray-100 cursor-not-allowed text-gray-400'
                        : 'text-gray-900 bg-white focus:outline-none focus:border-brand-accent'
                    }`}
                  />
                </div>

                {/* 4. Subtext */}
                <div className="md:col-span-2 space-y-2 bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-800">
                      Subtext Description
                    </label>
                    <FieldVisibilityToggle
                      visible={currentSlide.showSubtext !== false}
                      onToggle={() =>
                        handleHeroSlideChange(activeSlideIndex, 'showSubtext', !(currentSlide.showSubtext !== false))
                      }
                      label="Subtext"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={currentSlide.subtext || ''}
                    disabled={currentSlide.showSubtext === false}
                    onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'subtext', e.target.value)}
                    placeholder="e.g. Exquisite Anarkalis, Chanderi suit sets, and breathable mulmul cotton kurtis with deep pockets."
                    className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm leading-relaxed transition ${
                      currentSlide.showSubtext === false
                        ? 'opacity-40 bg-gray-100 cursor-not-allowed text-gray-400'
                        : 'text-gray-900 bg-white focus:outline-none focus:border-brand-accent'
                    }`}
                  />
                </div>

                {/* 5. Primary Button (CTA 1) */}
                <div className="space-y-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-dark">
                      Primary Button (CTA 1)
                    </label>
                    <FieldVisibilityToggle
                      visible={currentSlide.showCta !== false}
                      onToggle={() =>
                        handleHeroSlideChange(activeSlideIndex, 'showCta', !(currentSlide.showCta !== false))
                      }
                      label="Primary Button"
                    />
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-[11px] text-gray-500 block mb-0.5 font-medium">Button Text</span>
                      <input
                        type="text"
                        value={currentSlide.ctaText || ''}
                        disabled={currentSlide.showCta === false}
                        onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'ctaText', e.target.value)}
                        placeholder="e.g. Shop Suit Sets"
                        className={`w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-bold transition ${
                          currentSlide.showCta === false
                            ? 'opacity-40 bg-gray-100 cursor-not-allowed text-gray-400'
                            : 'text-gray-900 bg-white'
                        }`}
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-gray-500 block mb-0.5 font-medium">Target Link</span>
                      <input
                        type="text"
                        value={currentSlide.ctaLink || ''}
                        disabled={currentSlide.showCta === false}
                        onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'ctaLink', e.target.value)}
                        placeholder="e.g. /collections/churidars"
                        className={`w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-mono transition ${
                          currentSlide.showCta === false
                            ? 'opacity-40 bg-gray-100 cursor-not-allowed text-gray-400'
                            : 'text-gray-700 bg-white'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* 6. Secondary Button (CTA 2) */}
                <div className="space-y-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">
                      Secondary Button (CTA 2)
                    </label>
                    <FieldVisibilityToggle
                      visible={currentSlide.showSecondaryCta !== false}
                      onToggle={() =>
                        handleHeroSlideChange(activeSlideIndex, 'showSecondaryCta', !(currentSlide.showSecondaryCta !== false))
                      }
                      label="Secondary Button"
                    />
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-[11px] text-gray-500 block mb-0.5 font-medium">Button Text</span>
                      <input
                        type="text"
                        value={currentSlide.secondaryCtaText || ''}
                        disabled={currentSlide.showSecondaryCta === false}
                        onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'secondaryCtaText', e.target.value)}
                        placeholder="e.g. Explore Kurtis"
                        className={`w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-bold transition ${
                          currentSlide.showSecondaryCta === false
                            ? 'opacity-40 bg-gray-100 cursor-not-allowed text-gray-400'
                            : 'text-gray-900 bg-white'
                        }`}
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-gray-500 block mb-0.5 font-medium">Target Link</span>
                      <input
                        type="text"
                        value={currentSlide.secondaryCtaLink || ''}
                        disabled={currentSlide.showSecondaryCta === false}
                        onChange={(e) => handleHeroSlideChange(activeSlideIndex, 'secondaryCtaLink', e.target.value)}
                        placeholder="e.g. /collections/kurtis"
                        className={`w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-mono transition ${
                          currentSlide.showSecondaryCta === false
                            ? 'opacity-40 bg-gray-100 cursor-not-allowed text-gray-400'
                            : 'text-gray-700 bg-white'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: SHOP THE LOOK BANNER */}
      {config.shopTheLook && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-gray-100 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
                2. "Shop The Look" Lifestyle Banner
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                The interactive lookbook banner featuring clickable hotspot pins.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Section Headline
                </label>
                <input
                  type="text"
                  value={config.shopTheLook.title || ''}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      shopTheLook: { ...config.shopTheLook, title: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Section Subtitle
                </label>
                <textarea
                  rows={2}
                  value={config.shopTheLook.subtitle || ''}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      shopTheLook: { ...config.shopTheLook, subtitle: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-900"
                />
              </div>

              {/* Upload image */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-900">
                  Lifestyle Banner Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleShopTheLookImageUpload}
                  className="block w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:uppercase file:bg-brand-dark file:text-white hover:file:bg-black cursor-pointer"
                />
                <input
                  type="url"
                  value={config.shopTheLook.image || ''}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      shopTheLook: { ...config.shopTheLook, image: e.target.value },
                    })
                  }
                  placeholder="Or paste image URL"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-700 font-mono bg-white"
                />
              </div>
            </div>

            {/* Preview */}
            <div className="space-y-1.5">
              <span className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                Banner Thumbnail
              </span>
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-gray-900 border border-gray-200">
                <img
                  src={config.shopTheLook.image}
                  alt="Shop the look banner"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                  <span className="text-white text-xs font-bold px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm">
                    Interactive Hotspots Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: ROTATING ANNOUNCEMENT BAR */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
              3. Top Announcement Bar Messages
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Rotating banner ticker shown at the very top of the website.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddAnnouncement}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800 uppercase tracking-wider transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Announcement</span>
          </button>
        </div>

        <div className="space-y-3">
          {config.announcements?.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-6 text-center text-xs font-bold text-gray-400">{idx + 1}.</span>
              <input
                type="text"
                value={item}
                onChange={(e) => handleAnnouncementChange(idx, e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-brand-accent"
              />
              {config.announcements.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveAnnouncement(idx)}
                  className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition"
                  title="Remove message"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: HOMEPAGE SCALLOPED CATEGORY CUTOUTS */}
      {config.koskiiHome && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
                4. Homepage Category Cutouts
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Edit category labels, collection links, or upload new scalloped images.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setConfig((prev) => ({
                  ...prev,
                  koskiiHome: {
                    ...prev.koskiiHome,
                    categories: [
                      ...(prev.koskiiHome?.categories || []),
                      { title: 'NEW CATEGORY', image: '/images/cat-sarees.png', href: '/collections/all' },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800 uppercase tracking-wider transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {config.koskiiHome.categories?.map((cat, idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="w-14 h-16 object-contain bg-white border border-gray-200 p-0.5 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <input
                      type="text"
                      value={cat.title || ''}
                      onChange={(e) => {
                        const next = [...config.koskiiHome.categories];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setConfig({ ...config, koskiiHome: { ...config.koskiiHome, categories: next } });
                      }}
                      placeholder="Category Name"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold uppercase text-gray-900"
                    />
                    <input
                      type="text"
                      value={cat.href || ''}
                      onChange={(e) => {
                        const next = [...config.koskiiHome.categories];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setConfig({ ...config, koskiiHome: { ...config.koskiiHome, categories: next } });
                      }}
                      placeholder="/collections/sarees"
                      className="w-full px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-[11px] font-mono text-gray-700"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const next = [...config.koskiiHome.categories];
                        next[idx] = { ...next[idx], image: ev.target?.result };
                        setConfig({ ...config, koskiiHome: { ...config.koskiiHome, categories: next } });
                        showToast?.(`Category ${cat.title} image updated!`);
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="flex-1 text-[11px] text-gray-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-brand-dark file:text-white cursor-pointer"
                  />
                  {config.koskiiHome.categories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = config.koskiiHome.categories.filter((_, i) => i !== idx);
                        setConfig({ ...config, koskiiHome: { ...config.koskiiHome, categories: next } });
                      }}
                      className="p-1.5 text-gray-400 hover:text-red-500"
                      title="Remove category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 5: WEDDING & FESTIVE COLLECTION (4 CARDS) */}
      {config.koskiiHome && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="border-b border-gray-100 pb-4">
            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
              5. Wedding &amp; Festive Collection Cards (4 Tiles)
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Edit title, subtitle, link, or portrait photo for each Wedding &amp; Festive card.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.koskiiHome.weddingCards?.map((card, idx) => (
              <div key={card.id || idx} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 flex gap-3.5">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-20 h-28 object-cover border border-gray-200 flex-shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    type="text"
                    value={card.title || ''}
                    onChange={(e) => {
                      const next = [...config.koskiiHome.weddingCards];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setConfig({ ...config, koskiiHome: { ...config.koskiiHome, weddingCards: next } });
                    }}
                    placeholder="Card Title"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold text-gray-900"
                  />
                  <input
                    type="text"
                    value={card.subtitle || ''}
                    onChange={(e) => {
                      const next = [...config.koskiiHome.weddingCards];
                      next[idx] = { ...next[idx], subtitle: e.target.value };
                      setConfig({ ...config, koskiiHome: { ...config.koskiiHome, weddingCards: next } });
                    }}
                    placeholder="Subtitle"
                    className="w-full px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-xs text-gray-700"
                  />
                  <input
                    type="text"
                    value={card.href || ''}
                    onChange={(e) => {
                      const next = [...config.koskiiHome.weddingCards];
                      next[idx] = { ...next[idx], href: e.target.value };
                      setConfig({ ...config, koskiiHome: { ...config.koskiiHome, weddingCards: next } });
                    }}
                    placeholder="/collections/lehengas"
                    className="w-full px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-[11px] font-mono text-gray-600"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const next = [...config.koskiiHome.weddingCards];
                        next[idx] = { ...next[idx], image: ev.target?.result };
                        setConfig({ ...config, koskiiHome: { ...config.koskiiHome, weddingCards: next } });
                        showToast?.(`Wedding card "${card.title}" photo updated!`);
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="w-full text-[11px] text-gray-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-brand-dark file:text-white cursor-pointer"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6: PROMO BANNER STRIP & SHOP BY SIZES */}
      {config.koskiiHome && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
              6. Promo Strip &amp; Sale Countdown Text
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Promo Strip Copy (Under Hero)
              </label>
              <input
                type="text"
                value={config.koskiiHome.promoBanner || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    koskiiHome: { ...config.koskiiHome, promoBanner: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-gray-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Countdown Strip Script Title
              </label>
              <input
                type="text"
                value={config.koskiiHome.saleTitle || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    koskiiHome: { ...config.koskiiHome, saleTitle: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-gray-900"
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Sticky Save Bar */}
      <div className="sticky bottom-6 z-20 bg-gray-950 text-white p-4 sm:p-5 rounded-2xl shadow-2xl flex items-center justify-between gap-4 border border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>Any image you upload or text you edit here will be saved to your storefront.</span>
        </div>
        <button
          type="button"
          onClick={handleSaveConfig}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-brand-accent/30 cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {saving ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Banner Changes</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

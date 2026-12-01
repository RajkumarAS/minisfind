'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  RefreshCw,
  Monitor,
  Smartphone,
  Clock,
  Sparkles,
} from 'lucide-react';

const DEFAULT_HERO_SLIDES = [
  {
    id: 1,
    ctaLink: '/collections/sarees',
    image: '/images/landing-banner-silk-sarees.jpg',
    mobileImage: '/images/landing-banner-silk-sarees.jpg',
  },
  {
    id: 2,
    ctaLink: '/collections/lehengas',
    image: '/images/hero-scallop-section.jpg',
    mobileImage: '/images/hero-scallop-section.jpg',
  },
];

const DEFAULT_KOSKII_HOME = {
  promoBanner: 'Save More ! Use: FLASH5 for extra 5% discount on ₹1990+',
  saleTitle: 'Festive Special',
  showTimerBanner: true,
  timerHours: 8,
  timerCtaText: 'SHOP NOW',
  timerCtaLink: '/collections/all',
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

async function uploadLosslessMedia(file) {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const data = await res.json();
  if (!res.ok || !data?.url) {
    throw new Error(data?.error || 'Upload failed');
  }
  return data.url;
}

export default function BannerEditor({ showToast }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState('');

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        let slides = Array.isArray(data.heroSlides) && data.heroSlides.length > 0
          ? data.heroSlides.filter((s) => !String(s.image || '').includes('images.unsplash.com'))
          : [];
        if (slides.length === 0) slides = [...DEFAULT_HERO_SLIDES];
        if (slides.length === 1) slides = [...slides, DEFAULT_HERO_SLIDES[1]];

        setConfig({
          ...data,
          heroSlides: slides,
          announcements: Array.isArray(data.announcements) && data.announcements.length > 0
            ? data.announcements
            : ['Save More ! Use: FLASH5 for extra 5% discount on ₹1990+'],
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

  const handleSlideField = (index, field, value) => {
    setConfig((prev) => {
      const next = [...(prev.heroSlides || [])];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, heroSlides: next };
    });
  };

  const handleSlideImageUpload = async (index, field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const slotKey = `slide-${index}-${field}`;
    setUploadingSlot(slotKey);
    try {
      const url = await uploadLosslessMedia(file);
      handleSlideField(index, field, url);
      showToast?.(
        `Banner ${index + 1} ${field === 'mobileImage' ? 'Mobile' : 'Desktop'} image uploaded at full original quality!`
      );
    } catch (err) {
      showToast?.(err.message || 'Image upload failed', true);
    } finally {
      setUploadingSlot('');
      e.target.value = '';
    }
  };

  const handleAddSlide = () => {
    setConfig((prev) => ({
      ...prev,
      heroSlides: [
        ...(prev.heroSlides || []),
        {
          id: Date.now(),
          ctaLink: '/collections/all',
          image: '/images/wedding-bride.jpg',
          mobileImage: '/images/wedding-bride.jpg',
        },
      ],
    }));
    showToast?.('Added new banner slide. Upload your Mobile & Desktop images and Save.');
  };

  const handleRemoveSlide = (index) => {
    if (!config || (config.heroSlides?.length || 0) <= 2) {
      showToast?.('Keep at least 2 banner slides for the hero slider.', true);
      return;
    }
    setConfig((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, i) => i !== index),
    }));
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        showToast?.('All 6 storefront banner & UI sections saved live!');
      } else {
        showToast?.('Failed to save changes.', true);
      }
    } catch {
      showToast?.('Network error while saving settings.', true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <RefreshCw className="w-8 h-8 mx-auto text-brand-accent animate-spin mb-3" />
        <p className="text-sm font-semibold text-gray-500">Loading Banners &amp; Hero Editor...</p>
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

  return (
    <div className="space-y-8">
      {/* Header & Top Save CTA */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-brand-accent/10 text-brand-accent">
            STOREFRONT BANNER CMS
          </span>
          <h2 className="text-2xl font-extrabold text-gray-950 tracking-tight mt-1">
            Banners &amp; Hero Editor
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            All images upload at full original resolution (zero compression up to 25MB).
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={loadConfig}
            className="p-3 rounded-2xl border border-gray-200 text-gray-600 hover:text-black hover:bg-gray-50 transition"
            title="Reload saved settings"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSaveConfig}
            disabled={saving}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase tracking-wider transition shadow-lg disabled:opacity-50 cursor-pointer"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Banner Changes'}</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: HOMEPAGE MOBILE & DESKTOP LANDING BANNERS (2+ SLIDES EACH) */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
              1. Homepage Mobile &amp; Desktop Landing Banners ({config.heroSlides.length} Slides)
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Upload both Mobile &amp; Desktop banners for Slide 1 and Slide 2. Original image quality &amp; colors are preserved cleanly without compression.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddSlide}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-900 text-white hover:bg-black text-xs font-bold uppercase tracking-wider transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="space-y-6">
          {config.heroSlides.map((slide, idx) => (
            <div key={slide.id || idx} className="p-5 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-brand-accent text-white text-xs font-bold uppercase">
                    Banner Slide {idx + 1}
                  </span>
                  <span className="text-xs text-gray-500">Shown in rotating hero carousel</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={slide.ctaLink || ''}
                    onChange={(e) => handleSlideField(idx, 'ctaLink', e.target.value)}
                    placeholder="Click Link e.g. /collections/sarees"
                    className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-mono text-gray-800 w-56"
                  />
                  {config.heroSlides.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlide(idx)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg border border-red-200"
                      title="Delete Slide"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* MOBILE BANNER IMAGE */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-900">
                    <Smartphone className="w-4 h-4 text-brand-accent" />
                    <span>Slide {idx + 1} • Mobile Banner (Portrait)</span>
                  </div>
                  <div className="w-40 mx-auto aspect-[3/4] bg-gray-100 border border-gray-200 overflow-hidden">
                    <img
                      src={slide.mobileImage || slide.image}
                      alt={`Mobile Slide ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleSlideImageUpload(idx, 'mobileImage', e)}
                    className="block w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-brand-dark file:text-white cursor-pointer"
                  />
                  {uploadingSlot === `slide-${idx}-mobileImage` && (
                    <p className="text-[11px] font-semibold text-brand-accent">Uploading full-resolution image...</p>
                  )}
                  <input
                    type="text"
                    value={slide.mobileImage || ''}
                    onChange={(e) => handleSlideField(idx, 'mobileImage', e.target.value)}
                    placeholder="Or paste mobile image URL..."
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-mono text-gray-700"
                  />
                </div>

                {/* DESKTOP BANNER IMAGE */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-900">
                    <Monitor className="w-4 h-4 text-brand-accent" />
                    <span>Slide {idx + 1} • Desktop Banner (Wide)</span>
                  </div>
                  <div className="w-full aspect-[16/7] bg-gray-100 border border-gray-200 overflow-hidden">
                    <img
                      src={slide.image || slide.mobileImage}
                      alt={`Desktop Slide ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleSlideImageUpload(idx, 'image', e)}
                    className="block w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-brand-dark file:text-white cursor-pointer"
                  />
                  {uploadingSlot === `slide-${idx}-image` && (
                    <p className="text-[11px] font-semibold text-brand-accent">Uploading full-resolution image...</p>
                  )}
                  <input
                    type="text"
                    value={slide.image || ''}
                    onChange={(e) => handleSlideField(idx, 'image', e.target.value)}
                    placeholder="Or paste desktop image URL..."
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-mono text-gray-700"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: TIMER BANNER */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="border-b border-gray-100 pb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-accent" />
              <span>2. Timer Banner</span>
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Dark sale countdown bar directly under the landing banner.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold uppercase text-gray-800">
            <input
              type="checkbox"
              checked={config.koskiiHome?.showTimerBanner !== false}
              onChange={(e) =>
                setConfig({
                  ...config,
                  koskiiHome: { ...config.koskiiHome, showTimerBanner: e.target.checked },
                })
              }
              className="w-4 h-4 accent-[#FC6295]"
            />
            <span>Show Timer Banner</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              Countdown Hours
            </label>
            <input
              type="number"
              min={1}
              max={72}
              value={config.koskiiHome?.timerHours ?? 8}
              onChange={(e) =>
                setConfig({
                  ...config,
                  koskiiHome: {
                    ...config.koskiiHome,
                    timerHours: Math.max(1, Number(e.target.value) || 8),
                  },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-mono text-gray-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              Button Text
            </label>
            <input
              type="text"
              value={config.koskiiHome?.timerCtaText || 'SHOP NOW'}
              onChange={(e) =>
                setConfig({
                  ...config,
                  koskiiHome: { ...config.koskiiHome, timerCtaText: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold uppercase text-gray-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              Button Link
            </label>
            <input
              type="text"
              value={config.koskiiHome?.timerCtaLink || '/collections/all'}
              onChange={(e) =>
                setConfig({
                  ...config,
                  koskiiHome: { ...config.koskiiHome, timerCtaLink: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-mono text-gray-700"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: TOP ANNOUNCEMENT BAR MESSAGES */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
              3. Top Announcement Bar Messages
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Message displayed in the top bar of the storefront.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setConfig({
                ...config,
                announcements: [
                  ...(config.announcements || []),
                  '✨ Extra 5% OFF on orders above ₹1990 • Code: FLASH5',
                ],
              })
            }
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
                onChange={(e) => {
                  const next = [...config.announcements];
                  next[idx] = e.target.value;
                  setConfig({ ...config, announcements: next });
                }}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-brand-accent"
              />
              {config.announcements.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      announcements: config.announcements.filter((_, i) => i !== idx),
                    })
                  }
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

      {/* SECTION 4: HOMEPAGE CATEGORY CUTOUTS */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
              4. Homepage Category Cutouts
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Edit category titles, links, and scalloped cutout PNG/JPG images (zero compression).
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
          {config.koskiiHome?.categories?.map((cat, idx) => (
            <div key={idx} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-16 h-20 object-contain bg-white border border-gray-200 p-0.5 flex-shrink-0"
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
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingSlot(`cat-${idx}`);
                    try {
                      const url = await uploadLosslessMedia(file);
                      const next = [...config.koskiiHome.categories];
                      next[idx] = { ...next[idx], image: url };
                      setConfig({ ...config, koskiiHome: { ...config.koskiiHome, categories: next } });
                      showToast?.(`Category ${cat.title} image uploaded at original quality!`);
                    } catch (err) {
                      showToast?.(err.message || 'Upload failed', true);
                    } finally {
                      setUploadingSlot('');
                    }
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
              {uploadingSlot === `cat-${idx}` && (
                <p className="text-[10px] font-semibold text-brand-accent">Uploading...</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 5: WEDDING & FESTIVE COLLECTION CARDS (4 TILES) */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="border-b border-gray-100 pb-4">
          <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
            5. Wedding &amp; Festive Collection Cards (4 Tiles)
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Edit title, subtitle, link, and upload portrait photos without compression.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {config.koskiiHome?.weddingCards?.map((card, idx) => (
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
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingSlot(`wed-${idx}`);
                    try {
                      const url = await uploadLosslessMedia(file);
                      const next = [...config.koskiiHome.weddingCards];
                      next[idx] = { ...next[idx], image: url };
                      setConfig({ ...config, koskiiHome: { ...config.koskiiHome, weddingCards: next } });
                      showToast?.(`Wedding card "${card.title}" photo uploaded at original quality!`);
                    } catch (err) {
                      showToast?.(err.message || 'Upload failed', true);
                    } finally {
                      setUploadingSlot('');
                    }
                  }}
                  className="w-full text-[11px] text-gray-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-brand-dark file:text-white cursor-pointer"
                />
                {uploadingSlot === `wed-${idx}` && (
                  <p className="text-[10px] font-semibold text-brand-accent">Uploading...</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 6: PROMO STRIP & SALE COUNTDOWN TEXT */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight uppercase">
            6. Promo Strip &amp; Sale Countdown Text
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              Promo Strip Copy (Blush Bar Below Hero)
            </label>
            <input
              type="text"
              value={config.koskiiHome?.promoBanner || ''}
              onChange={(e) =>
                setConfig({
                  ...config,
                  koskiiHome: { ...config.koskiiHome, promoBanner: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              Sale Countdown Script Title
            </label>
            <input
              type="text"
              value={config.koskiiHome?.saleTitle || ''}
              onChange={(e) =>
                setConfig({
                  ...config,
                  koskiiHome: { ...config.koskiiHome, saleTitle: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-900"
            />
          </div>
        </div>
      </div>

      {/* Bottom Sticky Save Bar */}
      <div className="sticky bottom-6 z-20 bg-gray-950 text-white p-4 sm:p-5 rounded-2xl shadow-2xl flex items-center justify-between gap-4 border border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>Changes save directly to your storefront at original image quality.</span>
        </div>
        <button
          type="button"
          onClick={handleSaveConfig}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase tracking-wider transition shadow-lg cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Banner Changes'}</span>
        </button>
      </div>
    </div>
  );
}

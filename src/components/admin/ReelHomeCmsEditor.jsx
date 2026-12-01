'use client';

import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  RefreshCw,
  Image as ImageIcon,
  Video,
  Menu,
  Layers,
  Film,
} from 'lucide-react';

const TARGET_MAIN_CATEGORIES = [
  { value: 'kurtis', label: 'Kurtis' },
  { value: 'sarees', label: 'Sarees' },
  { value: 'tops', label: 'Accessories & Tops' },
  { value: 'churidars', label: 'Churidars & Suit Sets' },
  { value: 'dresses', label: 'Ethnic Dresses' },
  { value: 'leggings', label: 'Leggings & Bottoms' },
  { value: 'combos', label: 'Combos' },
  { value: 'plus-size', label: 'Plus Size' },
];

export default function ReelHomeCmsEditor({ showToast, products = [] }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [sectionTab, setSectionTab] = useState('banner-cats'); // 'banner-cats' | 'videos' | 'menus'

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
      } else {
        showToast?.('Failed to load storefront config', true);
      }
    } catch (err) {
      console.error('Error loading config:', err);
      showToast?.('Error loading storefront config', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const reelsHome = config?.reelsHome || {
    landingBannerImage: '/images/landing-banner-silk-sarees.jpg',
    videosEyebrow: 'WATCH & SHOP',
    videosHeading: 'See it. Love it. Own it.',
    homeCategories: [],
    videos: [],
    drawerMenus: [],
    reelSubcategories: { kurtis: [], sareesPage1: [], sareesPage2: [], accessories: [] },
  };

  const updateReelsHome = (updater) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const current = prev.reelsHome || reelsHome;
      const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      return { ...prev, reelsHome: next };
    });
  };

  const uploadMediaFile = async (file, keyLabel, onUrlReady) => {
    if (!file) return;
    setUploadingKey(keyLabel);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        onUrlReady(data.url);
        showToast?.('Media uploaded successfully!');
      } else {
        showToast?.(data.error || 'Upload failed', true);
      }
    } catch (err) {
      console.error('Upload error:', err);
      showToast?.('Upload failed', true);
    } finally {
      setUploadingKey('');
    }
  };

  const handleSave = async () => {
    if (!config) return;
    setSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reelsHome: config.reelsHome }),
      });
      if (res.ok) {
        showToast?.('Reels Home, Categories, Videos & Menus saved! Refresh homepage to preview.');
      } else {
        showToast?.('Failed to save configuration', true);
      }
    } catch (err) {
      console.error('Save error:', err);
      showToast?.('Error saving changes', true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <RefreshCw className="w-7 h-7 mx-auto text-brand-accent animate-spin mb-3" />
        <p className="text-xs font-semibold text-gray-500">Loading Reels Home &amp; Menu CMS...</p>
      </div>
    );
  }

  // Compute live product & category counts
  const categoryCounts = {
    kurtis: products.filter((p) => p.category === 'kurtis').length,
    sarees: products.filter((p) => p.category === 'sarees').length,
    accessories: products.filter((p) => p.category === 'tops').length,
    churidars: products.filter((p) => p.category === 'churidars').length,
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-brand-accent/10 text-brand-accent inline-block mb-1">
            MOBILE REELS CMS
          </span>
          <h2 className="text-2xl font-extrabold text-gray-950 tracking-tight">
            Homepage Banner, Categories, Videos &amp; Menu Editor
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Add or edit homepage landing banner, categories (with images &amp; titles), video reels, and menu drawer items (add, remove, or hide).
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            type="button"
            onClick={loadConfig}
            className="p-3 rounded-2xl border border-gray-200 text-gray-600 hover:text-black hover:bg-gray-50 transition cursor-pointer"
            title="Reload from saved config"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-brand-accent/25 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
          </button>
        </div>
      </div>

      {/* Category & Product Count Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: 'Kurtis',
            productsCount: categoryCounts.kurtis,
            menuCount:
              reelsHome.drawerMenus?.find((m) => m.mainCat === 'kurtis')?.submenus?.length || 0,
          },
          {
            label: 'Sarees',
            productsCount: categoryCounts.sarees,
            menuCount:
              reelsHome.drawerMenus?.find((m) => m.mainCat === 'sarees')?.submenus?.length || 0,
          },
          {
            label: 'Accessories / Tops',
            productsCount: categoryCounts.accessories,
            menuCount:
              reelsHome.drawerMenus?.find((m) => m.mainCat === 'tops')?.submenus?.length || 0,
          },
          {
            label: 'Home Videos & Cats',
            productsCount: reelsHome.videos?.filter((v) => !v.hidden).length || 0,
            menuCount: reelsHome.homeCategories?.filter((c) => !c.hidden).length || 0,
            customSubLabel: 'videos • categories',
          },
        ].map((stat, idx) => (
          <div
            key={idx}
            className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs space-y-1"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
              {stat.label}
            </span>
            <div className="text-lg font-extrabold text-gray-950 font-mono">
              {stat.productsCount}{' '}
              <span className="text-xs font-semibold text-gray-500">
                {stat.customSubLabel ? 'active videos' : 'products'}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-brand-accent">
              {stat.menuCount} {stat.customSubLabel ? 'home categories' : 'sub-categories'}
            </div>
          </div>
        ))}
      </div>

      {/* Sub-Section Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'banner-cats', label: 'Banner & Home Categories', icon: ImageIcon },
          { id: 'videos', label: `Homepage Videos (${reelsHome.videos?.length || 0})`, icon: Film },
          { id: 'menus', label: `Menus & Subcategories (${reelsHome.drawerMenus?.length || 0})`, icon: Menu },
        ].map((t) => {
          const IconComp = t.icon;
          const active = sectionTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSectionTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider border transition cursor-pointer ${
                active
                  ? 'bg-gray-950 text-white border-gray-950 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <IconComp className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ======================================================= */}
      {/* TAB 1: LANDING BANNER & HOME CATEGORIES */}
      {/* ======================================================= */}
      {sectionTab === 'banner-cats' && (
        <div className="space-y-6">
          {/* Landing Banner Editor */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-gray-950 uppercase tracking-tight">
              1. Homepage Mobile Landing Banner
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
              <div className="md:col-span-2 space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">
                  Landing Banner Image URL or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={reelsHome.landingBannerImage || ''}
                    onChange={(e) =>
                      updateReelsHome((curr) => ({ ...curr, landingBannerImage: e.target.value }))
                    }
                    placeholder="/images/landing-banner-silk-sarees.jpg"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-mono outline-none focus:border-gray-900 bg-gray-50"
                  />
                  <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingKey === 'banner' ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        uploadMediaFile(e.target.files?.[0], 'banner', (url) =>
                          updateReelsHome((curr) => ({ ...curr, landingBannerImage: url }))
                        )
                      }
                    />
                  </label>
                </div>
                <p className="text-[11px] text-gray-500">
                  Displayed edge-to-edge on the mobile landing screen right above the category grid.
                </p>
              </div>

              <div className="w-36 h-52 mx-auto rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 shadow-sm">
                <img
                  src={reelsHome.landingBannerImage || '/images/landing-banner-silk-sarees.jpg'}
                  alt="Landing Banner Preview"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          {/* Home Categories Manager */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-gray-950 uppercase tracking-tight">
                  2. Homepage Bottom Categories (3 per grid, Swipe for more)
                </h3>
                <p className="text-xs text-gray-500">
                  Add categories, customize category title &amp; image, map products, or hide/remove.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateReelsHome((curr) => ({
                    ...curr,
                    homeCategories: [
                      ...(curr.homeCategories || []),
                      {
                        id: `cat-${Date.now()}`,
                        name: 'New Category',
                        category: 'kurtis',
                        subKey: 'ALL',
                        image: '/images/model-scallop-yellow-saree.png',
                        hidden: false,
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(reelsHome.homeCategories || []).map((cat, idx) => (
                <div
                  key={cat.id || idx}
                  className={`p-4 rounded-2xl border transition space-y-3 ${
                    cat.hidden
                      ? 'bg-gray-100/70 border-gray-200 opacity-70'
                      : 'bg-gray-50/70 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                      Category #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateReelsHome((curr) => {
                            const updated = [...curr.homeCategories];
                            updated[idx] = { ...updated[idx], hidden: !updated[idx].hidden };
                            return { ...curr, homeCategories: updated };
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border cursor-pointer ${
                          cat.hidden
                            ? 'bg-gray-200 text-gray-600 border-gray-300'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        }`}
                      >
                        {cat.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{cat.hidden ? 'Hidden' : 'Visible'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateReelsHome((curr) => ({
                            ...curr,
                            homeCategories: curr.homeCategories.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Remove Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="w-16 h-16 rounded-xl bg-white border border-gray-200 overflow-hidden flex-shrink-0 flex items-center justify-center p-1">
                      <img
                        src={cat.image || '/images/model-scallop-yellow-saree.png'}
                        alt={cat.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={cat.name}
                        onChange={(e) =>
                          updateReelsHome((curr) => {
                            const updated = [...curr.homeCategories];
                            updated[idx] = { ...updated[idx], name: e.target.value };
                            return { ...curr, homeCategories: updated };
                          })
                        }
                        placeholder="Category Title (e.g. Kurtis)"
                        className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold bg-white outline-none focus:border-gray-900"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={cat.category}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const updated = [...curr.homeCategories];
                              updated[idx] = { ...updated[idx], category: e.target.value };
                              return { ...curr, homeCategories: updated };
                            })
                          }
                          className="px-2.5 py-1.5 rounded-xl border border-gray-200 text-[11px] font-semibold bg-white outline-none"
                        >
                          {TARGET_MAIN_CATEGORIES.map((tc) => (
                            <option key={tc.value} value={tc.value}>
                              {tc.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={cat.subKey || 'ALL'}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const updated = [...curr.homeCategories];
                              updated[idx] = { ...updated[idx], subKey: e.target.value };
                              return { ...curr, homeCategories: updated };
                            })
                          }
                          placeholder="Sub-filter (e.g. ALL, tissue)"
                          className="px-2.5 py-1.5 rounded-xl border border-gray-200 text-[11px] font-mono bg-white outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={cat.image || ''}
                      onChange={(e) =>
                        updateReelsHome((curr) => {
                          const updated = [...curr.homeCategories];
                          updated[idx] = { ...updated[idx], image: e.target.value };
                          return { ...curr, homeCategories: updated };
                        })
                      }
                      placeholder="Image URL or /images/..."
                      className="flex-1 px-2.5 py-1.5 rounded-xl border border-gray-200 text-[11px] font-mono bg-white outline-none"
                    />
                    <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-900 hover:bg-black text-white text-[10px] font-bold cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>{uploadingKey === `cat-${idx}` ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          uploadMediaFile(e.target.files?.[0], `cat-${idx}`, (url) =>
                            updateReelsHome((curr) => {
                              const updated = [...curr.homeCategories];
                              updated[idx] = { ...updated[idx], image: url };
                              return { ...curr, homeCategories: updated };
                            })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* TAB 2: HOMEPAGE VIDEOS EDITOR */}
      {/* ======================================================= */}
      {sectionTab === 'videos' && (
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
            <div>
              <h3 className="text-base font-extrabold text-gray-950 uppercase tracking-tight">
                Homepage Videos Section (&ldquo;{reelsHome.videosHeading}&rdquo;)
              </h3>
              <p className="text-xs text-gray-500">
                Add new videos (MP4 upload/URL + thumbnail), edit prices/views, hide, or remove.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateReelsHome((curr) => ({
                  ...curr,
                  videos: [
                    {
                      id: Date.now(),
                      title: 'New Festive Silk Saree Reel',
                      category: 'SAREES • NEW DROP',
                      price: 1499,
                      originalPrice: 2999,
                      discount: '50% OFF',
                      views: '12K',
                      reelIndex: 1,
                      image:
                        'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop',
                      videoUrl: '',
                      hidden: false,
                    },
                    ...(curr.videos || []),
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Homepage Video</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase text-gray-600 block mb-1">
                Section Eyebrow Text
              </label>
              <input
                type="text"
                value={reelsHome.videosEyebrow || ''}
                onChange={(e) =>
                  updateReelsHome((curr) => ({ ...curr, videosEyebrow: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-gray-50 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-gray-600 block mb-1">
                Section Main Heading
              </label>
              <input
                type="text"
                value={reelsHome.videosHeading || ''}
                onChange={(e) =>
                  updateReelsHome((curr) => ({ ...curr, videosHeading: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-gray-50 outline-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            {(reelsHome.videos || []).map((vid, vIdx) => (
              <div
                key={vid.id || vIdx}
                className={`p-4 rounded-2xl border space-y-3 ${
                  vid.hidden
                    ? 'bg-gray-100/70 border-gray-200 opacity-70'
                    : 'bg-gray-50/70 border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-gray-700">
                    Video Card #{vIdx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateReelsHome((curr) => {
                          const updated = [...curr.videos];
                          updated[vIdx] = { ...updated[vIdx], hidden: !updated[vIdx].hidden };
                          return { ...curr, videos: updated };
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border cursor-pointer ${
                        vid.hidden
                          ? 'bg-gray-200 text-gray-600 border-gray-300'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      }`}
                    >
                      {vid.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{vid.hidden ? 'Hidden' : 'Visible'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateReelsHome((curr) => ({
                          ...curr,
                          videos: curr.videos.filter((_, i) => i !== vIdx),
                        }))
                      }
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
                  <div className="w-24 h-36 rounded-xl overflow-hidden border border-gray-200 bg-black relative mx-auto md:mx-0">
                    <img
                      src={vid.image}
                      alt={vid.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-mono">
                      👁 {vid.views}
                    </span>
                  </div>

                  <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Title</label>
                      <input
                        type="text"
                        value={vid.title}
                        onChange={(e) =>
                          updateReelsHome((curr) => {
                            const updated = [...curr.videos];
                            updated[vIdx] = { ...updated[vIdx], title: e.target.value };
                            return { ...curr, videos: updated };
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase">
                        Category Tag
                      </label>
                      <input
                        type="text"
                        value={vid.category}
                        onChange={(e) =>
                          updateReelsHome((curr) => {
                            const updated = [...curr.videos];
                            updated[vIdx] = { ...updated[vIdx], category: e.target.value };
                            return { ...curr, videos: updated };
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Price ₹</label>
                        <input
                          type="number"
                          value={vid.price}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const updated = [...curr.videos];
                              updated[vIdx] = { ...updated[vIdx], price: Number(e.target.value) };
                              return { ...curr, videos: updated };
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-xl border border-gray-200 text-xs font-mono bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-gray-500 uppercase">MRP ₹</label>
                        <input
                          type="number"
                          value={vid.originalPrice}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const updated = [...curr.videos];
                              updated[vIdx] = {
                                ...updated[vIdx],
                                originalPrice: Number(e.target.value),
                              };
                              return { ...curr, videos: updated };
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-xl border border-gray-200 text-xs font-mono bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Views</label>
                        <input
                          type="text"
                          value={vid.views}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const updated = [...curr.videos];
                              updated[vIdx] = { ...updated[vIdx], views: e.target.value };
                              return { ...curr, videos: updated };
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-xl border border-gray-200 text-xs font-mono bg-white"
                        />
                      </div>
                    </div>

                    {/* Thumbnail Upload/URL */}
                    <div className="flex gap-1.5 items-end">
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase">
                          Poster Thumbnail URL
                        </label>
                        <input
                          type="text"
                          value={vid.image}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const updated = [...curr.videos];
                              updated[vIdx] = { ...updated[vIdx], image: e.target.value };
                              return { ...curr, videos: updated };
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-[11px] font-mono bg-white"
                        />
                      </div>
                      <label className="px-2.5 py-1.5 rounded-xl bg-gray-900 text-white text-[10px] font-bold cursor-pointer">
                        {uploadingKey === `vimg-${vIdx}` ? '...' : 'Img'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            uploadMediaFile(e.target.files?.[0], `vimg-${vIdx}`, (url) =>
                              updateReelsHome((curr) => {
                                const updated = [...curr.videos];
                                updated[vIdx] = { ...updated[vIdx], image: url };
                                return { ...curr, videos: updated };
                              })
                            )
                          }
                        />
                      </label>
                    </div>

                    {/* Optional MP4 Video Upload/URL */}
                    <div className="flex gap-1.5 items-end">
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                          <Video className="w-3 h-3" /> Video MP4 URL (Optional)
                        </label>
                        <input
                          type="text"
                          value={vid.videoUrl || ''}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const updated = [...curr.videos];
                              updated[vIdx] = { ...updated[vIdx], videoUrl: e.target.value };
                              return { ...curr, videos: updated };
                            })
                          }
                          placeholder="Paste .mp4 URL or upload"
                          className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-[11px] font-mono bg-white"
                        />
                      </div>
                      <label className="px-2.5 py-1.5 rounded-xl bg-brand-accent text-white text-[10px] font-bold cursor-pointer">
                        {uploadingKey === `vmp4-${vIdx}` ? '...' : 'MP4'}
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={(e) =>
                            uploadMediaFile(e.target.files?.[0], `vmp4-${vIdx}`, (url) =>
                              updateReelsHome((curr) => {
                                const updated = [...curr.videos];
                                updated[vIdx] = { ...updated[vIdx], videoUrl: url };
                                return { ...curr, videos: updated };
                              })
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* TAB 3: MENUS (ADD / REMOVE / HIDE MENUS & SUBMENUS) */}
      {/* ======================================================= */}
      {sectionTab === 'menus' && (
        <div className="space-y-6">
          {/* Drawer Menu Editor */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base font-extrabold text-gray-950 uppercase tracking-tight">
                  1. Side Menu Drawer (Add, Remove, Hide Menus &amp; Sub-Categories)
                </h3>
                <p className="text-xs text-gray-500">
                  Control every top-level menu (Kurtis, Sarees, Accessories, etc.) and see exact category counts.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateReelsHome((curr) => ({
                    ...curr,
                    drawerMenus: [
                      ...(curr.drawerMenus || []),
                      {
                        id: `menu-${Date.now()}`,
                        name: 'New Collection',
                        mainCat: 'kurtis',
                        hidden: false,
                        submenus: [{ label: 'Featured Arrivals', key: 'ALL', hidden: false }],
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Menu</span>
              </button>
            </div>

            <div className="space-y-4">
              {(reelsHome.drawerMenus || []).map((menu, mIdx) => (
                <div
                  key={menu.id || mIdx}
                  className={`p-4 rounded-2xl border space-y-3 ${
                    menu.hidden
                      ? 'bg-gray-100/80 border-gray-200 opacity-70'
                      : 'bg-gray-50/70 border-gray-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 flex-1">
                      <input
                        type="text"
                        value={menu.name}
                        onChange={(e) =>
                          updateReelsHome((curr) => {
                            const updated = [...curr.drawerMenus];
                            updated[mIdx] = { ...updated[mIdx], name: e.target.value };
                            return { ...curr, drawerMenus: updated };
                          })
                        }
                        className="px-3 py-1.5 rounded-xl border border-gray-200 text-sm font-extrabold bg-white outline-none"
                      />
                      <select
                        value={menu.mainCat}
                        onChange={(e) =>
                          updateReelsHome((curr) => {
                            const updated = [...curr.drawerMenus];
                            updated[mIdx] = { ...updated[mIdx], mainCat: e.target.value };
                            return { ...curr, drawerMenus: updated };
                          })
                        }
                        className="px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold bg-white"
                      >
                        {TARGET_MAIN_CATEGORIES.map((tc) => (
                          <option key={tc.value} value={tc.value}>
                            {tc.label}
                          </option>
                        ))}
                      </select>
                      <span className="px-2.5 py-1 rounded-full bg-gray-900 text-white text-[10px] font-bold">
                        {menu.submenus?.length || 0} categories inside
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateReelsHome((curr) => {
                            const updated = [...curr.drawerMenus];
                            updated[mIdx] = { ...updated[mIdx], hidden: !updated[mIdx].hidden };
                            return { ...curr, drawerMenus: updated };
                          })
                        }
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase border cursor-pointer ${
                          menu.hidden
                            ? 'bg-gray-200 text-gray-600 border-gray-300'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        }`}
                      >
                        {menu.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{menu.hidden ? 'Hidden' : 'Visible'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateReelsHome((curr) => ({
                            ...curr,
                            drawerMenus: curr.drawerMenus.filter((_, i) => i !== mIdx),
                          }))
                        }
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Remove Menu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Submenus inside this Menu */}
                  <div className="pl-2 space-y-2 border-l-2 border-gray-200">
                    {(menu.submenus || []).map((sub, sIdx) => (
                      <div key={sIdx} className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={sub.label}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const menus = [...curr.drawerMenus];
                              const subs = [...(menus[mIdx].submenus || [])];
                              subs[sIdx] = { ...subs[sIdx], label: e.target.value };
                              menus[mIdx] = { ...menus[mIdx], submenus: subs };
                              return { ...curr, drawerMenus: menus };
                            })
                          }
                          placeholder="Submenu Name"
                          className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs bg-white"
                        />
                        <input
                          type="text"
                          value={sub.key}
                          onChange={(e) =>
                            updateReelsHome((curr) => {
                              const menus = [...curr.drawerMenus];
                              const subs = [...(menus[mIdx].submenus || [])];
                              subs[sIdx] = { ...subs[sIdx], key: e.target.value };
                              menus[mIdx] = { ...menus[mIdx], submenus: subs };
                              return { ...curr, drawerMenus: menus };
                            })
                          }
                          placeholder="Filter Keyword"
                          className="w-28 px-2.5 py-1.5 rounded-lg border border-gray-200 text-[11px] font-mono bg-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateReelsHome((curr) => {
                              const menus = [...curr.drawerMenus];
                              const subs = [...(menus[mIdx].submenus || [])];
                              subs[sIdx] = { ...subs[sIdx], hidden: !subs[sIdx].hidden };
                              menus[mIdx] = { ...menus[mIdx], submenus: subs };
                              return { ...curr, drawerMenus: menus };
                            })
                          }
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                            sub.hidden
                              ? 'bg-gray-200 text-gray-500 border-gray-300'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {sub.hidden ? 'Hidden' : 'Show'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateReelsHome((curr) => {
                              const menus = [...curr.drawerMenus];
                              menus[mIdx] = {
                                ...menus[mIdx],
                                submenus: menus[mIdx].submenus.filter((_, i) => i !== sIdx),
                              };
                              return { ...curr, drawerMenus: menus };
                            })
                          }
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        updateReelsHome((curr) => {
                          const menus = [...curr.drawerMenus];
                          menus[mIdx] = {
                            ...menus[mIdx],
                            submenus: [
                              ...(menus[mIdx].submenus || []),
                              { label: 'New Style', key: 'ALL', hidden: false },
                            ],
                          };
                          return { ...curr, drawerMenus: menus };
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-accent hover:underline cursor-pointer pt-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Sub-category to {menu.name}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Reel Bar Sub-categories Editor */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-accent" />
              <h3 className="text-base font-extrabold text-gray-950 uppercase tracking-tight">
                2. Reel Bottom 3-Button Sub-Categories (Kurtis, Sarees Page 1/2, Accessories)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'kurtis', title: 'Kurtis Bottom Buttons' },
                { key: 'sareesPage1', title: 'Sarees Bottom Buttons (Page 1)' },
                { key: 'sareesPage2', title: 'Sarees Bottom Buttons (Page 2)' },
                { key: 'accessories', title: 'Accessories Bottom Buttons' },
              ].map((group) => (
                <div key={group.key} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-gray-900">{group.title}</span>
                    <span className="text-[10px] font-mono text-gray-500">
                      {(reelsHome.reelSubcategories?.[group.key] || []).length} items
                    </span>
                  </div>

                  {(reelsHome.reelSubcategories?.[group.key] || []).map((btn, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={btn.label}
                        onChange={(e) =>
                          updateReelsHome((curr) => {
                            const subs = { ...(curr.reelSubcategories || {}) };
                            const arr = [...(subs[group.key] || [])];
                            arr[bIdx] = { ...arr[bIdx], label: e.target.value };
                            subs[group.key] = arr;
                            return { ...curr, reelSubcategories: subs };
                          })
                        }
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-bold bg-white"
                      />
                      <input
                        type="text"
                        value={btn.key}
                        onChange={(e) =>
                          updateReelsHome((curr) => {
                            const subs = { ...(curr.reelSubcategories || {}) };
                            const arr = [...(subs[group.key] || [])];
                            arr[bIdx] = { ...arr[bIdx], key: e.target.value };
                            subs[group.key] = arr;
                            return { ...curr, reelSubcategories: subs };
                          })
                        }
                        className="w-24 px-2 py-1.5 rounded-lg border border-gray-200 text-[11px] font-mono bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateReelsHome((curr) => {
                            const subs = { ...(curr.reelSubcategories || {}) };
                            subs[group.key] = (subs[group.key] || []).filter((_, i) => i !== bIdx);
                            return { ...curr, reelSubcategories: subs };
                          })
                        }
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      updateReelsHome((curr) => {
                        const subs = { ...(curr.reelSubcategories || {}) };
                        subs[group.key] = [
                          ...(subs[group.key] || []),
                          { label: 'NEW', key: 'ALL', hidden: false },
                        ];
                        return { ...curr, reelSubcategories: subs };
                      })
                    }
                    className="text-[11px] font-bold text-brand-accent hover:underline cursor-pointer"
                  >
                    + Add Button
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

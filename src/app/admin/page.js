'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Home,
  Package,
  ShoppingBag,
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  X,
  Upload,
  RefreshCw,
  Sparkles,
  ExternalLink,
  MessageSquare,
  Image as ImageIcon,
  Users,
  MessageCircle,
  Film,
  Lock,
  LogOut,
  ShieldCheck,
  Store,
  Menu,
  Video,
  CreditCard,
  Database,
} from 'lucide-react';
import initialProducts from '@/data/products.json';
import BannerEditor from '@/components/admin/BannerEditor';
import ReelHomeCmsEditor from '@/components/admin/ReelHomeCmsEditor';
import ReviewManager from '@/components/admin/ReviewManager';
import CustomerManager from '@/components/admin/CustomerManager';
import WhatsAppWebhookManager from '@/components/admin/WhatsAppWebhookManager';
import OrdersManager from '@/components/admin/OrdersManager';
import StorageManager from '@/components/admin/StorageManager';

const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'kurtis', label: 'Kurtis' },
  { value: 'churidars', label: 'Churidars & Suits' },
  { value: 'sarees', label: 'Sarees' },
  { value: 'dresses', label: 'Dresses' },
  { value: 'tops', label: 'Tops & Accessories' },
  { value: 'leggings', label: 'Leggings & Bottoms' },
  { value: 'combos', label: 'Combos' },
  { value: 'plus-size', label: 'Plus Size' },
];

const PRESET_BADGES = [
  'BESTSELLER',
  'TRENDING',
  'HOT DEAL',
  'LIMITED',
  'FRESH DROP',
  '50% OFF',
  'LIBAS EDIT',
  'MEGA VALUE',
];

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', 'Free Size'];

function isVideoMediaUrl(url) {
  if (!url) return false;
  try {
    return /\.(mp4|webm|mov)(\?|&|$)/i.test(decodeURIComponent(String(url).split('#')[0]));
  } catch {
    return /\.(mp4|webm|mov)(\?|&|$)/i.test(String(url));
  }
}

const padToEight = (arr = []) => {
  const clean = (arr || []).filter(Boolean).slice(0, 8);
  while (clean.length < 8) clean.push('');
  return clean;
};

export default function AdminDashboardPage() {
  // Admin Auth Gate State
  const [authStatus, setAuthStatus] = useState('checking'); // 'checking' | 'unauthenticated' | 'authenticated'
  const [adminUser, setAdminUser] = useState('');
  const [usingDefaultCreds, setUsingDefaultCreds] = useState(false);
  const [loginUsername, setLoginUsername] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Navigation & Global Admin Data
  const [activeSection, setActiveSection] = useState('products'); // 'home' | 'orders' | 'products' | 'customers' | 'reviews' | 'reels-cms' | 'banners' | 'whatsapp'
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [products, setProducts] = useState(initialProducts);
  const [ordersSummary, setOrdersSummary] = useState([]);
  const [customersSummary, setCustomersSummary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStock, setSelectedStock] = useState('all');
  const [toast, setToast] = useState(null);

  // Add/Edit Product Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [galleryImages, setGalleryImages] = useState(padToEight([]));
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [uploadingSlot, setUploadingSlot] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    category: 'kurtis',
    price: '',
    originalPrice: '',
    stockQuantity: 15,
    badge: '',
    videoUrl: '',
    isSoldOut: false,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    mainImage: '',
    hoverImage: '',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    colorName: 'Black',
    colorHex: '#111111',
    description: '',
    fabric: '',
    care: '',
  });

  const [colorVariants, setColorVariants] = useState([
    {
      name: 'Primary Color',
      hex: '#111111',
      images: padToEight([]),
    },
  ]);

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const [resProd, resOrders, resCust] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/customers', { cache: 'no-store' }),
      ]);
      if (resProd.ok) setProducts(await resProd.json());
      if (resOrders.ok) setOrdersSummary(await resOrders.json());
      if (resCust.ok) setCustomersSummary(await resCust.json());
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/admin/auth');
        const data = await res.json();
        setUsingDefaultCreds(Boolean(data.usingDefaultCredentials));
        if (data.authenticated) {
          setAdminUser(data.username || 'admin');
          setAuthStatus('authenticated');
          fetchProducts();
        } else {
          setAuthStatus('unauthenticated');
        }
      } catch {
        setAuthStatus('unauthenticated');
      }
    };
    checkAuth();
  }, []);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUsername.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.authenticated) {
        setAdminUser(data.username || loginUsername);
        setUsingDefaultCreds(Boolean(data.usingDefaultCredentials));
        setLoginPassword('');
        setAuthStatus('authenticated');
        fetchProducts();
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch {
      setLoginError('Could not connect to authentication server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } catch {}
    setAuthStatus('unauthenticated');
    setAdminUser('');
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesStock =
        selectedStock === 'all' ||
        (selectedStock === 'in-stock' && !item.isSoldOut) ||
        (selectedStock === 'sold-out' && item.isSoldOut);
      return matchesSearch && matchesCat && matchesStock;
    });
  }, [products, searchQuery, selectedCategory, selectedStock]);

  // Metrics
  const stats = useMemo(() => {
    const total = products.length;
    const soldOut = products.filter(
      (p) => p.isSoldOut || (typeof p.stockQuantity === 'number' && p.stockQuantity <= 0)
    ).length;
    const inStock = total - soldOut;
    const lowStock = products.filter(
      (p) => !p.isSoldOut && typeof p.stockQuantity === 'number' && p.stockQuantity > 0 && p.stockQuantity <= 5
    ).length;
    const totalUnits = products.reduce(
      (acc, p) => acc + (p.isSoldOut ? 0 : typeof p.stockQuantity === 'number' ? p.stockQuantity : 15),
      0
    );
    const totalRevenue = ordersSummary.reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0);
    const otpVerifiedCount = customersSummary.filter((c) => c.otpVerified).length;
    return {
      total,
      soldOut,
      inStock,
      lowStock,
      totalUnits,
      totalOrders: ordersSummary.length,
      totalRevenue,
      totalCustomers: customersSummary.length,
      otpVerifiedCount,
    };
  }, [products, ordersSummary, customersSummary]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    const defaultImgs = padToEight([
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop',
    ]);
    setGalleryImages(defaultImgs);
    setFormData({
      name: '',
      category: 'kurtis',
      price: '',
      originalPrice: '',
      stockQuantity: 15,
      badge: '',
      videoUrl: '',
      isSoldOut: false,
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      mainImage: defaultImgs[0],
      hoverImage: defaultImgs[1],
      sizes: ['S', 'M', 'L', 'XL', '2XL'],
      colorName: 'Blush Pink',
      colorHex: '#f8bbd0',
      description: 'Handcrafted premium ethnic wear tailored with precision and breathable fabrics.',
      fabric: '100% Breathable Pure Cotton with Pre-Shrunk Finish',
      care: 'Gentle machine wash cold with mild detergent. Dry in shade.',
    });
    setColorVariants([
      {
        name: 'Blush Pink',
        hex: '#f8bbd0',
        images: padToEight(defaultImgs),
      },
    ]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    const currentStock =
      typeof product.stockQuantity === 'number'
        ? product.stockQuantity
        : product.isSoldOut
        ? 0
        : 15;

    const existingGallery =
      product.images && product.images.length > 0
        ? product.images
        : [product.mainImage, product.hoverImage].filter(Boolean);
    setGalleryImages(padToEight(existingGallery));

    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice || '',
      stockQuantity: currentStock,
      badge: product.badge || '',
      videoUrl: product.videoUrl || '',
      isSoldOut: Boolean(product.isSoldOut || currentStock <= 0),
      isFeatured: Boolean(product.isFeatured),
      isBestSeller: Boolean(product.isBestSeller),
      isNewArrival: Boolean(product.isNewArrival),
      mainImage: product.mainImage || existingGallery[0] || '',
      hoverImage: product.hoverImage || existingGallery[1] || '',
      sizes: product.sizes || ['S', 'M', 'L', 'XL'],
      colorName: product.colors?.[0]?.name || 'Standard',
      colorHex: product.colors?.[0]?.hex || '#111111',
      description: product.description || '',
      fabric: product.fabric || '',
      care: product.care || '',
    });

    if (product.colors && product.colors.length > 0) {
      setColorVariants(
        product.colors.slice(0, 7).map((c) => {
          const existing = c.images || (c.image ? [c.image] : []);
          return {
            name: c.name || 'Color',
            hex: c.hex || '#111111',
            images: padToEight(existing),
            productSlug: c.productSlug || '',
          };
        })
      );
    } else {
      setColorVariants([
        {
          name: 'Standard',
          hex: '#111111',
          images: padToEight(existingGallery),
        },
      ]);
    }
    setIsModalOpen(true);
  };

  const handleGalleryImageChange = (idx, val) => {
    setGalleryImages((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const handleAddColorVariant = () => {
    if (colorVariants.length >= 7) {
      showToast('Maximum of 7 colors allowed per product', true);
      return;
    }
    setColorVariants([
      ...colorVariants,
      {
        name: `Color ${colorVariants.length + 1}`,
        hex: '#ff758c',
        images: padToEight([]),
      },
    ]);
  };

  const handleRemoveColorVariant = (index) => {
    if (colorVariants.length <= 1) {
      showToast('At least 1 color variant is required', true);
      return;
    }
    setColorVariants(colorVariants.filter((_, i) => i !== index));
  };

  const handleColorVariantChange = (index, field, value) => {
    const updated = [...colorVariants];
    updated[index] = { ...updated[index], [field]: value };
    setColorVariants(updated);
  };

  const handleColorImageChange = (colorIndex, imageIndex, value) => {
    const updated = [...colorVariants];
    const imgs = [...(updated[colorIndex].images || padToEight([]))];
    imgs[imageIndex] = value;
    updated[colorIndex] = { ...updated[colorIndex], images: imgs };
    setColorVariants(updated);
  };

  const handleUploadProductMedia = async (file, slotId, onUrlReady) => {
    if (!file) return;
    setUploadingSlot(slotId);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        onUrlReady(data.url);
        showToast('Media uploaded & linked!');
      } else {
        showToast(data.error || 'Upload failed', true);
      }
    } catch {
      showToast('Media upload failed', true);
    } finally {
      setUploadingSlot('');
    }
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      showToast('Please provide product name and price', true);
      return;
    }

    const validGallery = galleryImages.map((u) => (u || '').trim()).filter(Boolean).slice(0, 8);
    const cleanedColors = colorVariants
      .filter((c) => c.name && c.name.trim() !== '')
      .map((c) => {
        const validImgs = (c.images || []).map((img) => (img || '').trim()).filter(Boolean).slice(0, 8);
        const primary = validImgs[0] || validGallery[0] || formData.mainImage;
        return {
          name: c.name.trim(),
          hex: c.hex || '#111111',
          image: primary,
          images: validImgs.length > 0 ? validImgs : validGallery.length > 0 ? validGallery : [primary],
          ...(c.productSlug ? { productSlug: c.productSlug } : {}),
        };
      });

    const firstColorImgs = cleanedColors[0]?.images || [];
    const mergedGallery = validGallery.length > 0 ? validGallery : firstColorImgs;
    const primaryMainImage = mergedGallery[0] || formData.mainImage;
    const primaryHoverImage = mergedGallery[1] || formData.hoverImage || primaryMainImage;

    const payload = {
      ...formData,
      videoUrl: (formData.videoUrl || '').trim(),
      mainImage: primaryMainImage,
      hoverImage: primaryHoverImage,
      images: mergedGallery.slice(0, 8),
      colors:
        cleanedColors.length > 0
          ? cleanedColors
          : [{ name: formData.colorName, hex: formData.colorHex, image: primaryMainImage, images: [primaryMainImage] }],
    };

    try {
      if (editingProduct) {
        const res = await fetch('/api/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, id: editingProduct.id, slug: editingProduct.slug }),
        });
        if (res.ok) {
          showToast(`Updated "${formData.name}"!`);
          fetchProducts();
          setIsModalOpen(false);
        } else {
          showToast('Failed to update product', true);
        }
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          showToast(`Created "${formData.name}"!`);
          fetchProducts();
          setIsModalOpen(false);
        } else {
          showToast('Failed to create product', true);
        }
      }
    } catch {
      showToast('An error occurred while saving product', true);
    }
  };

  const handleToggleStock = async (product) => {
    const updatedStatus = !product.isSoldOut;
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, isSoldOut: updatedStatus }),
      });
      if (res.ok) {
        showToast(`Marked "${product.name}" as ${updatedStatus ? 'SOLD OUT' : 'IN STOCK'}`);
        fetchProducts();
      }
    } catch {
      showToast('Failed to update stock status', true);
    }
  };

  const handleQuickStockQtyChange = async (product, newQty) => {
    const qty = Math.max(0, Math.floor(Number(newQty) || 0));
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, stockQuantity: qty, isSoldOut: qty <= 0 }),
      });
      if (res.ok) {
        showToast(`Stock for "${product.name}" updated to ${qty}`);
        fetchProducts();
      } else {
        showToast('Failed to update stock quantity', true);
      }
    } catch {
      showToast('Failed to update stock quantity', true);
    }
  };

  const handleQuickPriceChange = async (product, newPrice) => {
    const p = Number(newPrice);
    if (!p || p <= 0) return;
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, price: p }),
      });
      if (res.ok) {
        showToast(`Price updated for "${product.name}" to ₹${p}`);
        fetchProducts();
      }
    } catch {
      showToast('Failed to update price', true);
    }
  };

  const handleQuickBadgeChange = async (product, newBadge) => {
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, badge: newBadge }),
      });
      if (res.ok) {
        showToast(`Badge updated for "${product.name}"`);
        fetchProducts();
      }
    } catch {
      showToast('Failed to update badge', true);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Permanently delete "${product.name}"?`)) return;
    try {
      const res = await fetch(`/api/products?id=${product.id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast(`Deleted "${product.name}"`);
        fetchProducts();
      } else {
        showToast('Failed to delete product', true);
      }
    } catch {
      showToast('Error deleting product', true);
    }
  };

  const toggleSize = (size) => {
    setFormData((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size) ? prev.sizes.filter((s) => s !== size) : [...prev.sizes, size],
    }));
  };

  // Loading & Auth Gate Screens
  if (authStatus === 'checking') {
    return (
      <div className="min-h-screen bg-[#F1F1F1] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-gray-600 text-sm font-semibold">
          <RefreshCw className="w-5 h-5 animate-spin text-[#C9305C]" />
          <span>Verifying Admin Session...</span>
        </div>
      </div>
    );
  }

  if (authStatus !== 'authenticated') {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E3E3E3] overflow-hidden">
          <div className="p-6 sm:p-7 bg-[#121212] text-white text-center space-y-2 border-b border-white/10">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-400 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">Mini&apos;s Find Admin</h1>
            <p className="text-xs text-gray-400">Sign in to manage orders, inventory, media &amp; customers.</p>
          </div>

          <form onSubmit={handleAdminLogin} className="p-6 space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-[#303030] block mb-1">Username</label>
              <input
                type="text"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D4D4] text-sm text-gray-900 bg-white outline-none focus:border-[#303030]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#303030] block mb-1">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D4D4] text-sm text-gray-900 bg-white outline-none focus:border-[#303030]"
              />
            </div>

            {usingDefaultCreds && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
                <strong>Setup Tip:</strong> Using default credentials (<code className="font-mono">admin</code> /{' '}
                <code className="font-mono">minisfind2026</code>). Set{' '}
                <code className="font-mono">ADMIN_PASSWORD</code> in <code className="font-mono">.env.local</code> before public launch.
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-xl bg-[#303030] hover:bg-black text-white text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{loggingIn ? 'Signing In...' : 'Log In'}</span>
            </button>

            <div className="text-center pt-1">
              <Link href="/" className="text-xs font-semibold text-gray-500 hover:text-gray-900">
                ← Back to Storefront
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const NAV_ITEMS = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: stats.totalOrders },
    { id: 'products', label: 'Products & Inventory', icon: Package, badge: stats.total },
    { id: 'customers', label: 'Customers & Auth', icon: Users, badge: stats.totalCustomers },
    { id: 'reviews', label: 'Reviews & Photos', icon: MessageSquare },
  ];

  const CHANNEL_ITEMS = [
    { id: 'reels-cms', label: 'Online Store • Reels & Menus', icon: Store },
    { id: 'banners', label: 'Banners & Hero Editor', icon: Sparkles },
    { id: 'whatsapp', label: 'Messaging • WhatsApp', icon: MessageCircle },
    { id: 'storage', label: 'Database & Image Storage', icon: Database },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between py-3 px-2.5 text-[#E3E3E3]">
      <div className="space-y-4">
        <div className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#303030] text-white font-semibold shadow-xs'
                    : 'text-[#B5B5B5] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.2 rounded-full bg-white/15 text-[10px] font-mono text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-white/10 space-y-1">
          <div className="px-3 text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider">
            Sales channels &amp; Apps
          </div>
          {CHANNEL_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#303030] text-white font-semibold'
                    : 'text-[#B5B5B5] hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-white/10 space-y-1.5">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition"
        >
          <span className="flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-emerald-500 text-black font-extrabold text-[10px] flex items-center justify-center">
              MF
            </span>
            <span>Mini&apos;s Find Store</span>
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
        </Link>
        <button
          type="button"
          onClick={handleAdminLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-300 hover:bg-rose-500/15 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout ({adminUser || 'admin'})</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#1A1A1A] flex flex-col font-sans">
      {/* Shopify-style Top Dark Utility Bar */}
      <header className="h-14 bg-[#1A1A1A] text-white border-b border-white/10 px-3 sm:px-5 flex items-center justify-between gap-3 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#95BF47] text-[#1A1A1A] font-extrabold text-xs flex items-center justify-center">
              MF
            </span>
            <span className="font-bold text-sm tracking-tight hidden sm:inline">Mini&apos;s Find Admin</span>
          </Link>
        </div>

        {/* Center Command Search */}
        <div className="flex-1 max-w-md relative">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeSection !== 'products' && e.target.value.trim()) {
                setActiveSection('products');
              }
            }}
            placeholder="Search products, SKUs, categories..."
            className="w-full bg-[#303030] border border-white/10 focus:border-white/30 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-400 outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchProducts}
            className="p-2 rounded-lg hover:bg-white/10 text-gray-300 hover:text-white cursor-pointer"
            title="Refresh Store Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/10 px-2.5 py-1 rounded-full text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{adminUser || 'admin'}</span>
          </span>
        </div>
      </header>

      {/* Main Body: Left Sidebar + Rounded Light Shopify Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-[240px] flex-shrink-0 bg-[#1A1A1A]">
          <div className="sticky top-14 h-[calc(100vh-56px)] overflow-y-auto">
            {renderSidebarContent()}
          </div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-10 w-[260px] bg-[#1A1A1A] h-full shadow-2xl flex flex-col">
              <div className="h-14 px-4 flex items-center justify-between border-b border-white/10 text-white">
                <span className="font-bold text-sm">Mini&apos;s Find</span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1 text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{renderSidebarContent()}</div>
            </div>
          </div>
        )}

        {/* Shopify Light Workspace Canvas */}
        <main className="flex-1 bg-[#F1F1F1] text-[#303030] lg:rounded-tl-2xl min-h-[calc(100vh-56px)] p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* ==================== 1. HOME OVERVIEW SECTION ==================== */}
            {activeSection === 'home' && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#303030]">Store Overview</h1>
                  <p className="text-xs text-[#616161]">
                    Live performance across Razorpay orders, product stock, and OTP-authenticated customers.
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveSection('orders')}
                    className="bg-white p-5 rounded-xl border border-[#E3E3E3] shadow-2xs text-left hover:border-[#303030] transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
                      <span>Total Sales</span>
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-2xl font-bold font-mono text-[#303030] mt-1">
                      ₹{stats.totalRevenue.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-[#616161] mt-1">{stats.totalOrders} prepaid orders</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('products')}
                    className="bg-white p-5 rounded-xl border border-[#E3E3E3] shadow-2xs text-left hover:border-[#303030] transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
                      <span>Catalog &amp; Units</span>
                      <Package className="w-4 h-4 text-[#303030]" />
                    </div>
                    <div className="text-2xl font-bold font-mono text-[#303030] mt-1">{stats.total} SKUs</div>
                    <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                      {stats.totalUnits} total units • {stats.lowStock} low stock
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('customers')}
                    className="bg-white p-5 rounded-xl border border-[#E3E3E3] shadow-2xs text-left hover:border-[#303030] transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
                      <span>Customers &amp; Auth</span>
                      <Users className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div className="text-2xl font-bold font-mono text-[#303030] mt-1">
                      {stats.totalCustomers}
                    </div>
                    <div className="text-[11px] text-indigo-700 font-semibold mt-1">
                      {stats.otpVerifiedCount} OTP verified accounts
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('reels-cms')}
                    className="bg-white p-5 rounded-xl border border-[#E3E3E3] shadow-2xs text-left hover:border-[#303030] transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
                      <span>Online Store CMS</span>
                      <Store className="w-4 h-4 text-[#C9305C]" />
                    </div>
                    <div className="text-base font-bold text-[#303030] mt-1.5">Reels, Categories &amp; Menus</div>
                    <div className="text-[11px] text-[#616161] mt-1">Click to edit storefront layout →</div>
                  </button>
                </div>

                {/* Quick Checklist Card */}
                <div className="bg-white rounded-xl border border-[#E3E3E3] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#303030]">Quick Actions</h2>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSection('products');
                        handleOpenCreate();
                      }}
                      className="px-4 py-2 rounded-lg bg-[#303030] hover:bg-black text-white text-xs font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Product (Up to 8 Images + Video)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('orders')}
                      className="px-4 py-2 rounded-lg bg-white border border-[#D4D4D4] hover:bg-[#FAFAFA] text-[#303030] text-xs font-semibold cursor-pointer"
                    >
                      View Razorpay Orders
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('customers')}
                      className="px-4 py-2 rounded-lg bg-white border border-[#D4D4D4] hover:bg-[#FAFAFA] text-[#303030] text-xs font-semibold cursor-pointer"
                    >
                      Customer Auth &amp; Leads
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== 2. ORDERS PAGE ==================== */}
            {activeSection === 'orders' && <OrdersManager showToast={showToast} />}

            {/* ==================== 3. PRODUCTS & INVENTORY PAGE ==================== */}
            {activeSection === 'products' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-[#303030]">Products &amp; Inventory</h1>
                    <p className="text-xs text-[#616161]">
                      Edit numeric stock quantities, pricing, up to 8 product images, and video/GIF media.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenCreate}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#303030] hover:bg-black text-white text-xs font-semibold shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add product</span>
                  </button>
                </div>

                {/* Metric Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="bg-white p-4 rounded-xl border border-[#E3E3E3]">
                    <span className="text-xs font-semibold text-[#616161]">Total Products</span>
                    <div className="text-2xl font-bold font-mono mt-1">{stats.total}</div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#E3E3E3]">
                    <span className="text-xs font-semibold text-emerald-700">In Stock</span>
                    <div className="text-2xl font-bold font-mono mt-1">
                      {stats.inStock}{' '}
                      <span className="text-xs font-normal text-[#616161]">({stats.totalUnits} units)</span>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#E3E3E3]">
                    <span className="text-xs font-semibold text-amber-700">Low Stock (≤5)</span>
                    <div className="text-2xl font-bold font-mono mt-1">{stats.lowStock}</div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#E3E3E3]">
                    <span className="text-xs font-semibold text-rose-700">Sold Out</span>
                    <div className="text-2xl font-bold font-mono mt-1">{stats.soldOut}</div>
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#616161] mr-1">By Category:</span>
                  {CATEGORIES.filter((c) => c.value !== 'all').map((cat) => {
                    const count = products.filter((p) => p.category === cat.value).length;
                    const active = selectedCategory === cat.value;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => setSelectedCategory(active ? 'all' : cat.value)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                          active
                            ? 'bg-[#303030] text-white border-[#303030]'
                            : 'bg-white text-[#303030] border-[#D4D4D4] hover:bg-[#FAFAFA]'
                        }`}
                      >
                        {cat.label} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* Shopify White Table Card */}
                <div className="bg-white rounded-xl border border-[#E3E3E3] shadow-2xs overflow-hidden">
                  <div className="p-3.5 border-b border-[#E3E3E3] flex flex-col sm:flex-row gap-3 justify-between items-center">
                    <div className="relative w-full sm:w-80">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#D4D4D4] text-xs outline-none focus:border-[#303030]"
                      />
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#D4D4D4] bg-white outline-none"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={selectedStock}
                        onChange={(e) => setSelectedStock(e.target.value)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#D4D4D4] bg-white outline-none"
                      >
                        <option value="all">All Stock Status</option>
                        <option value="in-stock">In Stock Only</option>
                        <option value="sold-out">Sold Out Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7F7F7] border-b border-[#E3E3E3] text-[#616161] font-semibold">
                        <tr>
                          <th className="px-4 py-3">Product</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Inventory</th>
                          <th className="px-4 py-3">Price (₹)</th>
                          <th className="px-4 py-3">Media</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEFEF]">
                        {filteredProducts.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-gray-400">
                              No products match your search.
                            </td>
                          </tr>
                        ) : (
                          filteredProducts.map((p) => {
                            const qty =
                              typeof p.stockQuantity === 'number'
                                ? p.stockQuantity
                                : p.isSoldOut
                                ? 0
                                : 15;
                            const imgCount = Array.isArray(p.images) ? p.images.length : 1;
                            return (
                              <tr key={p.id} className="hover:bg-[#FAFAFA] transition">
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-12 rounded-lg overflow-hidden bg-gray-100 border border-[#E3E3E3] flex-shrink-0">
                                      <img src={p.mainImage} alt={p.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="min-w-0 max-w-xs">
                                      <Link
                                        href={`/products/${p.slug}`}
                                        target="_blank"
                                        className="font-semibold text-[#303030] hover:underline line-clamp-1 inline-flex items-center gap-1"
                                      >
                                        <span>{p.name}</span>
                                        <ArrowUpRight className="w-3 h-3 text-gray-400" />
                                      </Link>
                                      <div className="text-[10px] text-[#616161] font-mono">
                                        {p.badge || p.id}
                                      </div>
                                    </div>
                                  </div>
                                </td>

                                <td className="px-4 py-3">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleStock(p)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                      p.isSoldOut
                                        ? 'bg-rose-100 text-rose-700'
                                        : 'bg-emerald-100 text-emerald-700'
                                    }`}
                                  >
                                    <span>{p.isSoldOut ? 'Sold Out' : 'Active'}</span>
                                  </button>
                                </td>

                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="number"
                                      min={0}
                                      key={`${p.id}-${qty}`}
                                      defaultValue={qty}
                                      onBlur={(e) => {
                                        const next = Math.max(0, Math.floor(Number(e.target.value) || 0));
                                        if (next !== qty) handleQuickStockQtyChange(p, next);
                                      }}
                                      className={`w-16 px-2 py-1 rounded border text-xs font-mono font-bold outline-none bg-white ${
                                        qty <= 0 || p.isSoldOut
                                          ? 'border-rose-300 text-rose-700'
                                          : qty <= 5
                                          ? 'border-amber-300 text-amber-700'
                                          : 'border-[#D4D4D4] text-[#303030]'
                                      }`}
                                    />
                                    <span className="text-[10px] text-[#616161]">in stock</span>
                                  </div>
                                </td>

                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-1">
                                    <span className="text-[#616161]">₹</span>
                                    <input
                                      type="number"
                                      defaultValue={p.price}
                                      onBlur={(e) => {
                                        if (Number(e.target.value) !== p.price) {
                                          handleQuickPriceChange(p, e.target.value);
                                        }
                                      }}
                                      className="w-20 px-2 py-1 rounded border border-[#D4D4D4] text-xs font-mono font-bold bg-white outline-none"
                                    />
                                  </div>
                                </td>

                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-1 text-[10px] font-semibold">
                                    <span className="px-2 py-0.5 rounded bg-gray-100 text-[#303030]">
                                      {imgCount} img{imgCount === 1 ? '' : 's'}
                                    </span>
                                    {p.videoUrl && (
                                      <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                                        +Vid/GIF
                                      </span>
                                    )}
                                  </div>
                                </td>

                                <td className="px-4 py-3">
                                  <span className="uppercase text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-[#303030]">
                                    {p.category}
                                  </span>
                                </td>

                                <td className="px-4 py-3 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleOpenEdit(p)}
                                      className="p-1.5 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg cursor-pointer"
                                      title="Edit Product"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteProduct(p)}
                                      className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                      title="Delete Product"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== 4. CUSTOMERS & AUTHENTICATION PAGE ==================== */}
            {activeSection === 'customers' && <CustomerManager showToast={showToast} />}

            {/* ==================== 5. REVIEWS PAGE ==================== */}
            {activeSection === 'reviews' && <ReviewManager showToast={showToast} />}

            {/* ==================== 6. ONLINE STORE — REELS, CATEGORIES & MENUS ==================== */}
            {activeSection === 'reels-cms' && (
              <ReelHomeCmsEditor showToast={showToast} products={products} />
            )}

            {/* ==================== 7. ONLINE STORE — BANNERS & HERO ==================== */}
            {activeSection === 'banners' && <BannerEditor showToast={showToast} />}

            {/* ==================== 8. MESSAGING & WHATSAPP ==================== */}
            {activeSection === 'whatsapp' && <WhatsAppWebhookManager showToast={showToast} />}

            {/* ==================== 9. DATABASE & IMAGE UPLOAD STORAGE ==================== */}
            {activeSection === 'storage' && <StorageManager showToast={showToast} />}
          </div>
        </main>
      </div>

      {/* ==================== ADD / EDIT PRODUCT MODAL (8 Images + Video/GIF) ==================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="min-h-screen flex items-center justify-center p-4">
            <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl p-5 sm:p-7 z-10 border border-[#E3E3E3] my-6 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-[#EFEFEF]">
                <div>
                  <h2 className="text-lg font-bold text-[#303030]">
                    {editingProduct ? 'Edit Product' : 'Add Product'}
                  </h2>
                  <p className="text-xs text-[#616161]">
                    Upload up to 8 product photos, add a Product Video or GIF, configure stock &amp; sizes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitForm} className="space-y-6 pt-5">
                {/* 1. Title & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-[#303030] block mb-1">Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Floral Block Print Anarkali Kurti"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#D4D4D4] text-sm outline-none focus:border-[#303030]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#303030] block mb-1">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs font-semibold bg-white outline-none focus:border-[#303030]"
                    >
                      {CATEGORIES.filter((c) => c.value !== 'all').map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Pricing & Inventory */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 p-4 rounded-xl bg-[#FAFAFA] border border-[#E3E3E3]">
                  <div>
                    <label className="text-xs font-semibold text-[#303030] block mb-1">Selling Price (₹) *</label>
                    <input
                      type="number"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4D4D4] text-sm font-mono font-bold bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#303030] block mb-1">Compare-at MRP (₹)</label>
                    <input
                      type="number"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4D4D4] text-sm font-mono bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#303030] block mb-1">Stock Qty (Units) *</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={formData.stockQuantity}
                      onChange={(e) => {
                        const qty = Math.max(0, Math.floor(Number(e.target.value) || 0));
                        setFormData({
                          ...formData,
                          stockQuantity: e.target.value === '' ? '' : qty,
                          isSoldOut: e.target.value !== '' ? qty <= 0 : formData.isSoldOut,
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4D4D4] text-sm font-mono font-bold bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#303030] block mb-1">Badge</label>
                    <input
                      type="text"
                      placeholder="BESTSELLER / 40% OFF"
                      value={formData.badge}
                      onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4D4D4] text-xs font-bold uppercase bg-white outline-none"
                    />
                  </div>
                </div>

                {/* 3. UP TO 8 PRODUCT IMAGES + VIDEO / GIF UPLOAD */}
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E3E3E3] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#303030]">
                        Product Media (Up to 8 Images + Video / GIF)
                      </h3>
                      <p className="text-[11px] text-[#616161]">
                        Image 1 is the Main Front photo; Image 2 is Hover/Second slide. Video/GIF plays on the product page &amp; reels.
                      </p>
                    </div>
                  </div>

                  {/* 8 Product Gallery Slots */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {galleryImages.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white border border-[#E3E3E3] space-y-2"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-[#616161]">
                          <span>Image {idx + 1} {idx === 0 ? '(Main)*' : ''}</span>
                          {imgUrl && (
                            <button
                              type="button"
                              onClick={() => handleGalleryImageChange(idx, '')}
                              className="text-rose-600 hover:underline cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>

                        <div className="aspect-[4/3] rounded-lg bg-[#F4F4F4] border border-[#E3E3E3] overflow-hidden flex items-center justify-center">
                          {imgUrl ? (
                            <img src={imgUrl} alt={`Slot ${idx + 1}`} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-gray-300" />
                          )}
                        </div>

                        <input
                          type="text"
                          value={imgUrl}
                          onChange={(e) => handleGalleryImageChange(idx, e.target.value)}
                          placeholder="Paste URL or upload..."
                          className="w-full px-2 py-1 rounded border border-[#D4D4D4] text-[10px] font-mono outline-none"
                        />

                        <label className="w-full py-1.5 rounded-lg bg-[#303030] hover:bg-black text-white text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>{uploadingSlot === `gal-${idx}` ? 'Uploading...' : `Upload Img ${idx + 1}`}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleUploadProductMedia(e.target.files?.[0], `gal-${idx}`, (url) => {
                                handleGalleryImageChange(idx, url);
                                if (idx === 0) setFormData((prev) => ({ ...prev, mainImage: url }));
                                if (idx === 1) setFormData((prev) => ({ ...prev, hoverImage: url }));
                              })
                            }
                          />
                        </label>
                      </div>
                    ))}
                  </div>

                  {/* Product Video / GIF Upload Slot */}
                  <div className="p-3.5 rounded-xl bg-white border border-[#E3E3E3] flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="w-24 h-28 rounded-xl bg-[#12040B] border border-[#E3E3E3] overflow-hidden flex-shrink-0 flex items-center justify-center text-white">
                      {formData.videoUrl ? (
                        isVideoMediaUrl(formData.videoUrl) ? (
                          <video
                            src={formData.videoUrl}
                            muted
                            loop
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img src={formData.videoUrl} alt="GIF preview" className="w-full h-full object-cover" />
                        )
                      ) : (
                        <Video className="w-6 h-6 text-gray-400" />
                      )}
                    </div>

                    <div className="flex-1 w-full space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-[#303030]">
                          Product Video or GIF (.mp4, .webm, .mov, .gif)
                        </label>
                        {formData.videoUrl && (
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, videoUrl: '' })}
                            className="text-[11px] font-bold text-rose-600 cursor-pointer"
                          >
                            Remove Video/GIF
                          </button>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Paste .mp4 / .gif URL or upload below (max 25MB)"
                          value={formData.videoUrl}
                          onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                          className="flex-1 px-3 py-2 rounded-lg border border-[#D4D4D4] text-xs font-mono outline-none"
                        />
                        <label className="px-4 py-2 rounded-lg bg-[#C9305C] hover:bg-[#b0224d] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0">
                          <Film className="w-3.5 h-3.5" />
                          <span>{uploadingSlot === 'prod-vid' ? 'Uploading...' : 'Upload Video / GIF'}</span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime,image/gif"
                            className="hidden"
                            onChange={(e) =>
                              handleUploadProductMedia(e.target.files?.[0], 'prod-vid', (url) =>
                                setFormData((prev) => ({ ...prev, videoUrl: url }))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Sizes */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#303030] block">Available Sizes</label>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set([...ALL_SIZES, ...(formData.sizes || [])])).map((size) => {
                      const isChecked = formData.sizes.includes(size);
                      return (
                        <button
                          type="button"
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`min-w-[40px] h-9 px-2.5 rounded-lg border text-xs font-bold font-mono cursor-pointer ${
                            isChecked
                              ? 'bg-[#303030] text-white border-[#303030]'
                              : 'bg-white text-gray-700 border-[#D4D4D4]'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 items-center pt-1">
                    <input
                      type="text"
                      placeholder="Custom size (e.g. 5XL or 5.5m Saree)"
                      value={customSizeInput}
                      onChange={(e) => setCustomSizeInput(e.target.value)}
                      className="flex-1 max-w-xs px-3 py-1.5 rounded-lg border border-[#D4D4D4] text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const s = customSizeInput.trim();
                        if (s && !formData.sizes.includes(s)) {
                          setFormData((prev) => ({ ...prev, sizes: [...prev.sizes, s] }));
                        }
                        setCustomSizeInput('');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#303030] text-white text-xs font-semibold cursor-pointer"
                    >
                      + Add Size
                    </button>
                  </div>
                </div>

                {/* 5. Color Variants (Up to 7 Colors, 8 Images Each) */}
                <div className="space-y-3 pt-3 border-t border-[#EFEFEF]">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#303030]">
                        Color Variants ({colorVariants.length}/7)
                      </h3>
                      <p className="text-[11px] text-[#616161]">Each color supports up to 8 images</p>
                    </div>
                    {colorVariants.length < 7 && (
                      <button
                        type="button"
                        onClick={handleAddColorVariant}
                        className="px-3 py-1.5 rounded-lg bg-[#303030] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Color</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {colorVariants.map((variant, cIdx) => (
                      <div key={cIdx} className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E3E3E3] space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              type="text"
                              placeholder="Color Name"
                              value={variant.name}
                              onChange={(e) => handleColorVariantChange(cIdx, 'name', e.target.value)}
                              className="flex-1 px-3 py-1.5 rounded-lg border border-[#D4D4D4] text-xs font-bold bg-white outline-none"
                            />
                            <input
                              type="color"
                              value={variant.hex}
                              onChange={(e) => handleColorVariantChange(cIdx, 'hex', e.target.value)}
                              className="w-8 h-8 rounded border border-[#D4D4D4] cursor-pointer"
                            />
                          </div>
                          {colorVariants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveColorVariant(cIdx)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                          {Array.from({ length: 8 }).map((_, imgIdx) => {
                            const imgVal = variant.images?.[imgIdx] || '';
                            return (
                              <div key={imgIdx} className="p-2 rounded-lg bg-white border border-[#E3E3E3] flex items-center gap-2">
                                <div className="w-8 h-10 rounded bg-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                                  {imgVal ? (
                                    <img src={imgVal} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <ImageIcon className="w-3.5 h-3.5 text-gray-300" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0 space-y-1">
                                  <input
                                    type="text"
                                    value={imgVal}
                                    onChange={(e) => handleColorImageChange(cIdx, imgIdx, e.target.value)}
                                    placeholder={`Img ${imgIdx + 1} URL`}
                                    className="w-full text-[10px] font-mono outline-none border-b border-gray-100 pb-0.5"
                                  />
                                  <label className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-[9px] font-bold text-gray-800 cursor-pointer">
                                    <Upload className="w-2.5 h-2.5" />
                                    <span>{uploadingSlot === `c-${cIdx}-${imgIdx}` ? '...' : 'Upload'}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) =>
                                        handleUploadProductMedia(e.target.files?.[0], `c-${cIdx}-${imgIdx}`, (url) =>
                                          handleColorImageChange(cIdx, imgIdx, url)
                                        )
                                      }
                                    />
                                  </label>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6. Visibility Flags */}
                <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E3E3E3] flex flex-wrap gap-5 text-xs font-semibold">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isSoldOut}
                      onChange={(e) => setFormData({ ...formData, isSoldOut: e.target.checked })}
                      className="rounded w-4 h-4 accent-rose-600"
                    />
                    <span>Mark as Sold Out</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="rounded w-4 h-4 accent-[#303030]"
                    />
                    <span>Featured</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isBestSeller}
                      onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })}
                      className="rounded w-4 h-4 accent-[#303030]"
                    />
                    <span>Best Seller</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isNewArrival}
                      onChange={(e) => setFormData({ ...formData, isNewArrival: e.target.checked })}
                      className="rounded w-4 h-4 accent-[#303030]"
                    />
                    <span>New Arrival</span>
                  </label>
                </div>

                {/* 7. Specs & Description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-semibold text-[#303030] block mb-1">Fabric &amp; Material</label>
                    <input
                      type="text"
                      value={formData.fabric}
                      onChange={(e) => setFormData({ ...formData, fabric: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4D4D4] text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#303030] block mb-1">Wash &amp; Care</label>
                    <input
                      type="text"
                      value={formData.care}
                      onChange={(e) => setFormData({ ...formData, care: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4D4D4] text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#303030] block mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D4D4D4] text-xs outline-none"
                  />
                </div>

                <div className="pt-4 border-t border-[#EFEFEF] flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#D4D4D4] text-xs font-semibold text-[#303030] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#303030] hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    {editingProduct ? 'Save product' : 'Create product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 pointer-events-none">
          <div
            className={`px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-white text-xs font-semibold border ${
              toast.isError ? 'bg-rose-950 border-rose-800' : 'bg-[#1A1A1A] border-gray-800'
            }`}
          >
            {toast.isError ? (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>{toast.msg}</span>
          </div>
        </div>
      )}
    </div>
  );
}

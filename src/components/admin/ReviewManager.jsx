'use client';

import React, { useState, useEffect } from 'react';
import {
  Star,
  Trash2,
  CheckCircle2,
  MessageSquare,
  Image as ImageIcon,
  RefreshCw,
  ExternalLink,
  Search,
  Eye,
  EyeOff,
} from 'lucide-react';
import Link from 'next/link';

export default function ReviewManager({ showToast }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRating, setSelectedRating] = useState('all');
  const [visibilityFilter, setVisibilityFilter] = useState('all'); // 'all' | 'visible' | 'hidden'

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reviews?includeHidden=1', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleToggleHide = async (rev) => {
    const nextHidden = !rev.hidden;
    try {
      const res = await fetch('/api/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rev.id, hidden: nextHidden }),
      });
      if (res.ok) {
        setReviews((prev) => prev.map((r) => (r.id === rev.id ? { ...r, hidden: nextHidden } : r)));
        showToast?.(nextHidden ? `Review by "${rev.userName}" hidden from storefront` : `Review by "${rev.userName}" is now visible`);
      } else {
        showToast?.('Failed to update review visibility', true);
      }
    } catch {
      showToast?.('Error updating review', true);
    }
  };

  const handleDelete = async (id, author) => {
    if (!window.confirm(`Delete review from "${author}"?`)) return;
    try {
      const res = await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast?.('Review deleted successfully');
        setReviews((prev) => prev.filter((r) => r.id !== id));
      } else {
        showToast?.('Failed to delete review', true);
      }
    } catch (err) {
      showToast?.('Error deleting review', true);
    }
  };

  const filtered = reviews.filter((r) => {
    const matchesSearch =
      (r.userName || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.comment || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.productId || '').toLowerCase().includes(search.toLowerCase());

    const matchesRating =
      selectedRating === 'all' || r.rating === Number(selectedRating);

    const matchesVisibility =
      visibilityFilter === 'all' ||
      (visibilityFilter === 'visible' && !r.hidden) ||
      (visibilityFilter === 'hidden' && r.hidden);

    return matchesSearch && matchesRating && matchesVisibility;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
              SOCIAL PROOF & REVIEWS
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight">
            Customer Reviews & Photo Submissions
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Moderate ratings, verified customer feedback, and uploaded buyer photos.
          </p>
        </div>

        <button
          onClick={fetchReviews}
          className="p-3 rounded-2xl border border-gray-200 text-gray-600 hover:text-black hover:bg-gray-50 transition w-fit"
          title="Refresh reviews"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, comment, product ID..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-brand-accent"
          />
        </div>
        <select
          value={visibilityFilter}
          onChange={(e) => setVisibilityFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl border border-gray-200 font-semibold text-gray-700 bg-white"
        >
          <option value="all">All ({reviews.length})</option>
          <option value="visible">Visible Only ({reviews.filter((r) => !r.hidden).length})</option>
          <option value="hidden">Hidden ({reviews.filter((r) => r.hidden).length})</option>
        </select>
        <select
          value={selectedRating}
          onChange={(e) => setSelectedRating(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl border border-gray-200 font-semibold text-gray-700 bg-white"
        >
          <option value="all">All Star Ratings</option>
          <option value="5">5 Stars Only</option>
          <option value="4">4 Stars Only</option>
          <option value="3">3 Stars Only</option>
          <option value="2">2 Stars Only</option>
          <option value="1">1 Star Only</option>
        </select>
      </div>

      {/* Reviews Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-6 h-6 mx-auto text-brand-accent animate-spin mb-2" />
          <p className="text-xs text-gray-500 font-medium">Loading customer reviews...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-gray-200 p-6">
          <MessageSquare className="w-10 h-10 mx-auto text-gray-300 mb-3" />
          <h3 className="text-base font-bold text-gray-800">No Reviews Found</h3>
          <p className="text-xs text-gray-500 mt-1">Try modifying your search or filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((rev) => (
            <div
              key={rev.id}
              className={`rounded-2xl border-2 p-5 shadow-sm flex flex-col justify-between transition ${
                rev.hidden
                  ? 'bg-gray-100/80 border-dashed border-gray-300 opacity-75'
                  : 'bg-white border-brand-accent/30 hover:border-brand-accent/60 hover:shadow-md'
              }`}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-brand-accent/10 text-brand-accent font-bold text-sm flex items-center justify-center uppercase">
                      {rev.userName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-gray-900 text-xs sm:text-sm">{rev.userName}</span>
                        {rev.verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        )}
                        {rev.hidden && (
                          <span className="px-1.5 py-0.5 rounded bg-gray-800 text-white text-[9px] font-bold uppercase">
                            HIDDEN
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-gray-400 block">{rev.userLocation}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleHide(rev)}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        rev.hidden
                          ? 'text-amber-700 bg-amber-100 hover:bg-amber-200'
                          : 'text-gray-500 hover:text-black hover:bg-gray-100'
                      }`}
                      title={rev.hidden ? 'Show review on storefront' : 'Hide review from storefront'}
                    >
                      {rev.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(rev.id, rev.userName)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="Delete this review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Rating & Date */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? 'fill-amber-400 stroke-amber-400'
                            : 'fill-gray-100 stroke-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-gray-400 font-mono">{rev.date}</span>
                </div>

                {/* Title & Comment */}
                <div>
                  <h4 className="text-xs font-bold text-gray-900 mb-1">{rev.title}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed italic">"{rev.comment}"</p>
                </div>

                {/* Customer Photo Upload Preview */}
                {rev.userPhoto && (
                  <div className="pt-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block mb-1.5">
                      Customer Photo:
                    </span>
                    <div className="relative w-24 h-32 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-sm">
                      <img
                        src={rev.userPhoto}
                        alt="Customer look"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Product link footer */}
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                <span className="font-mono truncate max-w-[150px]">{rev.productId}</span>
                <span className="text-brand-accent font-semibold flex items-center gap-1">
                  Verified Purchase
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

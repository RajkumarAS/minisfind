'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Star,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
  Camera,
  MessageSquare,
} from 'lucide-react';
import initialReviews from '@/data/reviews.json';

export default function ReviewPopupModal({ isOpen, onClose, product }) {
  const [reviews, setReviews] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showWriteForm, setShowWriteForm] = useState(false);

  // Write form state
  const [rating, setRating] = useState(5);
  const [userName, setUserName] = useState('');
  const [userLocation, setUserLocation] = useState('');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');

  const trackRef = useRef(null);

  const loadReviews = async () => {
    if (!product?.id) return;
    try {
      const res = await fetch(`/api/reviews?productId=${encodeURIComponent(product.id)}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const specific = await res.json();
        if (Array.isArray(specific) && specific.length > 0) {
          setReviews(specific.filter((r) => !r.hidden));
          setActiveIndex(0);
          return;
        }
      }
      // Fallback: load all visible reviews if this product has no product-specific ones yet
      const allRes = await fetch('/api/reviews', { cache: 'no-store' });
      if (allRes.ok) {
        const all = await allRes.json();
        const visible = Array.isArray(all) ? all.filter((r) => !r.hidden) : [];
        if (visible.length > 0) {
          setReviews(visible.slice(0, 8));
          setActiveIndex(0);
          return;
        }
      }
    } catch {}

    const seed = initialReviews.filter((r) => !r.hidden && r.productId === product.id);
    setReviews(seed.length > 0 ? seed : initialReviews.filter((r) => !r.hidden).slice(0, 6));
    setActiveIndex(0);
  };

  useEffect(() => {
    if (isOpen && product?.id) {
      setShowWriteForm(false);
      setSubmitMsg('');
      loadReviews();
    }
  }, [isOpen, product?.id]);

  if (!isOpen || !product) return null;

  const scrollToReviewIndex = (idx) => {
    if (reviews.length === 0) return;
    const bounded = Math.max(0, Math.min(reviews.length - 1, idx));
    setActiveIndex(bounded);
    if (trackRef.current) {
      const cardWidth = trackRef.current.clientWidth;
      trackRef.current.scrollTo({ left: bounded * cardWidth, behavior: 'smooth' });
    }
  };

  const handleTrackScroll = () => {
    if (!trackRef.current || reviews.length === 0) return;
    const width = trackRef.current.clientWidth || 1;
    const idx = Math.round(trackRef.current.scrollLeft / width);
    if (idx !== activeIndex && idx >= 0 && idx < reviews.length) {
      setActiveIndex(idx);
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Please choose an image under 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userName.trim() || !comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          userName: userName.trim(),
          userLocation: userLocation.trim() || 'Verified Buyer, India',
          rating,
          title: title.trim() || 'Loved the quality!',
          comment: comment.trim(),
          userPhoto: photoPreview || '',
        }),
      });
      if (res.ok) {
        setSubmitMsg('Thank you! Your review is live.');
        setUserName('');
        setUserLocation('');
        setTitle('');
        setComment('');
        setPhotoPreview('');
        setRating(5);
        await loadReviews();
        setTimeout(() => {
          setShowWriteForm(false);
          setSubmitMsg('');
        }, 1200);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[105] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-[460px] max-h-[90dvh] bg-[#14040D] border-t-2 sm:border-2 border-[#C9305C]/70 rounded-t-3xl sm:rounded-3xl shadow-[0_0_40px_rgba(201,48,92,0.3)] flex flex-col overflow-hidden text-white">
        {/* Top Modal Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-3 bg-black/40">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={product.mainImage || product.images?.[0]}
              alt={product.name}
              className="w-11 h-14 rounded-xl object-cover border border-white/20 flex-shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[10px] font-extrabold">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{product.rating || 4.9}</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                  • {reviews.length} Reviews
                </span>
              </div>
              <h3 className="font-serif-editorial text-sm font-bold text-white truncate mt-1">
                {product.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer flex-shrink-0"
            aria-label="Close reviews popup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action & Forward/Backward Controls Bar */}
        <div className="px-4 py-2.5 bg-white/[0.03] border-b border-white/10 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowWriteForm(!showWriteForm)}
            className="px-3 py-1.5 rounded-lg bg-[#C9305C] hover:bg-[#b0224d] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{showWriteForm ? 'Back to Reviews' : 'Write a Review'}</span>
          </button>

          {!showWriteForm && reviews.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-white/60">
                {activeIndex + 1} / {reviews.length}
              </span>
              <button
                type="button"
                disabled={activeIndex <= 0}
                onClick={() => scrollToReviewIndex(activeIndex - 1)}
                className="w-8 h-8 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-30 cursor-pointer"
                aria-label="Previous review"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={activeIndex >= reviews.length - 1}
                onClick={() => scrollToReviewIndex(activeIndex + 1)}
                className="w-8 h-8 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-30 cursor-pointer"
                aria-label="Next review"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Popup Body: Write Form OR Scrollable Highlighted Rectangular Review Cards */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 no-scrollbar">
          {showWriteForm ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              {submitMsg && (
                <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
                  {submitMsg}
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-white/70 block mb-1">
                  Your Rating *
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((st) => (
                    <button
                      type="button"
                      key={st}
                      onClick={() => setRating(st)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          st <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-white/25'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Your Name *"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-white/40 outline-none focus:border-[#C9305C]"
                />
                <input
                  type="text"
                  placeholder="City (e.g. Bengaluru)"
                  value={userLocation}
                  onChange={(e) => setUserLocation(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-white/40 outline-none focus:border-[#C9305C]"
                />
              </div>

              <input
                type="text"
                placeholder="Headline (e.g. Superb silk finish!)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-white/40 outline-none focus:border-[#C9305C]"
              />

              <textarea
                rows={3}
                required
                placeholder="Share your experience with fabric, fit & look..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-white/40 outline-none focus:border-[#C9305C]"
              />

              <div className="flex items-center gap-3">
                <label className="px-3.5 py-2 rounded-xl border border-dashed border-white/30 bg-white/5 hover:bg-white/10 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                  <Camera className="w-4 h-4 text-[#C9305C]" />
                  <span>Add Photo</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {photoPreview && (
                  <img src={photoPreview} alt="Preview" className="w-10 h-12 rounded-lg object-cover border border-white/25" />
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#C9305C] hover:bg-[#b0224d] text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          ) : reviews.length === 0 ? (
            <div className="py-12 text-center text-white/60 text-xs">
              No reviews visible yet. Be the first to review!
            </div>
          ) : (
            <div className="space-y-3">
              {/* Left / Right Scrollable Carousel Track */}
              <div
                ref={trackRef}
                onScroll={handleTrackScroll}
                className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar gap-3"
              >
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="w-full min-w-full flex-shrink-0 snap-center rounded-2xl border-2 border-[#C9305C] bg-gradient-to-br from-[#260917] via-[#19050F] to-[#120309] p-4 sm:p-5 shadow-[0_0_24px_rgba(201,48,92,0.22)] ring-1 ring-white/10 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {[...Array(rev.rating || 5)].map((_, sIdx) => (
                            <Star key={sIdx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Verified Buyer</span>
                        </span>
                      </div>

                      <h4 className="font-serif-editorial text-base font-bold text-[#F8E7D8]">
                        {rev.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>

                      {rev.userPhoto && (
                        <div className="pt-1">
                          <img
                            src={rev.userPhoto}
                            alt={rev.userName}
                            className="w-24 h-28 rounded-xl object-cover border-2 border-white/25 shadow-md"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-white">{rev.userName}</div>
                        <div className="text-[10.5px] text-white/60">{rev.userLocation}</div>
                      </div>
                      <span className="text-[10.5px] text-white/50 font-mono">{rev.date}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dots Strip + Quick Step Indicator */}
              {reviews.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 pt-1">
                  {reviews.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => scrollToReviewIndex(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex ? 'w-5 bg-[#C9305C]' : 'w-1.5 bg-white/30'
                      }`}
                      aria-label={`Review ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

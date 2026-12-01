'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  CheckCircle2,
  Camera,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Upload,
  MessageSquare,
  ThumbsUp,
} from 'lucide-react';
import initialReviews from '@/data/reviews.json';
import ReviewPopupModal from '@/components/ReviewPopupModal';

export default function CustomerReviews({ productId, productName, initialRating = 4.9, initialCount = 420 }) {
  const [reviews, setReviews] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activePhotoModal, setActivePhotoModal] = useState(null);

  // Form State
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState('');
  const [userLocation, setUserLocation] = useState('');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const carouselRef = useRef(null);

  // Load reviews for this product (excluding hidden)
  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/reviews?productId=${productId}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const visible = Array.isArray(data) ? data.filter((r) => !r.hidden) : [];
        if (visible.length > 0) {
          setReviews(visible);
        } else {
          const fallback = initialReviews.filter((r) => !r.hidden && r.productId === productId);
          setReviews(fallback.length > 0 ? fallback : initialReviews.filter((r) => !r.hidden).slice(0, 4));
        }
      }
    } catch (e) {
      const fallback = initialReviews.filter((r) => !r.hidden && r.productId === productId);
      setReviews(fallback.length > 0 ? fallback : initialReviews.filter((r) => !r.hidden).slice(0, 4));
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  // Handle Photo File Upload from device
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Please choose an image under 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Review Form
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!userName.trim() || !comment.trim()) {
      alert('Please fill out your name and review');
      return;
    }

    setSubmitting(true);
    const newRevPayload = {
      productId,
      userName: userName.trim(),
      userLocation: userLocation.trim() || 'Verified Buyer, India',
      rating,
      title: title.trim() || 'Loved the quality!',
      comment: comment.trim(),
      userPhoto: photoPreview || '',
    };

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRevPayload),
      });

      if (res.ok) {
        setSubmitSuccess(true);
        setTimeout(() => {
          setIsFormOpen(false);
          setSubmitSuccess(false);
          setUserName('');
          setUserLocation('');
          setTitle('');
          setComment('');
          setPhotoPreview('');
          setRating(5);
          fetchReviews();
        }, 1800);
      }
    } catch (err) {
      console.error(err);
      alert('Error submitting review');
    } finally {
      setSubmitting(false);
    }
  };

  // Carousel navigation
  const scroll = (direction) => {
    if (carouselRef.current) {
      const amount = direction === 'left' ? -320 : 320;
      carouselRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  return (
    <section id="reviews-section" className="py-12 sm:py-16 border-t border-gray-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Rating Summary Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 border-b border-gray-100 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-accent">
                VERIFIED CUSTOMER EXPERIENCES
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 uppercase tracking-tight">
              Customer Reviews ({reviews.length > 0 ? reviews.length : initialCount})
            </h2>

            {/* Stars row */}
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-400 stroke-amber-400" />
                ))}
              </div>
              <span className="text-base font-extrabold text-gray-900 font-mono">
                {initialRating} out of 5
              </span>
              <span className="text-xs text-gray-400">
                (Based on {initialCount}+ verified purchases)
              </span>
            </div>
          </div>

          {/* Open Popup & Write a review buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPopupOpen(true)}
              className="px-5 py-3 rounded-xl border-2 border-[#C9305C] bg-rose-50 hover:bg-rose-100 text-[#C9305C] text-xs font-bold uppercase tracking-wider transition shadow-xs cursor-pointer"
            >
              Open Reviews Popup
            </button>
            <button
              onClick={() => setIsFormOpen(!isFormOpen)}
              className="px-6 py-3 rounded-full bg-brand-dark text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition shadow-md flex items-center gap-2 group cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-brand-accent group-hover:scale-110 transition-transform" />
              <span>{isFormOpen ? 'Cancel Review' : 'Write a Review'}</span>
            </button>
          </div>
        </div>

        {/* Write a Review Collapsible Form */}
        {isFormOpen && (
          <div className="my-8 p-6 sm:p-8 rounded-3xl bg-gray-50 border border-gray-200 shadow-sm animate-fade-in max-w-2xl mx-auto">
            {submitSuccess ? (
              <div className="text-center py-8 space-y-2 text-emerald-800">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold">Review Submitted!</h3>
                <p className="text-xs text-emerald-700">
                  Thank you for sharing your experience with Minisfind.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-900">
                    Write Your Review for {productName}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="p-1 text-gray-400 hover:text-black"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Interactive Star Picker */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Your Rating *
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 text-amber-400 hover:scale-125 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            (hoverRating || rating) >= star
                              ? 'fill-amber-400 stroke-amber-400'
                              : 'stroke-gray-300 fill-transparent'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-gray-700 ml-2 font-mono">
                      {rating} Star{rating > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Priya Sharma"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white outline-none focus:border-brand-dark"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                      City / Location
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Mumbai, MH"
                      value={userLocation}
                      onChange={(e) => setUserLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white outline-none focus:border-brand-dark"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Review Headline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Beautiful fabric & perfect fit with pockets!"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white outline-none focus:border-brand-dark"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Your Review *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe the fabric feel, fit, pockets, color accuracy, and stitching..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white outline-none focus:border-brand-dark"
                  />
                </div>

                {/* Customer Photo Upload */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Add a Photo (Optional)
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-gray-300 hover:border-brand-dark text-xs font-bold text-gray-700 bg-white transition">
                      <Camera className="w-4 h-4 text-brand-accent" />
                      <span>Upload Photo from Device</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>

                    {photoPreview && (
                      <div className="relative w-12 h-14 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 flex-shrink-0">
                        <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotoPreview('')}
                          className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold uppercase text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-brand-dark hover:bg-black text-white text-xs font-bold uppercase tracking-wider shadow-md transition disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Post Review'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Very Simple Carousel of Reviews */}
        <div className="relative mt-8">
          {/* Desktop Arrow Controls */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Recent Verified Experiences
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => scroll('left')}
                className="p-2 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-100 transition shadow-sm"
                aria-label="Previous reviews"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                className="p-2 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-100 transition shadow-sm"
                aria-label="Next reviews"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Carousel Track */}
          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {reviews.map((rev) => (
              <div
                key={rev.id}
                onClick={() => setIsPopupOpen(true)}
                className="w-[290px] sm:w-[350px] flex-shrink-0 snap-start bg-gradient-to-br from-rose-50/40 to-white rounded-2xl p-5 border-2 border-[#C9305C]/65 hover:border-[#C9305C] shadow-[0_4px_18px_rgba(201,48,92,0.10)] hover:shadow-[0_6px_24px_rgba(201,48,92,0.18)] transition-all flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Rating Stars & Date */}
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] text-gray-400">{rev.date}</span>
                  </div>

                  {/* Title & Comment */}
                  <h4 className="text-xs sm:text-sm font-bold text-gray-900 mb-1 line-clamp-1">
                    {rev.title}
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                    &quot;{rev.comment}&quot;
                  </p>
                </div>

                {/* Customer Info & Photo */}
                <div className="pt-4 border-t border-gray-50 flex items-center justify-between mt-4">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-gray-900">{rev.userName}</span>
                      {rev.verified && (
                        <span className="inline-flex items-center text-[10px] text-emerald-600 font-semibold gap-0.5" title="Verified Customer">
                          <CheckCircle2 className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    {rev.userLocation && (
                      <span className="text-[10px] text-gray-400 block">{rev.userLocation}</span>
                    )}
                  </div>

                  {/* Customer Photo Thumbnail */}
                  {rev.userPhoto && (
                    <button
                      onClick={() => setActivePhotoModal(rev.userPhoto)}
                      className="w-10 h-12 rounded-lg overflow-hidden border border-gray-200 hover:scale-105 transition flex-shrink-0 relative group"
                      title="Click to view customer photo"
                    >
                      <img src={rev.userPhoto} alt="Customer photo" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                        <Camera className="w-3 h-3" />
                      </div>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Photo Preview Modal */}
      {activePhotoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-lg w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-2 animate-fade-in">
            <button
              onClick={() => setActivePhotoModal(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black transition"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="aspect-[3/4] w-full rounded-2xl overflow-hidden bg-gray-100">
              <img
                src={activePhotoModal}
                alt="Enlarged Customer Review"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-3 text-center text-xs text-gray-500 font-medium">
              Verified Customer Image Upload
            </div>
          </div>
        </div>
      )}
      {/* Review Popup Modal */}
      <ReviewPopupModal
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        product={{ id: productId, name: productName, rating: initialRating }}
      />
    </section>
  );
}

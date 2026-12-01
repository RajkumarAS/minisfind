'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, Tag } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CartDrawer() {
  const router = useRouter();
  const {
    cart,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    subtotal,
    totalItems,
    freeShippingThreshold,
    freeShippingRemaining,
    freeShippingProgress,
  } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [appliedCouponName, setAppliedCouponName] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    const code = couponCode.trim().toUpperCase();

    if (code === 'MINIS10') {
      const discountVal = Math.round(subtotal * 0.1);
      setAppliedDiscount(discountVal);
      setAppliedCouponName('MINIS10');
      setCouponSuccess('10% discount applied!');
    } else if (code === 'FIRST100') {
      setAppliedDiscount(100);
      setAppliedCouponName('FIRST100');
      setCouponSuccess('₹100 flat discount applied!');
    } else if (code === 'LIBAS200') {
      setAppliedDiscount(200);
      setAppliedCouponName('LIBAS200');
      setCouponSuccess('₹200 VIP discount applied!');
    } else {
      setAppliedCouponName('');
      setAppliedDiscount(0);
      setCouponError('Invalid coupon. Try MINIS10, FIRST100, or LIBAS200');
    }
  };

  const finalTotal = Math.max(0, subtotal - appliedDiscount);

  const handleGoToCheckout = () => {
    try {
      if (appliedCouponName) {
        localStorage.setItem('minisfind_checkout_coupon', appliedCouponName);
      } else {
        localStorage.removeItem('minisfind_checkout_coupon');
      }
    } catch {}
    closeCart();
    router.push('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Clean Slide-out Shopping Bag */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-gray-900" />
              <h2 className="text-base font-bold text-gray-900">
                Shopping Bag ({totalItems})
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="p-1.5 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100 transition cursor-pointer"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="px-5 py-3.5 bg-gray-50 border-b border-gray-100">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              {freeShippingRemaining > 0 ? (
                <span className="text-gray-700">
                  Add <strong className="text-brand-accent">₹{freeShippingRemaining}</strong> more for{' '}
                  <strong className="text-emerald-600">FREE Shipping</strong>
                </span>
              ) : (
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  🎉 You unlocked FREE Shipping!
                </span>
              )}
              <span className="text-gray-400 font-mono text-[11px]">{freeShippingProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  freeShippingRemaining === 0 ? 'bg-emerald-500' : 'bg-brand-accent'
                }`}
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-1">Your bag is empty</h3>
                <p className="text-xs text-gray-500 max-w-xs mb-6">
                  Explore our handcrafted Anarkalis, 3-piece Chanderi suit sets, and silk sarees.
                </p>
                <button
                  onClick={closeCart}
                  className="px-6 py-3 bg-brand-dark text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-black transition shadow cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3.5 p-3 rounded-xl border border-gray-100 hover:border-gray-200 transition bg-white"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="relative w-20 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-xs font-bold text-gray-900 hover:text-brand-accent line-clamp-2 transition"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.key)}
                          className="text-gray-400 hover:text-red-500 transition p-0.5 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold">
                          Size: {item.size}
                        </span>
                        {item.color && (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-medium truncate max-w-[120px]">
                            {item.color}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="px-2 py-1 text-gray-500 hover:bg-gray-100 transition cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 py-1 text-xs font-bold text-gray-900 min-w-[24px] text-center font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="px-2 py-1 text-gray-500 hover:bg-gray-100 transition cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-extrabold text-gray-950 font-mono">
                          ₹{item.price * item.quantity}
                        </span>
                        {item.originalPrice && (
                          <span className="block text-[11px] text-gray-400 line-through font-mono">
                            ₹{item.originalPrice * item.quantity}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Clean Footer with CHECKOUT button navigating to GoKwik-style /checkout */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/80 space-y-3.5">
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Coupon code (MINIS10 / LIBAS200)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg uppercase tracking-wider focus:outline-none focus:border-gray-900 bg-white text-gray-900"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-gray-900 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-black transition cursor-pointer"
                >
                  Apply
                </button>
              </form>
              {couponError && <p className="text-[11px] text-red-500 font-medium">{couponError}</p>}
              {couponSuccess && <p className="text-[11px] text-emerald-600 font-medium">{couponSuccess}</p>}

              <div className="space-y-1.5 text-xs text-gray-600 pt-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono font-bold text-gray-900">₹{subtotal}</span>
                </div>
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({appliedCouponName})</span>
                    <span className="font-mono">-₹{appliedDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-emerald-600">
                    {freeShippingRemaining === 0 ? 'FREE' : 'Free Prepaid'}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-gray-950 pt-2 border-t border-gray-200">
                  <span>Estimated Total</span>
                  <span className="font-mono text-base">₹{finalTotal}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoToCheckout}
                className="w-full py-3.5 px-4 rounded-xl bg-[#C9305C] hover:bg-[#b0224d] text-white font-bold text-xs uppercase tracking-widest transition flex items-center justify-center gap-2 shadow-lg shadow-[#C9305C]/25 group cursor-pointer"
              >
                <span>CHECKOUT • ₹{finalTotal}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>100% Secured Kwik Checkout • UPI &amp; Cards</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

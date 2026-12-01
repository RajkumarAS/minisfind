'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Lock,
  ShoppingCart,
  Tag,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Wallet,
  Building2,
  Smartphone,
  User,
  LogOut,
  Plus,
  Minus,
  Sparkles,
  X,
  QrCode,
  Copy,
  Check,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';

const AVAILABLE_COUPONS = [
  { code: 'LIBAS200', title: 'Flat ₹200 OFF', desc: 'VIP WhatsApp Festive Discount on your order' },
  { code: 'MINIS10', title: 'Flat 10% OFF', desc: 'Extra 10% instant discount on cart subtotal' },
  { code: 'FIRST100', title: 'Flat ₹100 OFF', desc: 'Welcome offer for first-time shoppers' },
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function KwikCheckoutPage() {
  const { cart, subtotal, totalItems, updateQuantity, clearCart } = useCart();

  // Order summary & coupons
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [showCouponsModal, setShowCouponsModal] = useState(false);

  // Auth / Login Step (GoKwik flow)
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [guestContinued, setGuestContinued] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpStep, setOtpStep] = useState('phone'); // 'phone' | 'otp'
  const [otpHint, setOtpHint] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(true);

  // Delivery details
  const [editingAddress, setEditingAddress] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  // Payment & Completion states
  const [upiId, setUpiId] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [upiIdCopied, setUpiIdCopied] = useState(false);
  const [upiLaunchStatus, setUpiLaunchStatus] = useState('');
  const [showQrModal, setShowQrModal] = useState(true);
  const [razorpayLive, setRazorpayLive] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [sandboxOrder, setSandboxOrder] = useState(null);
  const [pendingUpiOrder, setPendingUpiOrder] = useState(null); // { orderId, totalAmount, rejected?: boolean }
  const [paymentJustConfirmed, setPaymentJustConfirmed] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [clubPointsBalance, setClubPointsBalance] = useState(0);
  const [useClubPoints, setUseClubPoints] = useState(false);

  // Compute MRP savings across items
  const totalMrp = cart.reduce(
    (sum, item) => sum + (Number(item.originalPrice) || Number(item.price) || 0) * item.quantity,
    0
  );
  const catalogSavings = Math.max(0, totalMrp - subtotal);
  const clubPointsDiscount = useClubPoints
    ? Math.min(clubPointsBalance, Math.max(0, subtotal - appliedDiscount - 1))
    : 0;
  const totalSavings = catalogSavings + appliedDiscount + clubPointsDiscount;
  const finalTotal = Math.max(0, subtotal - appliedDiscount - clubPointsDiscount);

  const applyCouponByCode = (rawCode, currentSubtotal = subtotal) => {
    const code = String(rawCode || '').trim().toUpperCase();
    setCouponError('');
    if (!code) {
      setAppliedCoupon('');
      setAppliedDiscount(0);
      return;
    }
    if (code === 'MINIS10') {
      setAppliedCoupon('MINIS10');
      setAppliedDiscount(Math.round(currentSubtotal * 0.1));
      setCouponInput('MINIS10');
    } else if (code === 'FIRST100') {
      setAppliedCoupon('FIRST100');
      setAppliedDiscount(Math.min(100, currentSubtotal));
      setCouponInput('FIRST100');
    } else if (code === 'LIBAS200') {
      setAppliedCoupon('LIBAS200');
      setAppliedDiscount(Math.min(200, currentSubtotal));
      setCouponInput('LIBAS200');
    } else {
      setCouponError('Invalid coupon. Try LIBAS200, MINIS10, or FIRST100');
    }
  };

  // Hydrate saved user, coupon & address from localStorage
  useEffect(() => {
    try {
      const savedCoupon = localStorage.getItem('minisfind_checkout_coupon');
      if (savedCoupon) {
        applyCouponByCode(savedCoupon, subtotal);
      }
      const userRaw = localStorage.getItem('minisfind_user');
      if (userRaw) {
        const u = JSON.parse(userRaw);
        setLoggedInUser(u);
        if (u.phone) setPhoneInput(u.phone.replace(/\D/g, '').slice(-10));
        if (u.name) setFullName(u.name);
      }
      const savedName = localStorage.getItem('minisfind_customer_name');
      const savedPhone = localStorage.getItem('minisfind_customer_phone');
      const savedEmail = localStorage.getItem('minisfind_customer_email');
      const savedAddrObj = localStorage.getItem('minisfind_customer_address_obj');

      if (!userRaw && savedPhone) setPhoneInput(savedPhone.replace(/\D/g, '').slice(-10));
      if (!userRaw && savedName) setFullName(savedName);
      if (savedEmail) setEmail(savedEmail);

      if (savedAddrObj) {
        const parsed = JSON.parse(savedAddrObj);
        if (parsed.fullName) setFullName(parsed.fullName);
        if (parsed.addressLine) setAddressLine(parsed.addressLine);
        if (parsed.city) setCity(parsed.city);
        if (parsed.stateName) setStateName(parsed.stateName);
        if (parsed.pincode) setPincode(parsed.pincode);
      } else {
        setEditingAddress(true);
      }
    } catch {
      setEditingAddress(true);
    }
  }, [subtotal]);

  const hasValidAddress =
    fullName.trim().length >= 2 &&
    addressLine.trim().length >= 5 &&
    pincode.replace(/\D/g, '').length === 6;

  const formattedFullAddress = [addressLine, city, stateName, pincode]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');

  const isStepReadyForPayment = Boolean(loggedInUser || guestContinued);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    setOtpHint('');
    const digits = phoneInput.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) {
      setOtpError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setOtpLoading(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', phone: digits, name: fullName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || 'Could not send OTP.');
      } else {
        setOtpStep('otp');
        setOtpHint(data.message || `OTP sent to +91 ${digits}`);
      }
    } catch {
      setOtpError('Network error sending OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    const digits = phoneInput.replace(/\D/g, '').slice(-10);
    setOtpLoading(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          phone: digits,
          otp: otpInput.trim(),
          name: fullName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || 'Invalid OTP code.');
      } else if (data.user) {
        setLoggedInUser(data.user);
        if (!fullName && data.user.name) setFullName(data.user.name);
        try {
          localStorage.setItem('minisfind_user', JSON.stringify(data.user));
        } catch {}
        setOtpStep('phone');
        setOtpInput('');
      }
    } catch {
      setOtpError('Verification failed. Please retry.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    setPaymentError('');
    if (!fullName.trim()) {
      setPaymentError('Please enter recipient full name.');
      return;
    }
    if (phoneInput.replace(/\D/g, '').length < 10) {
      setPaymentError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (addressLine.trim().length < 5 || pincode.replace(/\D/g, '').length !== 6) {
      setPaymentError('Please enter your street address and 6-digit pincode.');
      return;
    }
    try {
      localStorage.setItem('minisfind_customer_name', fullName.trim());
      localStorage.setItem('minisfind_customer_phone', `+91 ${phoneInput.replace(/\D/g, '').slice(-10)}`);
      localStorage.setItem('minisfind_customer_email', email.trim());
      localStorage.setItem(
        'minisfind_customer_address_obj',
        JSON.stringify({
          fullName: fullName.trim(),
          addressLine: addressLine.trim(),
          city: city.trim(),
          stateName: stateName.trim(),
          pincode: pincode.replace(/\D/g, '').slice(0, 6),
        })
      );
      localStorage.setItem('minisfind_customer_address', formattedFullAddress);
    } catch {}
    setEditingAddress(false);

    // Sync customer lead silently
    fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fullName.trim(),
        phone: `+91 ${phoneInput.replace(/\D/g, '').slice(-10)}`,
        email: email.trim(),
        city: city.trim() || 'India',
        hasAbandonedCart: cart.length > 0,
        cartItems: cart,
        cartTotal: finalTotal,
        source: 'Kwik Checkout Address',
      }),
    }).catch(() => {});
  };

  const completeVerifiedPayment = async (payload) => {
    const verifyRes = await fetch('/api/payment/razorpay/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const verifyData = await verifyRes.json();
    if (verifyRes.ok && verifyData.order) {
      setSandboxOrder(null);
      setConfirmedOrder(verifyData.order);
      clearCart();
      try {
        localStorage.removeItem('minisfind_checkout_coupon');
      } catch {}
      return true;
    }
    setPaymentError(verifyData.error || 'Payment verification failed.');
    return false;
  };

  // Check Razorpay config status & poll pending UPI QR confirmation
  useEffect(() => {
    fetch('/api/payment/razorpay/order')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.configured) setRazorpayLive(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const digits = phoneInput.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) {
      setClubPointsBalance(0);
      setUseClubPoints(false);
      return;
    }
    fetch(`/api/club?phone=${encodeURIComponent(digits)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setClubPointsBalance(Number(d?.balance) || 0);
      })
      .catch(() => {});
  }, [phoneInput]);

  useEffect(() => {
    if (!pendingUpiOrder?.orderId || pendingUpiOrder.rejected) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/payment/upi-qr?orderId=${encodeURIComponent(pendingUpiOrder.orderId)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (data.confirmed && data.order) {
          clearInterval(interval);
          setPaymentJustConfirmed(true);
          clearCart();
          try {
            localStorage.removeItem('minisfind_checkout_coupon');
          } catch {}
          setTimeout(() => {
            setPendingUpiOrder(null);
            setPaymentJustConfirmed(false);
            setConfirmedOrder(data.order);
          }, 1200);
        } else if (data.rejected) {
          clearInterval(interval);
          setPendingUpiOrder((prev) => (prev ? { ...prev, rejected: true } : null));
        }
      } catch {}
    }, 2500);
    return () => clearInterval(interval);
  }, [pendingUpiOrder?.orderId, pendingUpiOrder?.rejected]);

  // Direct UPI QR submission -> awaits owner confirmation in /admin
  const handleSubmitDirectUpiPayment = async () => {
    setPaymentError('');
    if (cart.length === 0) return;

    const digits = phoneInput.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10 || !hasValidAddress) {
      setEditingAddress(true);
      setPaymentError('Please complete your Delivery Address and 6-digit Pincode first.');
      return;
    }

    setPaying(true);
    try {
      const res = await fetch('/api/payment/upi-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          couponCode: appliedCoupon,
          useClubPoints,
          customerName: fullName.trim(),
          customerPhone: `+91 ${digits}`,
          customerEmail: email.trim(),
          shippingAddress: formattedFullAddress,
          utrNumber: utrNumber.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPaymentError(data.error || 'Could not submit UPI payment.');
      } else {
        setPendingUpiOrder({
          orderId: data.orderId,
          totalAmount: data.totalAmount,
          rejected: false,
        });
      }
    } catch {
      setPaymentError('Network error submitting payment.');
    } finally {
      setPaying(false);
    }
  };

  // Copy UPI ID first & open GPay -> PhonePe -> CRED -> Paytm app home (avoids NPCI personal-UPI ?pa= security decline)
  const openUpiAppWithPriority = async (specificApp = null) => {
    if (typeof window === 'undefined') return;
    setUpiLaunchStatus('');
    try {
      await navigator.clipboard.writeText('priyayamini14@okicici');
      setUpiIdCopied(true);
      setTimeout(() => setUpiIdCopied(false), 3000);
    } catch {}

    // Notice: NPCI blocks browser intent URLs carrying ?pa= for personal (@okicici) handles.
    // Launching the app scheme cleanly + copying priyayamini14@okicici lets shoppers paste UPI ID or upload saved QR with zero security block.
    const schemeMap = {
      'G Pay': { name: 'Google Pay', url: 'tez://' },
      'PhonePe': { name: 'PhonePe', url: 'phonepe://' },
      'CRED': { name: 'CRED', url: 'credpay://' },
      'Paytm': { name: 'Paytm', url: 'paytmmp://' },
    };

    const priorityQueue = specificApp && schemeMap[specificApp]
      ? [schemeMap[specificApp]]
      : [schemeMap['G Pay'], schemeMap['PhonePe'], schemeMap['CRED'], schemeMap['Paytm']];

    let stepIndex = 0;
    let timerId = null;
    let switchedAway = false;

    const cleanup = () => {
      switchedAway = true;
      if (timerId) clearTimeout(timerId);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('blur', onHide);
    };

    const onHide = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        cleanup();
      } else {
        switchedAway = true;
        if (timerId) clearTimeout(timerId);
      }
    };

    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('blur', onHide);

    const tryNext = () => {
      if (switchedAway || stepIndex >= priorityQueue.length) {
        if (!switchedAway && stepIndex >= priorityQueue.length) {
          cleanup();
          setUpiLaunchStatus(
            'UPI ID priyayamini14@okicici copied! Open GPay / PhonePe / CRED or scan/upload the QR code above.'
          );
        }
        return;
      }

      const target = priorityQueue[stepIndex];
      setUpiLaunchStatus(`Copied UPI ID • Opening ${target.name}...`);
      window.location.href = target.url;
      stepIndex += 1;

      if (stepIndex < priorityQueue.length) {
        timerId = setTimeout(() => {
          if (!switchedAway && !document.hidden) {
            tryNext();
          }
        }, 1250);
      } else {
        timerId = setTimeout(() => {
          if (!switchedAway && !document.hidden) {
            cleanup();
            setUpiLaunchStatus(
              `UPI ID priyayamini14@okicici copied! Paste in ${target.name} or scan the QR above to pay ₹${finalTotal}.`
            );
          }
        }, 1600);
      }
    };

    tryNext();
  };

  // Start Prepaid Razorpay Flow (or Direct UPI App Launch when Razorpay is on hold)
  const startRazorpayCheckout = async (preferredMethodLabel = 'Prepaid') => {
    setPaymentError('');
    if (cart.length === 0) return;

    const digits = phoneInput.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10 || !hasValidAddress) {
      setEditingAddress(true);
      setPaymentError('Please complete your Delivery Address and 6-digit Pincode first.');
      return;
    }

    if (!razorpayLive) {
      setShowQrModal(true);
      if (preferredMethodLabel.includes('G Pay')) openUpiAppWithPriority('G Pay');
      else if (preferredMethodLabel.includes('PhonePe')) openUpiAppWithPriority('PhonePe');
      else if (preferredMethodLabel.includes('CRED')) openUpiAppWithPriority('CRED');
      else if (preferredMethodLabel.includes('Paytm')) openUpiAppWithPriority('Paytm');
      else openUpiAppWithPriority(null);
      return;
    }

    setPaying(true);
    try {
      const res = await fetch('/api/payment/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          couponCode: appliedCoupon,
          useClubPoints,
          customerName: fullName.trim(),
          customerPhone: `+91 ${digits}`,
          customerEmail: email.trim(),
          shippingAddress: formattedFullAddress,
          preferredMethod: preferredMethodLabel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPaymentError(data.error || 'Unable to start Razorpay checkout.');
        setPaying(false);
        return;
      }

      if (data.mode === 'razorpay_test_unconfigured') {
        setSandboxOrder({ ...data, methodLabel: preferredMethodLabel });
        setPaying(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setPaymentError('Could not load Razorpay gateway. Check internet connectivity.');
        setPaying(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: "Mini's Find",
        description: `${preferredMethodLabel} Order (${totalItems} item${totalItems === 1 ? '' : 's'})`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: fullName.trim(),
          contact: digits,
          email: email.trim(),
        },
        theme: { color: '#FC6295' },
        handler: async function (response) {
          setPaying(true);
          await completeVerifiedPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          setPaying(false);
        },
        modal: {
          ondismiss: function () {
            setPaying(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        setPaymentError(response?.error?.description || 'Payment failed. Please try again.');
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      console.error('Razorpay start error:', err);
      setPaymentError('Connection error starting payment.');
      setPaying(false);
    }
  };

  // Waiting for Admin UPI Payment Confirmation Screen (Auto-updates live!)
  if (pendingUpiOrder) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] py-8 px-4 flex items-center justify-center">
        <div className="w-full max-w-[440px] bg-white rounded-3xl border border-gray-200 shadow-xl p-6 sm:p-8 text-center space-y-5">
          {paymentJustConfirmed ? (
            <>
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h1 className="text-2xl font-extrabold text-emerald-700">Payment Received!</h1>
              <p className="text-xs text-gray-600">Placing your order and generating tracking...</p>
            </>
          ) : pendingUpiOrder.rejected ? (
            <>
              <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-9 h-9" />
              </div>
              <h1 className="text-xl font-extrabold text-[#786762]">Payment Not Received Yet</h1>
              <p className="text-xs text-gray-600 leading-relaxed">
                We could not verify your ₹{pendingUpiOrder.totalAmount} UPI transfer for order{' '}
                <strong className="font-mono">{pendingUpiOrder.orderId}</strong>. Please scan the QR code again or retry.
              </p>
              <button
                type="button"
                onClick={() => setPendingUpiOrder(null)}
                className="w-full py-3 rounded-xl bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Retry UPI Payment
              </button>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8 animate-pulse" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  Verifying Payment
                </span>
                <h1 className="text-xl font-extrabold text-[#786762] mt-3">
                  Waiting for Store Confirmation
                </h1>
                <p className="text-xs text-gray-500 mt-1">
                  Order Ref: <strong className="font-mono text-gray-900">{pendingUpiOrder.orderId}</strong> • Amount:{' '}
                  <strong className="font-mono text-[#FC6295]">₹{pendingUpiOrder.totalAmount}</strong>
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700 space-y-2">
                <div className="flex items-center justify-center gap-2 font-bold text-gray-900">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#FC6295]" />
                  <span>Auto-checking live confirmation...</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Please stay on this page. As soon as our team confirms receipt in{' '}
                  <strong className="font-mono">priyayamini14@okicici</strong>, this page will automatically confirm &ldquo;Payment Received&rdquo; and place your order.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Order Confirmed Screen
  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] py-8 px-4 flex items-center justify-center">
        <div className="w-full max-w-[440px] bg-white rounded-3xl border border-gray-200 shadow-xl p-6 sm:p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Payment Successful
            </span>
            <h1 className="text-2xl font-extrabold text-[#786762] mt-3">
              Thank You, {confirmedOrder.customerName}!
            </h1>
            <p className="text-xs text-gray-500 mt-1 font-mono">
              Order ID: <strong className="text-gray-900">{confirmedOrder.id}</strong>
            </p>
            {confirmedOrder.razorpayPaymentId && (
              <p className="text-[11px] text-emerald-700 font-mono mt-0.5">
                Razorpay Ref: <strong>{confirmedOrder.razorpayPaymentId}</strong>
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-left text-xs text-emerald-900 space-y-1.5">
            <div className="font-bold flex items-center justify-between">
              <span>WhatsApp Order Confirmation Sent</span>
              <span className="font-mono text-emerald-700">₹{confirmedOrder.totalAmount} Paid</span>
            </div>
            <p className="text-[11px] text-emerald-800">
              Delivering to: <strong>{confirmedOrder.shippingAddress}</strong>
            </p>
            <p className="text-[11px] text-emerald-700 font-mono pt-1 border-t border-emerald-200/60">
              Courier: {confirmedOrder.courier} • {confirmedOrder.trackingNumber}
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <Link
              href="/track-order"
              className="w-full py-3 rounded-xl bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center transition"
            >
              Track Shipment
            </Link>
            <Link
              href="/"
              className="w-full py-3 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold uppercase tracking-wider flex items-center justify-center transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#786762]">
      <div className="max-w-[460px] mx-auto min-h-screen bg-[#FAF6F2] flex flex-col shadow-sm">
        {/* Top Kwik Brand Bar */}
        <header className="bg-white px-4 py-3.5 border-b border-gray-200 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-800"
              aria-label="Back to store"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div className="border border-gray-200 px-2.5 py-1 rounded-md bg-white">
              <span className="font-extrabold tracking-[0.18em] text-xs uppercase text-[#786762]">
                MINI&apos;S FIND
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-600">
            <span>100% Secured Payment</span>
            <Lock className="w-3.5 h-3.5 text-gray-500" />
          </div>
        </header>

        {/* Top Highlight Strip (Matches GoKwik reference) */}
        <div
          className={`px-4 py-2 text-center text-xs font-bold text-white ${
            isStepReadyForPayment
              ? 'bg-gradient-to-r from-[#FC6295] to-[#FC6295]'
              : 'bg-gray-950'
          }`}
        >
          {isStepReadyForPayment
            ? 'Prepaid Express Dispatch • 100% Insured Orders'
            : 'Extra Discount Available with Prepaid Coupons'}
        </div>

        {/* Empty Cart State */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400">
              <ShoppingCart className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-extrabold text-gray-900">Your shopping bag is empty</h2>
            <p className="text-xs text-gray-500">Add kurtis, sarees, or accessories to proceed to checkout.</p>
            <Link
              href="/"
              className="px-6 py-3 rounded-xl bg-[#FC6295] text-white text-xs font-bold uppercase tracking-wider"
            >
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="flex-1 p-3.5 space-y-3.5 pb-10">
            {/* 1. EXPANDABLE ORDER SUMMARY CARD */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
              <button
                type="button"
                onClick={() => setSummaryOpen(!summaryOpen)}
                className="w-full p-3.5 flex items-center justify-between text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-4 h-4 text-gray-700" />
                  <div>
                    <div className="text-xs font-bold text-gray-900">Order Summary</div>
                    {totalSavings > 0 && (
                      <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ₹{totalSavings} saved so far
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="text-[11px] text-gray-500 block">
                      {totalItems} item{totalItems === 1 ? '' : 's'}
                    </span>
                    <div className="flex items-baseline gap-1.5 font-mono">
                      {totalMrp > finalTotal && (
                        <span className="text-[11px] text-gray-400 line-through">₹{totalMrp}</span>
                      )}
                      <span className="text-sm font-extrabold text-[#786762]">₹{finalTotal}</span>
                    </div>
                  </div>
                  {summaryOpen ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </div>
              </button>

              {summaryOpen && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-gray-100 space-y-2.5 bg-gray-50/50">
                  {cart.map((item) => (
                    <div key={item.key} className="flex items-center gap-3 bg-white p-2 rounded-xl border border-gray-100">
                      <img src={item.image} alt={item.name} className="w-12 h-14 rounded-lg object-cover bg-gray-100" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">{item.name}</p>
                        <p className="text-[10px] text-gray-500">
                          Size: {item.size} {item.color ? `• ${item.color}` : ''}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <div className="flex items-center border border-gray-200 rounded-md">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="px-1.5 py-0.5 text-gray-600 cursor-pointer"
                            >
                              <Minus className="w-2.5 h-2.5" />
                            </button>
                            <span className="px-2 text-[11px] font-mono font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="px-1.5 py-0.5 text-gray-600 cursor-pointer"
                            >
                              <Plus className="w-2.5 h-2.5" />
                            </button>
                          </div>
                          <span className="text-xs font-extrabold font-mono text-[#786762]">
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. COUPON CODE & AVAILABLE OFFERS CARD */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-3.5 space-y-2.5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyCouponByCode(couponInput);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 text-xs uppercase tracking-wider outline-none focus:border-gray-900 bg-white"
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon('');
                      setAppliedDiscount(0);
                      setCouponInput('');
                    }}
                    className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-bold text-rose-600 cursor-pointer"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                )}
              </form>

              {couponError && <p className="text-[11px] text-rose-600 font-semibold">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-[11px] text-emerald-600 font-bold">
                  ✓ Coupon {appliedCoupon} applied — saving ₹{appliedDiscount}!
                </p>
              )}

              <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-gray-800">
                  <Tag className="w-3.5 h-3.5 text-gray-500" />
                  <span>{AVAILABLE_COUPONS.length} coupons available</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCouponsModal(true)}
                  className="font-bold text-gray-900 hover:text-[#FC6295] cursor-pointer"
                >
                  View All
                </button>
              </div>
            </div>

            {/* 2B. MINISFIND CLUB POINTS (REDEEM & EARN +20 POINTS) */}
            <div className="bg-[#FFF5F8] rounded-2xl border border-[#FC6295]/40 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#786762] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FC6295]" />
                  <span>MinisFind Club Points</span>
                </span>
                <span className="text-[10.5px] font-bold bg-[#FC6295] text-white px-2 py-0.5">
                  EARN +20 PTS (45d Valid)
                </span>
              </div>
              {clubPointsBalance > 0 ? (
                <label className="flex items-center justify-between pt-1 cursor-pointer select-none">
                  <span className="text-xs text-[#786762]">
                    Redeem <strong>{clubPointsBalance} Club Points</strong> (Save ₹{clubPointsBalance})
                  </span>
                  <input
                    type="checkbox"
                    checked={useClubPoints}
                    onChange={(e) => setUseClubPoints(e.target.checked)}
                    className="w-4 h-4 accent-[#FC6295] rounded"
                  />
                </label>
              ) : (
                <p className="text-[11px] text-[#8B7B75]">
                  Complete this order to earn <strong>+20 Club Points</strong> (valid 45 days for future orders &amp; Luxe access).
                </p>
              )}
            </div>

            {/* 3. GOKWIK STEP 1: MOBILE OTP LOGIN CARD (If not logged in yet) */}
            {!isStepReadyForPayment ? (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                  <div className="bg-[#FDF2D6] px-4 py-2 text-center text-xs font-bold text-[#6E470B]">
                    Login to Unlock Express Checkout
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                      <User className="w-4 h-4 text-gray-600" />
                      <span>Login to continue</span>
                    </div>

                    {otpError && (
                      <p className="text-xs text-rose-600 font-semibold bg-rose-50 px-3 py-2 rounded-xl border border-rose-200">
                        {otpError}
                      </p>
                    )}
                    {otpHint && (
                      <p className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 font-mono">
                        {otpHint}
                      </p>
                    )}

                    {otpStep === 'phone' ? (
                      <form onSubmit={handleSendOtp} className="space-y-3">
                        <div className="flex items-center border border-gray-300 rounded-xl px-3 py-2.5 bg-white focus-within:border-gray-950">
                          <span className="text-xs font-bold text-gray-600 pr-2.5 border-r border-gray-200 font-mono">
                            +91
                          </span>
                          <input
                            type="tel"
                            maxLength={10}
                            inputMode="numeric"
                            value={phoneInput}
                            onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            placeholder="Enter Mobile Number"
                            className="flex-1 pl-3 text-sm font-mono outline-none bg-transparent text-[#786762]"
                          />
                        </div>

                        <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer select-none pt-1">
                          <input
                            type="checkbox"
                            checked={marketingOptIn}
                            onChange={(e) => setMarketingOptIn(e.target.checked)}
                            className="w-4 h-4 rounded accent-gray-950"
                          />
                          <span>Send me order updates &amp; offers - (no spam)</span>
                        </label>

                        <button
                          type="submit"
                          disabled={otpLoading || phoneInput.length < 10}
                          className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
                            phoneInput.length === 10
                              ? 'bg-[#FC6295] hover:bg-[#e14b7d] text-white shadow-md'
                              : 'bg-gray-300 text-white cursor-not-allowed'
                          }`}
                        >
                          {otpLoading ? 'Sending OTP...' : 'Continue'}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifyOtp} className="space-y-3">
                        <input
                          type="text"
                          maxLength={4}
                          inputMode="numeric"
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="Enter 4-digit SMS OTP"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-mono tracking-[0.4em] text-center outline-none focus:border-[#FC6295]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setOtpStep('phone');
                              setOtpHint('');
                              setOtpError('');
                            }}
                            className="px-4 py-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
                          >
                            Change
                          </button>
                          <button
                            type="submit"
                            disabled={otpLoading || otpInput.length < 4}
                            className="flex-1 py-3 rounded-xl bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                          >
                            {otpLoading ? 'Verifying...' : 'Verify OTP & Continue'}
                          </button>
                        </div>
                      </form>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setGuestContinued(true);
                        setEditingAddress(true);
                      }}
                      className="w-full text-center text-[11px] font-semibold text-gray-500 hover:text-gray-900 underline pt-1 cursor-pointer"
                    >
                      Skip OTP &amp; enter delivery details directly →
                    </button>
                  </div>
                </div>

                {/* Trust Footer Icons */}
                <div className="pt-4 text-center space-y-3 text-gray-500">
                  <div className="text-xs font-bold text-gray-700">
                    Trusted by shoppers across India
                  </div>
                  <div className="flex items-center justify-center gap-6 text-[10px]">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-gray-600" /> PCI DSS Certified
                    </span>
                    <span className="flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-gray-600" /> Secured Payments
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-gray-600" /> Verified Store
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* 4. GOKWIK STEP 2: DELIVERY DETAILS + PREPAID RAZORPAY PAYMENT OPTIONS (NO COD) */
              <div className="space-y-4">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500 px-1">
                  DELIVERY DETAILS
                </div>

                {/* Delivery Address Card */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 space-y-3">
                  {!editingAddress && hasValidAddress ? (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <MapPin className="w-4 h-4 text-gray-700 mt-0.5 flex-shrink-0" />
                          <div className="min-w-0 space-y-0.5">
                            <h3 className="text-sm font-extrabold text-[#786762]">
                              Deliver To {fullName}
                            </h3>
                            <p className="text-xs text-gray-600 leading-snug break-words">
                              {formattedFullAddress}
                            </p>
                            <p className="text-[11px] text-gray-500 font-mono">
                              +91 {phoneInput} {email ? `| ${email}` : ''}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEditingAddress(true)}
                          className="px-3 py-1 rounded-lg border border-gray-300 text-xs font-bold text-gray-900 hover:bg-gray-50 cursor-pointer flex-shrink-0"
                        >
                          Change
                        </button>
                      </div>

                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-800">Free Shipping</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                          Free
                        </span>
                      </div>
                    </>
                  ) : (
                    <form onSubmit={handleSaveAddress} className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                          Enter Delivery Address
                        </h3>
                        {hasValidAddress && (
                          <button
                            type="button"
                            onClick={() => setEditingAddress(false)}
                            className="text-xs font-bold text-gray-500 hover:text-gray-900 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Full Name *"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-gray-300 text-xs outline-none focus:border-[#FC6295]"
                        />
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          placeholder="10-digit Mobile *"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-mono outline-none focus:border-[#FC6295]"
                        />
                      </div>

                      <input
                        type="email"
                        placeholder="Email address (for invoice)"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs outline-none focus:border-[#FC6295]"
                      />

                      <input
                        type="text"
                        required
                        placeholder="House No., Building, Street, Area *"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs outline-none focus:border-[#FC6295]"
                      />

                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="City *"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-gray-300 text-xs outline-none focus:border-[#FC6295]"
                        />
                        <input
                          type="text"
                          placeholder="State"
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-gray-300 text-xs outline-none focus:border-[#FC6295]"
                        />
                        <input
                          type="text"
                          required
                          maxLength={6}
                          inputMode="numeric"
                          placeholder="Pincode *"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-mono outline-none focus:border-[#FC6295]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Save &amp; Deliver Here
                      </button>
                    </form>
                  )}
                </div>

                {/* Error Alert */}
                {paymentError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{paymentError}</span>
                  </div>
                )}

                {/* Razorpay Sandbox Prompt (shown only when env keys are missing) */}
                {sandboxOrder && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5 text-xs text-amber-950 shadow-sm">
                    <div className="flex items-center justify-between">
                      <strong className="font-bold">Razorpay Sandbox Test Mode ({sandboxOrder.methodLabel})</strong>
                      <button
                        type="button"
                        onClick={() => setSandboxOrder(null)}
                        className="text-amber-700 hover:text-black cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      Add <code className="font-mono">RAZORPAY_KEY_ID</code> &amp;{' '}
                      <code className="font-mono">RAZORPAY_KEY_SECRET</code> in{' '}
                      <code className="font-mono">.env.local</code> for live payments. Click below to simulate a verified test order &amp; deduct stock.
                    </p>
                    <button
                      type="button"
                      disabled={paying}
                      onClick={async () => {
                        setPaying(true);
                        await completeVerifiedPayment({
                          razorpay_order_id: sandboxOrder.razorpayOrderId,
                          testSimulation: true,
                        });
                        setPaying(false);
                      }}
                      className="w-full py-3 rounded-xl bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                    >
                      {paying ? 'Confirming Order...' : `Complete Test Payment • ₹${sandboxOrder.finalTotal}`}
                    </button>
                  </div>
                )}

                {/* PAYMENT OPTIONS SECTION (Direct UPI QR — NO COD) */}
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500 px-1 pt-1">
                  PAYMENT OPTIONS (DIRECT UPI QR • PREPAID)
                </div>

                {/* DIRECT UPI QR PAYMENT CARD (yamini narasimhan • priyayamini14@okicici) */}
                {showQrModal && (
                  <div className="bg-white rounded-2xl border-2 border-[#FC6295] shadow-md overflow-hidden">
                    <div className="bg-gradient-to-r from-[#786762] to-[#FC6295] text-white px-4 py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <QrCode className="w-4 h-4" />
                        <span>Scan &amp; Pay Directly via UPI</span>
                      </div>
                      <span className="font-mono text-sm font-extrabold">₹{finalTotal}</span>
                    </div>

                    <div className="p-4 flex flex-col items-center text-center space-y-3">
                      <div className="p-2 rounded-2xl bg-[#F4F6FB] border border-gray-200 shadow-xs w-full max-w-[260px]">
                        <img
                          src="/images/upi-qr-yamini.jpg"
                          alt="Scan to pay yamini narasimhan via UPI"
                          className="w-full h-auto rounded-xl object-contain"
                        />
                      </div>

                      <div className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-2 text-xs">
                        <div className="text-left min-w-0">
                          <span className="text-[10px] uppercase font-bold text-gray-500 block">
                            Payee: yamini narasimhan
                          </span>
                          <span className="font-mono font-bold text-gray-900 truncate block">
                            priyayamini14@okicici
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText('priyayamini14@okicici');
                              setUpiIdCopied(true);
                              setTimeout(() => setUpiIdCopied(false), 2000);
                            } catch {}
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-[11px] font-bold text-gray-900 flex items-center gap-1 cursor-pointer flex-shrink-0"
                        >
                          {upiIdCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{upiIdCopied ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      <div className="w-full grid grid-cols-2 gap-2">
                        <a
                          href="/images/upi-qr-yamini.jpg"
                          download="MinisFind-UPI-QR.jpg"
                          className="py-2.5 px-3 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
                        >
                          <QrCode className="w-3.5 h-3.5 text-[#FC6295]" />
                          <span>Save QR Image</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => openUpiAppWithPriority(null)}
                          className="py-2.5 px-3 rounded-xl border border-[#FC6295] bg-rose-50 hover:bg-rose-100 text-[#FC6295] text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Copy &amp; Open GPay</span>
                        </button>
                      </div>

                      <p className="text-[10.5px] text-gray-500 leading-snug">
                        Pay ₹{finalTotal} by scanning/uploading the QR in GPay, PhonePe or CRED, or pasting{' '}
                        <strong className="font-mono text-gray-800">priyayamini14@okicici</strong>.
                      </p>

                      {upiLaunchStatus && (
                        <p className="text-[11px] font-semibold text-emerald-700 text-center">
                          {upiLaunchStatus}
                        </p>
                      )}

                      <div className="w-full pt-2 border-t border-gray-100 space-y-2.5 text-left">
                        <label className="text-[11px] font-bold text-gray-700 block">
                          After paying ₹{finalTotal}, enter UTR / Ref No. (optional) &amp; confirm below:
                        </label>
                        <input
                          type="text"
                          value={utrNumber}
                          onChange={(e) => setUtrNumber(e.target.value)}
                          placeholder="12-digit UPI UTR / Transaction ID (optional)"
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs font-mono outline-none focus:border-[#FC6295]"
                        />
                        <button
                          type="button"
                          disabled={paying}
                          onClick={handleSubmitDirectUpiPayment}
                          className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {paying
                              ? 'Submitting Confirmation...'
                              : `I Have Paid ₹${finalTotal} — Confirm Order`}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* UPI Quick Apps Card */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                  <div className="bg-emerald-600 text-white text-[10px] font-bold text-center py-1 tracking-wide">
                    Instant Zero-Fee UPI Checkout
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-sm text-gray-900">
                        <Smartphone className="w-4 h-4 text-[#FC6295]" />
                        <span>UPI</span>
                      </div>
                      <span className="text-sm font-extrabold font-mono text-[#786762]">₹{finalTotal}</span>
                    </div>

                    <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 pt-0.5">
                      {[
                        {
                          label: 'G Pay',
                          bg: 'bg-[#FDF1F1] border-[#F8D8D8] text-gray-900',
                          tag: 'Win Cashback',
                          icon: (
                            <div className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center border border-gray-100">
                              <svg viewBox="0 0 24 24" className="w-6 h-6">
                                <path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3z"/>
                                <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.9v2.6C4.6 19.7 8 22 12 22z"/>
                                <path fill="#FBBC05" d="M6.2 13.7c-.2-.6-.3-1.1-.3-1.7s.1-1.1.3-1.7V7.7H2.9C2.3 9 2 10.5 2 12s.3 3 .9 4.3l3.3-2.6z"/>
                                <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8 2 4.6 4.3 2.9 7.7l3.3 2.6C7 7.8 9.3 6 12 6z"/>
                              </svg>
                            </div>
                          ),
                        },
                        {
                          label: 'Paytm',
                          bg: 'bg-[#EEF6FB] border-[#CFE6F5] text-gray-900',
                          tag: 'Win Cashback',
                          icon: (
                            <div className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center border border-gray-100">
                              <div className="text-center leading-none">
                                <span className="text-[9px] font-black tracking-tight text-[#002970]">pay</span>
                                <span className="text-[9px] font-black tracking-tight text-[#00BAF2]">tm</span>
                                <span className="block text-[7px] font-bold text-gray-500 mt-0.5">UPI</span>
                              </div>
                            </div>
                          ),
                        },
                        {
                          label: 'PhonePe',
                          bg: 'bg-[#F3EEFA] border-[#DFD2F2] text-gray-900',
                          tag: '',
                          icon: (
                            <div className="w-10 h-10 rounded-full bg-[#5F259F] shadow-xs flex items-center justify-center text-white font-bold text-lg">
                              पे
                            </div>
                          ),
                        },
                        {
                          label: 'Amazon Pay',
                          bg: 'bg-[#EFFAF4] border-[#C9EED9] text-gray-900',
                          tag: 'Win Cashback',
                          icon: (
                            <div className="w-10 h-10 rounded-full bg-[#232F3E] shadow-xs flex flex-col items-center justify-center text-white">
                              <span className="text-[10px] font-extrabold leading-none">pay</span>
                              <svg viewBox="0 0 36 10" className="w-6 h-2 mt-0.5">
                                <path d="M2 2c7 5 18 5 28 1" fill="none" stroke="#FF9900" strokeWidth="2.5" strokeLinecap="round" />
                                <path d="M27 1l4 2-2 4" fill="none" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </div>
                          ),
                        },
                        {
                          label: 'CRED',
                          bg: 'bg-[#F4F5F7] border-[#DFE2E7] text-gray-900',
                          tag: 'Win Cashback',
                          icon: (
                            <div className="w-10 h-10 rounded-full bg-[#1C1C1E] shadow-xs flex items-center justify-center text-white">
                              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2L4 6v6c0 5.5 3.4 10.6 8 12 4.6-1.4 8-6.5 8-12V6l-8-4z" />
                                <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </div>
                          ),
                        },
                      ].map((app) => (
                        <button
                          key={app.label}
                          type="button"
                          disabled={paying}
                          onClick={() => startRazorpayCheckout(`UPI (${app.label})`)}
                          className={`relative min-w-[78px] flex-shrink-0 pt-4 pb-2.5 px-2 rounded-2xl border flex flex-col items-center justify-between gap-2 hover:shadow-md transition cursor-pointer disabled:opacity-50 ${app.bg}`}
                        >
                          {app.tag && (
                            <span className="absolute -top-0.5 inset-x-1 py-0.5 rounded-b-md bg-emerald-100 text-emerald-800 text-[8px] font-bold text-center leading-none">
                              {app.tag}
                            </span>
                          )}
                          <div className="mt-1">{app.icon}</div>
                          <span className="text-[10.5px] font-bold block leading-tight whitespace-nowrap">
                            {app.label}
                          </span>
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={paying}
                      onClick={() => startRazorpayCheckout('All UPI Apps')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 hover:border-gray-400 flex items-center justify-between text-xs font-bold text-gray-900 cursor-pointer"
                    >
                      <span>All UPI Apps &amp; QR Code</span>
                      <ChevronRight className="w-4 h-4 text-gray-500" />
                    </button>

                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Pay via UPI ID (e.g. name@okaxis)"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#FC6295]"
                      />
                      <button
                        type="button"
                        disabled={paying}
                        onClick={() => startRazorpayCheckout('UPI ID')}
                        className="px-4 py-2 rounded-xl bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        Pay ₹{finalTotal}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Cards, Wallets, Netbanking (Shown automatically when Razorpay Live keys are added) */}
                {razorpayLive && (
                  <>
                    {[
                      { icon: CreditCard, label: 'Debit / Credit Cards', sub: 'Visa, Mastercard, RuPay' },
                      { icon: Wallet, label: 'Wallets', sub: 'PhonePe, Paytm, Amazon Pay, Freecharge' },
                      { icon: Building2, label: 'Netbanking', sub: 'HDFC, ICICI, SBI, Axis & 50+ Banks' },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={paying}
                        onClick={() => startRazorpayCheckout(opt.label)}
                        className="w-full bg-white rounded-2xl border border-gray-200 hover:border-gray-400 p-4 flex items-center justify-between text-left shadow-xs transition cursor-pointer disabled:opacity-50"
                      >
                        <div className="flex items-center gap-3">
                          <opt.icon className="w-4 h-4 text-gray-700" />
                          <div>
                            <span className="text-xs font-bold text-gray-900 block">{opt.label}</span>
                            <span className="text-[10px] text-gray-500">{opt.sub}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-xs font-extrabold text-[#786762]">
                          <span>₹{finalTotal}</span>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={paying}
                      onClick={() => startRazorpayCheckout('Razorpay Prepaid')}
                      className="w-full py-4 rounded-2xl bg-[#FC6295] hover:bg-[#e14b7d] text-white font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#FC6295]/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{paying ? 'Opening Razorpay...' : `Pay ₹${finalTotal} Securely via Razorpay`}</span>
                    </button>
                  </>
                )}

                {/* Logged in user status footer */}
                {loggedInUser && (
                  <div className="bg-white rounded-2xl border border-gray-200 p-3.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-gray-700">
                      <User className="w-4 h-4 text-emerald-600" />
                      <span>
                        Logged in using <strong>{loggedInUser.phone}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLoggedInUser(null);
                        setGuestContinued(false);
                        try {
                          localStorage.removeItem('minisfind_user');
                        } catch {}
                      }}
                      className="font-bold text-gray-900 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* View All Coupons Bottom Sheet */}
      {showCouponsModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setShowCouponsModal(false)}
          />
          <div className="relative z-10 w-full max-w-[440px] bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-extrabold text-gray-900">Available Offers &amp; Coupons</h3>
              <button
                type="button"
                onClick={() => setShowCouponsModal(false)}
                className="p-1 text-gray-400 hover:text-gray-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {AVAILABLE_COUPONS.map((c) => (
                <div
                  key={c.code}
                  className="p-3.5 rounded-2xl border border-gray-200 bg-gray-50 flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-xs font-extrabold font-mono text-[#FC6295]">{c.code}</span>
                    <div className="text-xs font-bold text-gray-900">{c.title}</div>
                    <p className="text-[11px] text-gray-500">{c.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      applyCouponByCode(c.code);
                      setShowCouponsModal(false);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold cursor-pointer"
                  >
                    Apply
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

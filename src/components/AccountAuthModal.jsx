'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Smartphone, KeyRound, LogOut, User } from 'lucide-react';

export default function AccountAuthModal({ isOpen, onClose, onAuthChanged }) {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem('minisfind_user');
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setHint('');
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', phone: digits, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send OTP.');
      } else {
        setStep('otp');
        setHint(data.message || `OTP sent to +91 ${digits}`);
      }
    } catch {
      setError('Network error sending OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const digits = phone.replace(/\D/g, '').slice(-10);
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', phone: digits, otp: otp.trim(), name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid OTP.');
      } else if (data.user) {
        setUser(data.user);
        try {
          localStorage.setItem('minisfind_user', JSON.stringify(data.user));
          window.dispatchEvent(new Event('storage'));
        } catch {}
        onAuthChanged?.(data.user);
        setStep('phone');
        setOtp('');
        setHint('');
        onClose();
      }
    } catch {
      setError('Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem('minisfind_user');
    } catch {}
    onAuthChanged?.(null);
    onClose();
  };

  const phoneDigits = phone.replace(/\D/g, '').slice(-10);

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl">
        {/* Top Small Festive Banner Image + Circular Close Button */}
        <div className="relative w-full h-44 bg-[#2A1015]">
          <img
            src="/images/wedding-bridesmaid.jpg"
            alt="Welcome to Mini's Find"
            className="w-full h-full object-cover object-top"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#786762] flex items-center justify-center shadow cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Area matching Attached Koskii Login */}
        <div className="p-6 space-y-4">
          {user ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#FFF5F8] border border-[#FC6295]/40 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FC6295] text-white flex items-center justify-center font-bold">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#786762]">{user.name}</div>
                  <div className="text-xs font-mono text-[#8B7B75]">{user.phone} • Verified</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-3 border border-[#FC6295] text-[#FC6295] hover:bg-[#FC6295] hover:text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="text-center">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#786762]">
                  LOGIN OR SIGNUP
                </h3>
              </div>

              <div>
                <label className="text-xs font-medium text-[#786762] block mb-1.5">
                  Mobile Number
                </label>
                <div className="flex items-center h-12 px-3.5 rounded-lg bg-[#F7F7F7] border border-gray-200 focus-within:border-[#FC6295] transition">
                  <span className="text-sm font-semibold text-[#786762] pr-3 border-r border-gray-300">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Enter 10-digit number"
                    className="flex-1 pl-3 bg-transparent text-sm text-[#786762] placeholder:text-gray-400 outline-none"
                  />
                </div>
              </div>

              {error && <p className="text-xs text-[#FC6295] font-semibold">{error}</p>}

              <button
                type="submit"
                disabled={loading || phoneDigits.length !== 10}
                className={`w-full h-12 rounded-lg text-xs font-bold uppercase tracking-[0.12em] text-white transition cursor-pointer ${
                  phoneDigits.length === 10 && !loading
                    ? 'bg-[#FC6295] hover:bg-[#e14b7d] shadow-sm'
                    : 'bg-[#C9CED6] cursor-not-allowed'
                }`}
              >
                {loading ? 'SENDING OTP...' : 'GET OTP'}
              </button>

              <p className="text-[11px] text-center text-[#8B7B75] leading-relaxed">
                By continuing, you agree to the{' '}
                <Link href="/policies/terms" onClick={onClose} className="text-[#FC6295] underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/policies/privacy" onClick={onClose} className="text-[#FC6295] underline">
                  Privacy Policy
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#786762]">
                  VERIFY OTP
                </h3>
              </div>

              {hint && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-mono text-center">
                  {hint}
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-[#786762] block mb-1.5">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#F7F7F7] border border-gray-200 focus:border-[#FC6295] text-xs text-[#786762] outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#786762] block mb-1.5">
                  Enter 4-Digit OTP
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#FC6295] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    maxLength={4}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    className="w-full h-12 pl-9 pr-3.5 rounded-lg bg-[#F7F7F7] border border-gray-200 text-sm font-mono tracking-[0.35em] text-[#786762] outline-none focus:border-[#FC6295]"
                  />
                </div>
              </div>

              {error && <p className="text-xs text-[#FC6295] font-semibold">{error}</p>}

              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="w-full h-12 rounded-lg bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 transition"
              >
                {loading ? 'VERIFYING...' : 'VERIFY & LOGIN'}
              </button>

              <button
                type="button"
                onClick={() => setStep('phone')}
                className="w-full text-center text-xs text-[#8B7B75] hover:text-[#FC6295] underline cursor-pointer"
              >
                Change Number
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

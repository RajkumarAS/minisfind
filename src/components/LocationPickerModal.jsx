'use client';

import React, { useState } from 'react';
import { MapPin, Navigation, X, Check, Loader2, Sparkles, AlertCircle } from 'lucide-react';

const POPULAR_CITIES = [
  { city: 'Chennai', pincode: '600001', state: 'Tamil Nadu' },
  { city: 'Bengaluru', pincode: '560038', state: 'Karnataka' },
  { city: 'Coimbatore', pincode: '641001', state: 'Tamil Nadu' },
  { city: 'Mumbai', pincode: '400001', state: 'Maharashtra' },
  { city: 'Hyderabad', pincode: '500001', state: 'Telangana' },
  { city: 'Delhi NCR', pincode: '110001', state: 'Delhi' },
  { city: 'Kochi', pincode: '682001', state: 'Kerala' },
  { city: 'Kolkata', pincode: '700001', state: 'West Bengal' },
];

export default function LocationPickerModal({
  isOpen,
  onClose,
  currentPincode = '560038',
  currentCity = 'Bengaluru',
  onSelectLocation,
}) {
  const [manualPincode, setManualPincode] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  // Detect live GPS location from device
  const handleDetectGPSLocation = () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          // Attempt client-side reverse geocoding via BigDataCloud
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );

          if (res.ok) {
            const data = await res.json();
            const detectedPincode = data.postcode?.replace(/\D/g, '') || '';
            const detectedCity = data.city || data.locality || data.principalSubdivision || 'Your City';

            if (detectedPincode && detectedPincode.length === 6) {
              setSuccessMsg(`Location detected: ${detectedCity} (${detectedPincode})`);
              onSelectLocation?.(detectedPincode, detectedCity);
              setTimeout(() => {
                onClose();
              }, 900);
              return;
            }
          }
        } catch (e) {
          console.warn('Online reverse geocode fallback:', e);
        }

        // Fallback using latitude / longitude approximate Indian postal regions
        let fallbackPincode = '600001';
        let fallbackCity = 'Chennai';

        if (latitude > 12 && latitude < 13.5 && longitude > 77 && longitude < 78) {
          fallbackPincode = '560038';
          fallbackCity = 'Bengaluru';
        } else if (latitude > 18.5 && latitude < 19.5 && longitude > 72.5 && longitude < 73.5) {
          fallbackPincode = '400001';
          fallbackCity = 'Mumbai';
        } else if (latitude > 28 && latitude < 29 && longitude > 76.8 && longitude < 77.5) {
          fallbackPincode = '110001';
          fallbackCity = 'Delhi';
        } else if (latitude > 17 && latitude < 18 && longitude > 78 && longitude < 79) {
          fallbackPincode = '500001';
          fallbackCity = 'Hyderabad';
        } else if (latitude > 10.5 && latitude < 11.5 && longitude > 76.5 && longitude < 77.5) {
          fallbackPincode = '641001';
          fallbackCity = 'Coimbatore';
        }

        setSuccessMsg(`Detected device location: ${fallbackCity} (${fallbackPincode})`);
        onSelectLocation?.(fallbackPincode, fallbackCity);
        setTimeout(() => {
          onClose();
        }, 900);
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === 1) {
          setErrorMsg('Location permission denied. Please allow location access or type your pincode.');
        } else {
          setErrorMsg('Unable to retrieve device GPS coordinates. Please enter pincode manually.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleApplyManualPincode = (e) => {
    e.preventDefault();
    const clean = manualPincode.replace(/\D/g, '').trim();

    if (clean.length !== 6) {
      setErrorMsg('Please enter a valid 6-digit Indian delivery pincode.');
      return;
    }

    const matched = POPULAR_CITIES.find((c) => c.pincode === clean);
    const cityName = matched ? matched.city : 'Your Area';

    onSelectLocation?.(clean, cityName);
    setSuccessMsg(`Pincode set to ${clean} (${cityName})`);
    setTimeout(() => {
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Slide-Up Bottom Sheet on Mobile / Centered Modal on Tablet & Desktop */}
      <div className="fixed inset-x-0 bottom-0 sm:inset-0 sm:flex sm:items-center sm:justify-center p-0 sm:p-4 z-10">
        <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-brand-accent/10 text-brand-accent flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-gray-950">
                  Select Delivery Location
                </h3>
                <p className="text-xs text-gray-500">
                  Deliver to:{' '}
                  <strong className="text-gray-900 font-mono">
                    {currentPincode} ({currentCity})
                  </strong>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto space-y-5">
            {/* 1. GPS AUTO DETECT BUTTON (PRIMARY HERO ACTION) */}
            <button
              type="button"
              onClick={handleDetectGPSLocation}
              disabled={isLocating}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-3 shadow-lg shadow-pink-500/25 transition-all cursor-pointer disabled:opacity-75"
            >
              {isLocating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Detecting GPS Location from Mobile...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-5 h-5 animate-pulse" />
                  <span>Use My Current Device Location</span>
                </>
              )}
            </button>

            {/* Error or Success feedback */}
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium animate-fade-in">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Or Enter Pincode Manually
              </span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* 2. Manual Pincode Form */}
            <form onSubmit={handleApplyManualPincode} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="tel"
                  maxLength={6}
                  value={manualPincode}
                  onChange={(e) => setManualPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit Pincode (e.g. 600001)"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono text-gray-900 focus:outline-none focus:border-brand-accent bg-gray-50/50"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider transition"
              >
                Apply
              </button>
            </form>

            {/* 3. Popular City Quick Selection */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-2.5">
                Popular Cities
              </span>
              <div className="grid grid-cols-2 gap-2">
                {POPULAR_CITIES.map((item) => (
                  <button
                    key={item.pincode}
                    type="button"
                    onClick={() => {
                      onSelectLocation?.(item.pincode, item.city);
                      setSuccessMsg(`Pincode set to ${item.city} (${item.pincode})`);
                      setTimeout(() => {
                        onClose();
                      }, 600);
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs transition flex items-center justify-between ${
                      currentPincode === item.pincode
                        ? 'border-brand-accent bg-pink-50/50 text-brand-accent font-bold'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700 bg-white'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-gray-900">{item.city}</div>
                      <div className="font-mono text-[11px] text-gray-400">{item.pincode}</div>
                    </div>
                    {currentPincode === item.pincode && (
                      <Check className="w-3.5 h-3.5 text-brand-accent" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery Guarantee Info */}
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 text-[11px] text-gray-600 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-gray-900">
                <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
                <span>Minisfind Fast Delivery Promise</span>
              </div>
              <p>• Dispatched within 24 hours via Delhivery Express</p>
              <p>• Free shipping on prepaid orders above ₹499</p>
              <p>• 7-day doorstep size exchange available</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

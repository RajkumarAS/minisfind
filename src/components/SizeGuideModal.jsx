'use client';

import React, { useState } from 'react';
import { X, Ruler } from 'lucide-react';

export default function SizeGuideModal({ isOpen, onClose }) {
  const [unit, setUnit] = useState('in');

  if (!isOpen) return null;

  const dataIn = [
    { size: 'XS', bust: '34"', waist: '30"', hip: '38"', length: '44"' },
    { size: 'S', bust: '36"', waist: '32"', hip: '40"', length: '44"' },
    { size: 'M', bust: '38"', waist: '34"', hip: '42"', length: '45"' },
    { size: 'L', bust: '40"', waist: '36"', hip: '44"', length: '45"' },
    { size: 'XL', bust: '42"', waist: '38"', hip: '46"', length: '46"' },
    { size: '2XL', bust: '44"', waist: '40"', hip: '48"', length: '46"' },
    { size: '3XL', bust: '46"', waist: '42"', hip: '50"', length: '46"' },
    { size: '4XL', bust: '48"', waist: '44"', hip: '52"', length: '47"' },
  ];

  const dataCm = [
    { size: 'XS', bust: '86 cm', waist: '76 cm', hip: '96 cm', length: '112 cm' },
    { size: 'S', bust: '91 cm', waist: '81 cm', hip: '102 cm', length: '112 cm' },
    { size: 'M', bust: '96 cm', waist: '86 cm', hip: '107 cm', length: '114 cm' },
    { size: 'L', bust: '102 cm', waist: '91 cm', hip: '112 cm', length: '114 cm' },
    { size: 'XL', bust: '107 cm', waist: '96 cm', hip: '117 cm', length: '117 cm' },
    { size: '2XL', bust: '112 cm', waist: '102 cm', hip: '122 cm', length: '117 cm' },
    { size: '3XL', bust: '117 cm', waist: '107 cm', hip: '127 cm', length: '117 cm' },
    { size: '4XL', bust: '122 cm', waist: '112 cm', hip: '132 cm', length: '119 cm' },
  ];

  const tableData = unit === 'in' ? dataIn : dataCm;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl z-10 border border-gray-100 animate-fade-in">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Ruler className="w-5 h-5 text-brand-accent" />
              <h3 className="text-base font-extrabold text-gray-900 uppercase tracking-tight">
                Women&apos;s Ethnic Sizing Guide
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Unit Toggle */}
          <div className="flex justify-between items-center my-4">
            <span className="text-xs text-gray-500 font-medium">
              Body & garment measurements
            </span>
            <div className="flex p-0.5 rounded-lg bg-gray-100">
              <button
                onClick={() => setUnit('in')}
                className={`px-3 py-1 rounded-md text-xs font-bold ${
                  unit === 'in' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                }`}
              >
                Inches
              </button>
              <button
                onClick={() => setUnit('cm')}
                className={`px-3 py-1 rounded-md text-xs font-bold ${
                  unit === 'cm' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                }`}
              >
                CM
              </button>
            </div>
          </div>

          {/* Sizing Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 text-gray-700 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-3 py-2.5">Size</th>
                  <th className="px-3 py-2.5">Bust</th>
                  <th className="px-3 py-2.5">Waist</th>
                  <th className="px-3 py-2.5">Hip</th>
                  <th className="px-3 py-2.5">Kurta Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                {tableData.map((row) => (
                  <tr key={row.size} className="hover:bg-gray-50/50">
                    <td className="px-3 py-2.5 font-bold text-gray-900">{row.size}</td>
                    <td className="px-3 py-2.5 text-gray-600">{row.bust}</td>
                    <td className="px-3 py-2.5 text-gray-600">{row.waist}</td>
                    <td className="px-3 py-2.5 text-gray-600">{row.hip}</td>
                    <td className="px-3 py-2.5 text-gray-600">{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Fit Tip */}
          <div className="mt-4 p-3 bg-brand-accent/5 rounded-xl border border-brand-accent/15 text-xs text-gray-700">
            <strong>Ethnic Fit Advice:</strong> Order according to your bust measurement. Straight-cut kurtis and Anarkalis are designed with 3-4 inches of ease around the hips for effortless movement.
          </div>
        </div>
      </div>
    </div>
  );
}

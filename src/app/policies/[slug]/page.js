'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronRight, ShieldCheck, Truck, RotateCcw, FileText, Lock } from 'lucide-react';

const POLICY_CONTENT = {
  returns: {
    title: 'Returns & Exchange Policy',
    icon: RotateCcw,
    subtitle: 'Hassle-free 7-day doorstep pickup across India',
    content: [
      {
        heading: '7-Day Doorstep Exchange Guarantee',
        body: 'At Minisfind, we want you to experience the exact fit you deserve. If your polo, tee, or bottoms do not fit perfectly, you can request an instant size exchange or return within 7 calendar days of delivery.',
      },
      {
        heading: 'Eligibility Criteria',
        body: 'Garments must be unworn, unwashed, and have the original Minisfind tags and polybag intact. Any damaged, stained, or washed item is not eligible for exchange or refund.',
      },
      {
        heading: 'How to Request a Pickup',
        body: 'Head to our Track Order page or WhatsApp us at +91 93767 87980 with your Order ID. Our logistics partner will schedule a doorstep reverse pickup within 24-48 hours.',
      },
    ],
  },
  shipping: {
    title: 'Shipping & Delivery Policy',
    icon: Truck,
    subtitle: 'Fast 24-hour dispatch directly from our Tiruppur facility',
    content: [
      {
        heading: 'Order Processing & Dispatch',
        body: 'All orders placed before 2:00 PM IST are packed and handed over to our premier express couriers (Bluedart, Delhivery, Xpressbees) within 24 business hours.',
      },
      {
        heading: 'Shipping Charges & Threshold',
        body: 'We offer 100% FREE Shipping on all prepaid orders exceeding ₹499. For orders below ₹499 or Cash on Delivery (COD), a flat nominal handling fee of ₹60 is applied at checkout.',
      },
      {
        heading: 'Estimated Delivery Timelines',
        body: 'Metro cities (Mumbai, Delhi NCR, Bengaluru, Chennai, Hyderabad): 2 to 3 business days. Rest of India & Tier 2/3 locations: 3 to 5 business days.',
      },
    ],
  },
  refund: {
    title: 'Refund Policy',
    icon: ShieldCheck,
    subtitle: 'Transparent, automated refunds back to your source account',
    content: [
      {
        heading: 'Refund Timeline',
        body: 'Once the returned package reaches our Tiruppur fulfillment center and passes the quality check, your refund is initiated within 24 hours.',
      },
      {
        heading: 'Prepaid Orders',
        body: 'Amounts are refunded directly to the original payment source (UPI, Credit/Debit card, NetBanking) and typically reflect in 2-4 banking days.',
      },
      {
        heading: 'Cash on Delivery (COD) Orders',
        body: 'For COD returns, you will receive a secure payout link via SMS & email to input your preferred UPI ID or bank account for instant transfer.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    icon: Lock,
    subtitle: 'How Minisfind respects and safeguards your personal data',
    content: [
      {
        heading: 'Information We Collect',
        body: 'We collect your name, shipping address, email, and mobile number solely to fulfill your orders, send delivery updates via SMS/WhatsApp, and enhance your shopping experience.',
      },
      {
        heading: 'Data Security & Payment Integrity',
        body: 'Minisfind does not store your credit card or net banking credentials. All transactions are securely tokenized through RBI-authorized payment gateways featuring 256-bit SSL encryption.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    icon: FileText,
    subtitle: 'Guidelines governing your use of Minisfind storefront and services',
    content: [
      {
        heading: 'Acceptance of Terms',
        body: 'By browsing, registering, or placing an order on Minisfind.com, you agree to be bound by these Terms of Service and all related policies.',
      },
      {
        heading: 'Intellectual Property',
        body: 'All logos, original copy, typography, imagery, and product designs remain the exclusive property of Minisfind Apparels Pvt. Ltd.',
      },
    ],
  },
};

export default function PolicyPage() {
  const params = useParams();
  const slug = params?.slug || 'returns';
  const policy = POLICY_CONTENT[slug] || POLICY_CONTENT.returns;
  const IconComponent = policy.icon;

  return (
    <div className="bg-white min-h-screen py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center text-xs text-gray-400 space-x-2 mb-8">
          <Link href="/" className="hover:text-gray-900 transition">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-900 font-semibold">{policy.title}</span>
        </nav>

        {/* Header */}
        <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-100">
          <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-200 text-brand-accent flex items-center justify-center flex-shrink-0 shadow-sm">
            <IconComponent className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 uppercase tracking-tight">
              {policy.title}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">{policy.subtitle}</p>
          </div>
        </div>

        {/* Content Blocks */}
        <div className="space-y-8 text-gray-700 leading-relaxed text-sm">
          {policy.content.map((sec, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-gray-50/60 border border-gray-100 space-y-2">
              <h2 className="text-base font-bold text-gray-950 uppercase tracking-tight">
                {sec.heading}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>

        {/* Help box */}
        <div className="mt-12 p-6 rounded-2xl bg-brand-accent/5 border border-brand-accent/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900">
              Need assistance with an existing order?
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Our support team is active Mon-Sat: 9:30 AM to 6:30 PM IST.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-5 py-2.5 rounded-full bg-brand-dark text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition shadow"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

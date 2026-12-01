'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronRight, ShieldCheck, Truck, RotateCcw, FileText, Lock, HelpCircle } from 'lucide-react';

const POLICY_CONTENT = {
  faq: {
    title: 'Frequently Asked Questions',
    icon: HelpCircle,
    subtitle: 'Answers to common questions about ordering, sizing & delivery',
    content: [
      {
        heading: 'How long will my order take to arrive?',
        body: 'All confirmed orders are quality-checked and dispatched within 24–48 business hours. Metro cities deliver within 2–3 business days and rest of India within 3–5 business days.',
      },
      {
        heading: 'Can I exchange an item if the size does not fit?',
        body: 'Yes! We offer a hassle-free 7-day exchange or return for unworn ethnicwear with original tags intact. Visit Track Order or WhatsApp support with your Order ID.',
      },
      {
        heading: 'Do sarees come with a blouse piece?',
        body: 'Unless otherwise noted in Product Details, all Mini’s Find 5.5m sarees include an unstitched 0.80m matching blouse piece.',
      },
      {
        heading: 'What payment methods are accepted?',
        body: 'We accept Direct UPI QR (GPay, PhonePe, Paytm, CRED) as well as all major debit/credit cards and netbanking.',
      },
    ],
  },
  returns: {
    title: 'Return & Exchange Policy',
    icon: RotateCcw,
    subtitle: 'Hassle-free 7-day doorstep pickup & size exchanges across India',
    content: [
      {
        heading: '7-Day Doorstep Exchange Guarantee',
        body: "At Mini's Find, if your saree, kurta set, or lehenga does not meet your fit or expectations, you can request a size exchange or return within 7 calendar days of delivery.",
      },
      {
        heading: 'Eligibility Criteria',
        body: 'Garments must be unused, unwashed, and retain original price tags and packaging. Altered garments and custom-stitched pieces are ineligible.',
      },
      {
        heading: 'How to Request a Pickup',
        body: 'Visit our Track Order page or message support via Contact Us with your Order ID. Reverse pickup is scheduled within 24–48 hours.',
      },
    ],
  },
  shipping: {
    title: 'Shipping & Delivery Policy',
    icon: Truck,
    subtitle: 'Fast express dispatch across all Indian pincodes',
    content: [
      {
        heading: 'Order Processing & Dispatch',
        body: 'Orders placed before 2:00 PM IST are inspected, steamed, and handed over to courier partners (BlueDart, Delhivery, Xpressbees) within 24–48 hours.',
      },
      {
        heading: 'Shipping Charges',
        body: 'Enjoy complimentary insured shipping on all prepaid orders above ₹499.',
      },
      {
        heading: 'Estimated Delivery Timelines',
        body: 'Metro cities: 2 to 3 business days. Rest of India & Tier 2/3 locations: 3 to 5 business days.',
      },
    ],
  },
  refund: {
    title: 'Refund Policy',
    icon: ShieldCheck,
    subtitle: 'Transparent refunds back to your original payment source',
    content: [
      {
        heading: 'Refund Processing',
        body: 'Once the returned item passes inspection at our fulfillment center, your refund is initiated within 24 hours.',
      },
      {
        heading: 'UPI & Prepaid Orders',
        body: 'Refunds are credited to the original UPI ID, card, or bank account within 2–4 banking days.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    icon: Lock,
    subtitle: "How Mini's Find protects and respects your personal data",
    content: [
      {
        heading: 'Information We Collect',
        body: 'We collect your name, shipping address, email, and mobile number strictly to fulfill your orders, share tracking updates via SMS/WhatsApp, and support account sign-in.',
      },
      {
        heading: 'Data Security & Payment Privacy',
        body: "Mini's Find does not store raw payment card details. All online sessions are encrypted end-to-end.",
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    icon: FileText,
    subtitle: "Guidelines governing your use of Mini's Find storefront",
    content: [
      {
        heading: 'Acceptance of Terms',
        body: "By browsing, registering, or placing an order on Mini's Find, you agree to these Terms & Conditions and all related store policies.",
      },
      {
        heading: 'Product Representation & Craftsmanship',
        body: 'Subtle variations in dye, zari weave, or hand stonework are natural hallmarks of handcrafted ethnic ensembles and may differ slightly under studio lighting.',
      },
      {
        heading: 'Intellectual Property',
        body: "All brand logos, photography, typography, and curated catalog content remain the exclusive property of Mini's Find.",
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
    <div className="bg-white min-h-screen py-8 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center text-xs text-[#8B7B75] space-x-2 mb-6">
          <Link href="/" className="hover:text-[#FC6295] transition">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#786762] font-semibold">{policy.title}</span>
        </nav>

        <div className="flex items-center gap-4 mb-8 pb-5 border-b border-gray-100">
          <div className="w-12 h-12 rounded-full bg-[#FFF0F5] text-[#FC6295] flex items-center justify-center flex-shrink-0">
            <IconComponent className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-3xl font-semibold text-[#786762] uppercase tracking-tight">
              {policy.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#8B7B75] mt-1">{policy.subtitle}</p>
          </div>
        </div>

        <div className="space-y-4">
          {policy.content.map((sec, idx) => (
            <div key={idx} className="p-5 border border-gray-200 bg-[#FAF6F2]/50 space-y-1.5">
              <h2 className="text-sm sm:text-base font-semibold text-[#786762]">{sec.heading}</h2>
              <p className="text-xs sm:text-sm text-[#8B7B75] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 p-5 bg-[#FFF5F8] border border-[#FC6295]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#786762]">
              Need assistance with an existing order?
            </h3>
            <p className="text-xs text-[#8B7B75] mt-0.5">
              Our support team is active Mon–Sat: 9:30 AM to 6:30 PM IST.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-6 py-2.5 bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-semibold uppercase tracking-wider transition"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

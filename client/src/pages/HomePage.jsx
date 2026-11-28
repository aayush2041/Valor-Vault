import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import {
  ShieldCheck,
  Zap,
  Lock,
  Headphones,
  CheckCircle2,
  ArrowRight,
  Star,
  ChevronDown,
  ChevronUp,
  Tag,
  Check,
  Copy,
  Activity,
  FileCheck2,
  KeyRound
} from 'lucide-react';

export default function HomePage() {
  const { products, navigate } = useStore();
  const [activeTab, setActiveTab] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const games = [
    {
      id: 'valorant',
      name: 'Valorant',
      slug: 'valorant',
      image: '/shopify_assets/logo_valorant.svg',
      category: 'Valorant',
      listings: '1,240 listings'
    },
    {
      id: 'bgmi',
      name: 'BGMI',
      slug: 'bgmi',
      image: '/shopify_assets/logo_bgmi.png',
      category: 'BGMI',
      listings: '840 listings'
    },
    {
      id: 'youtube',
      name: 'YouTube',
      slug: 'youtube',
      image: '/shopify_assets/logo_youtube.svg',
      category: 'YouTube',
      listings: '320 channels'
    },
    {
      id: 'pubg',
      name: 'PUBG Mobile',
      slug: 'pubg',
      image: '/shopify_assets/logo_pubg.svg',
      category: 'PUBG',
      listings: '510 listings'
    },
    {
      id: 'freefire',
      name: 'Free Fire',
      slug: 'freefire',
      image: '/shopify_assets/logo_freefire.png',
      category: 'Free Fire',
      listings: '430 listings'
    }
  ];

  const trustBadges = [
    {
      icon: Zap,
      title: 'Instant delivery',
      desc: 'Automated digital vault credential release immediately upon payment verification.'
    },
    {
      icon: Lock,
      title: 'Escrow protection',
      desc: 'Your payment remains held securely until you inspect credentials and verify access.'
    },
    {
      icon: ShieldCheck,
      title: 'Audited accounts',
      desc: 'Every listing is verified for original first email ownership and zero penalties.'
    },
    {
      icon: Headphones,
      title: 'Human support',
      desc: 'Direct gaming escrow support desk available 7 days a week (9:00 AM – 11:30 PM IST).'
    }
  ];

  const liveFeed = [
    { item: 'Valorant Kuronami Vandal Account', price: '₹4,499', time: '3m ago' },
    { item: 'BGMI Glacier M416 Profile', price: '₹7,999', time: '9m ago' },
    { item: 'YouTube 125k Monetized Channel', price: '₹18,500', time: '18m ago' },
    { item: 'Valorant Prime 2.0 Karambit Account', price: '₹3,200', time: '26m ago' }
  ];

  const faqs = [
    {
      q: 'How does the escrow protection system safeguard my purchase?',
      a: 'When you place an order, your payment is held securely in escrow. Digital credentials are systematically transferred to your encrypted digital vault. You receive a 48-hour inspection guarantee to test credentials and change security details before transaction closure.'
    },
    {
      q: 'How fast do I receive my account credentials or digital codes?',
      a: 'For automated digital assets and gift codes, delivery is fulfilled in minutes after payment verification during active desk hours (09:00 AM – 11:30 PM IST). You can download a backup .txt file directly from your vault.'
    },
    {
      q: 'Can I change the email and password on the delivered game account?',
      a: 'Yes. All verified account listings include original first email access or clear migration instructions so you can bind your personal email, phone number, and two-factor authentication.'
    },
    {
      q: 'What payment methods do you support?',
      a: 'We support all major Indian UPI apps (Google Pay, PhonePe, Paytm, BHIM, Cred) via dynamic QR codes, as well as direct IMPS/NEFT Bank Transfers with 0% platform surcharge.'
    },
    {
      q: 'What happens if I encounter an issue with the delivered account?',
      a: 'If credentials fail verification or deviate from listing specs within the 48-hour warranty window, our support desk issues an immediate replacement or full escrow refund.'
    }
  ];

  const reviews = [
    {
      name: 'Rohan M.',
      game: 'Valorant Immortal Account',
      rating: 5,
      date: '2 days ago',
      comment: 'Delivery took about 7 minutes after UTR confirmation. First email was provided with full creation receipts. Checked inventory and verified rank without issues.'
    },
    {
      name: 'Aditya K.',
      game: 'BGMI Glacier M416 Profile',
      rating: 5,
      date: '4 days ago',
      comment: 'Escrow system gave me full confidence. Checked the inventory, linked my personal phone number, and confirmed order completion. Very straightforward process.'
    },
    {
      name: 'Samir V.',
      game: 'YouTube Monetized Channel',
      rating: 5,
      date: '1 week ago',
      comment: 'Primary ownership was transferred seamlessly. Clean AdSense link with zero active community strikes. Clear communication throughout.'
    }
  ];

  const productList = Array.isArray(products) ? products : [];

  // Filter listings based on active tab
  const getFilteredProducts = () => {
    if (activeTab === 'featured') {
      return productList.filter((p) => p.is_featured).slice(0, 8);
    }
    if (activeTab === 'deals') {
      return productList.filter((p) => Number(p.original_price || 0) > Number(p.price || 0) || p.is_deal).slice(0, 8);
    }
    if (activeTab === 'valorant') {
      return productList.filter((p) => (p.category || '').toLowerCase().includes('valorant')).slice(0, 8);
    }
    if (activeTab === 'bgmi') {
      return productList.filter((p) => (p.category || '').toLowerCase().includes('bgmi')).slice(0, 8);
    }
    return productList.slice(0, 8);
  };

  const displayedProducts = getFilteredProducts();

  const handleCopyCoupon = () => {
    navigator.clipboard?.writeText('FIRST50');
    setCopiedCoupon(true);
    setTimeout(() => setCopiedCoupon(false), 2000);
  };

  return (
    <div className="w-full bg-[#0B0F14] text-[#98A4B5] min-h-screen">
      
      {/* ==================================================
          1. HERO & CRAFTED VALUE PROPOSITION
          ================================================== */}
      <section className="relative w-full min-h-[460px] sm:min-h-[520px] lg:h-[580px] bg-[#0B0F14] overflow-hidden flex items-center border-b border-[#27313D]">
        {/* Right Artwork Container with Multi-Directional Dark Vignette */}
        <div className="absolute inset-y-0 right-0 w-full lg:w-[62%] z-0 overflow-hidden pointer-events-none">
          <picture>
            <source srcSet="/shopify_assets/hero.webp" type="image/webp" />
            <img
              src="/shopify_assets/hero.webp"
              alt="ValorVault Marketplace"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-right-top opacity-85 sm:opacity-95"
            />
          </picture>
          {/* Left-to-right fade for text readability */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(to right, #0B0F14 0%, rgba(11, 15, 20, 0.96) 28%, rgba(11, 15, 20, 0.6) 58%, rgba(11, 15, 20, 0.1) 85%, transparent 100%)'
            }}
          />
          {/* Right edge soft blend */}
          <div
            className="absolute inset-y-0 right-0 w-28 sm:w-40 pointer-events-none"
            style={{
              background: 'linear-gradient(to left, #0B0F14 0%, rgba(11, 15, 20, 0.75) 40%, transparent 100%)'
            }}
          />
          {/* Top edge soft blend */}
          <div
            className="absolute inset-x-0 top-0 h-24 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, #0B0F14 0%, rgba(11, 15, 20, 0.6) 30%, transparent 100%)'
            }}
          />
          {/* Bottom edge fade */}
          <div
            className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, transparent 0%, rgba(11, 15, 20, 0.7) 40%, #0B0F14 100%)'
            }}
          />
          {/* Radial dark vignette to harmonize artwork with charcoal canvas */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 65% 45%, transparent 42%, rgba(11, 15, 20, 0.5) 75%, #0B0F14 100%)'
            }}
          />
          {/* Mobile dark overlay */}
          <div
            className="absolute inset-0 sm:hidden pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(11, 15, 20, 0.95) 0%, rgba(11, 15, 20, 0.88) 55%, #0B0F14 100%)'
            }}
          />
        </div>

        {/* Global Container */}
        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 w-full flex items-center">
          <div className="w-full lg:w-[54%] flex flex-col items-start justify-center py-10 sm:py-14 lg:py-0">
            
            {/* Status Indicator */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[#141A22] text-[#98A4B5] border border-[#27313D] mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D3C0]" />
              <span>Escrow-protected gaming marketplace</span>
            </div>

            {/* Hero Heading in Sentence Case */}
            <h1 className="font-heading font-bold text-3xl xs:text-4xl sm:text-5xl lg:text-[54px] text-[#F4F7FA] tracking-tight leading-[1.08] max-w-[620px]">
              Verified gaming accounts, protected by escrow.
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base text-[#98A4B5] leading-relaxed max-w-lg mt-3 sm:mt-4 font-sans">
              Browse audited Valorant profiles, BGMI accounts, and digital assets with 48-hour inspection protection, verified original ownership, and automated vault release.
            </p>

            {/* Main CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-6 sm:mt-8 w-full sm:w-auto">
              <button
                onClick={() => navigate('games')}
                className="btn-primary px-7 py-3 text-sm font-semibold cursor-pointer"
              >
                <span>Browse listings</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('process')}
                className="btn-secondary px-6 py-3 text-sm font-semibold cursor-pointer"
              >
                How escrow works
              </button>
            </div>

            {/* Quiet Trust Guarantees */}
            <div className="flex flex-wrap items-center gap-5 sm:gap-6 mt-8 pt-6 border-t border-[#27313D] text-xs text-[#98A4B5]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#25D3C0]" strokeWidth={1.75} />
                <span className="text-[#F4F7FA]">48-hour inspection guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#25D3C0]" strokeWidth={1.75} />
                <span className="text-[#F4F7FA]">Original email verification</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#25D3C0]" strokeWidth={1.75} />
                <span className="text-[#F4F7FA]">Instant vault release</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================
          2. LIVE TRANSACTIONS TICKER
          ================================================== */}
      <section className="w-full bg-[#141A22] border-b border-[#27313D] py-2.5 text-xs overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0 text-[#25D3C0] font-medium text-xs">
            <Activity className="w-3.5 h-3.5 text-[#25D3C0]" strokeWidth={1.75} />
            <span>Recent dispatches</span>
          </div>

          <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar text-xs text-[#718096]">
            {liveFeed.map((f, i) => (
              <div key={i} className="flex items-center gap-2 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#27313D]" />
                <span className="font-normal text-[#F4F7FA] truncate max-w-[220px]">{f.item}</span>
                <span className="font-mono text-[#25D3C0] tabular-nums font-semibold">{f.price}</span>
                <span className="text-[11px] text-[#718096]">({f.time})</span>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ==================================================
          3. CORE ESCROW FOUNDATIONS
          ================================================== */}
      <section className="w-full py-12 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trustBadges.map((badge, idx) => {
              const Icon = badge.icon;
              return (
                <div
                  key={idx}
                  className="bg-[#141A22] border border-[#27313D] hover:border-[#354252] rounded-xl p-5 flex items-start gap-3.5 transition-colors duration-150"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#202936] text-[#25D3C0] border border-[#27313D] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4.5 h-4.5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-sm text-[#F4F7FA]">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-[#98A4B5] mt-1 leading-relaxed">
                      {badge.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>


      {/* ==================================================
          4. BROWSE BY GAME
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#F4F7FA]">
                Browse by game
              </h2>
              <p className="text-xs sm:text-sm text-[#98A4B5] mt-1">
                Select your title to view audited accounts and current pricing
              </p>
            </div>

            <button
              onClick={() => navigate('games')}
              className="text-xs font-semibold text-[#25D3C0] hover:text-[#32E2CE] flex items-center gap-1.5 transition-colors cursor-pointer group"
            >
              <span>View all games</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {games.map((game) => (
              <div
                key={game.id}
                onClick={() => {
                  navigate('games', { category: game.category });
                }}
                className="bg-[#141A22] border border-[#27313D] hover:border-[#354252] rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-colors duration-150"
              >
                <div className="w-full h-16 rounded-lg bg-[#0B0F14] border border-[#27313D] flex items-center justify-center p-3 mb-3">
                  <img
                    src={game.image}
                    alt={game.name}
                    className="max-h-10 max-w-[100px] w-auto h-auto object-contain"
                    loading="lazy"
                  />
                </div>

                <h3 className="font-heading font-medium text-sm text-[#F4F7FA]">
                  {game.name}
                </h3>
                <span className="text-[11px] font-mono text-[#718096] tabular-nums mt-0.5">
                  {game.listings}
                </span>
              </div>
            ))}
          </div>

        </div>
      </section>


      {/* ==================================================
          5. CURATED INVENTORY SHOWCASE (TABBED)
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#F4F7FA]">
                Verified listings
              </h2>
              <p className="text-xs sm:text-sm text-[#98A4B5] mt-1">
                Audited digital assets available for instant escrow transfer
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 bg-[#141A22] rounded-xl border border-[#27313D]">
              {[
                { id: 'all', label: 'All listings' },
                { id: 'featured', label: 'Featured' },
                { id: 'deals', label: 'Discounted' },
                { id: 'valorant', label: 'Valorant' },
                { id: 'bgmi', label: 'BGMI' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-[#202936] text-[#F4F7FA] border border-[#27313D]'
                      : 'text-[#98A4B5] hover:text-[#F4F7FA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Bottom Catalog Action */}
          <div className="mt-8 pt-6 border-t border-[#27313D] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-[#718096] font-mono tabular-nums">
              Showing {displayedProducts.length} of {productList.length} verified listings
            </span>
            <button
              onClick={() => navigate('games')}
              className="btn-secondary px-5 py-2 text-xs font-semibold"
            >
              <span>Explore complete catalog</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>

        </div>
      </section>


      {/* ==================================================
          6. ESCROW VERIFICATION SPOTLIGHT (Substantive Proof)
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[#141A22] border border-[#27313D] p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-medium text-[#25D3C0]">
                  Inspection protocol
                </span>
                <h3 className="font-heading font-bold text-2xl sm:text-3xl text-[#F4F7FA] leading-tight">
                  How every transaction is secured from payment to final release.
                </h3>
                <p className="text-sm text-[#98A4B5] leading-relaxed">
                  Unlike direct peer-to-peer transfers, ValorVault holds your payment in trust. You receive direct access to verify skins, rank, and bind your own email before funds ever reach the seller.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <FileCheck2 className="w-4 h-4 text-[#25D3C0] shrink-0 mt-0.5" strokeWidth={1.75} />
                    <p className="text-xs text-[#98A4B5]">
                      <strong className="text-[#F4F7FA] font-medium">Original first email access:</strong> Listings include recovery receipts and full email handover.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#25D3C0] shrink-0 mt-0.5" strokeWidth={1.75} />
                    <p className="text-xs text-[#98A4B5]">
                      <strong className="text-[#F4F7FA] font-medium">48-hour warranty window:</strong> Full refund or replacement if account specs deviate from listing.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <KeyRound className="w-4 h-4 text-[#25D3C0] shrink-0 mt-0.5" strokeWidth={1.75} />
                    <p className="text-xs text-[#98A4B5]">
                      <strong className="text-[#F4F7FA] font-medium">Encrypted vault delivery:</strong> Passwords, backup codes, and migration guides stored securely.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => navigate('process')}
                    className="btn-secondary px-5 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <span>Read escrow documentation</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </button>
                </div>
              </div>

              {/* Security Metrics Panel */}
              <div className="lg:col-span-6 grid grid-cols-2 gap-3.5">
                <div className="bg-[#0B0F14] border border-[#27313D] rounded-xl p-5">
                  <span className="text-[11px] text-[#718096]">Inspection window</span>
                  <p className="font-heading font-bold text-2xl text-[#F4F7FA] mt-1 font-mono tabular-nums">48 hrs</p>
                  <p className="text-[11px] text-[#98A4B5] mt-1">Full protection to bind 2FA and test gameplay</p>
                </div>

                <div className="bg-[#0B0F14] border border-[#27313D] rounded-xl p-5">
                  <span className="text-[11px] text-[#718096]">Average delivery</span>
                  <p className="font-heading font-bold text-2xl text-[#25D3C0] mt-1 font-mono tabular-nums">7 mins</p>
                  <p className="text-[11px] text-[#98A4B5] mt-1">Automated dispatch after UPI confirmation</p>
                </div>

                <div className="bg-[#0B0F14] border border-[#27313D] rounded-xl p-5">
                  <span className="text-[11px] text-[#718096]">Account verification</span>
                  <p className="font-heading font-bold text-2xl text-[#F4F7FA] mt-1 font-mono tabular-nums">100%</p>
                  <p className="text-[11px] text-[#98A4B5] mt-1">Pre-audited for bans, locks, and original ownership</p>
                </div>

                <div className="bg-[#0B0F14] border border-[#27313D] rounded-xl p-5">
                  <span className="text-[11px] text-[#718096]">Platform fee</span>
                  <p className="font-heading font-bold text-2xl text-[#F4F7FA] mt-1 font-mono tabular-nums">0%</p>
                  <p className="text-[11px] text-[#98A4B5] mt-1">Zero buyer surcharge on direct UPI transfers</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>


      {/* ==================================================
          7. PROMOTION & COUPON CODE (CLEAN INTERACTION)
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[#141A22] border border-[#27313D] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <span className="text-xs font-medium text-[#25D3C0]">
                New buyer offer
              </span>
              <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#F4F7FA]">
                Save flat ₹50 on your first escrow purchase
              </h3>
              <p className="text-xs sm:text-sm text-[#98A4B5] leading-relaxed">
                Apply coupon code during checkout on any verified Valorant, BGMI, or digital account listing.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div
                onClick={handleCopyCoupon}
                className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0B0F14] border border-[#27313D] hover:border-[#354252] cursor-pointer transition-colors select-none"
                title="Click to copy coupon code"
              >
                <Tag className="w-4 h-4 text-[#25D3C0]" />
                <span className="font-mono font-bold text-sm text-[#F4F7FA] tracking-wider">FIRST50</span>
                {copiedCoupon ? (
                  <Check className="w-4 h-4 text-[#25D3C0]" />
                ) : (
                  <Copy className="w-4 h-4 text-[#718096]" />
                )}
              </div>

              <button
                onClick={() => navigate('games')}
                className="btn-primary px-5 py-2.5 text-xs font-semibold cursor-pointer"
              >
                Browse deals
              </button>
            </div>
          </div>
        </div>
      </section>


      {/* ==================================================
          8. REVIEWS & VERIFIED FEEDBACK
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="max-w-xl mb-8">
            <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#F4F7FA]">
              Verified buyer reviews
            </h2>
            <p className="text-xs sm:text-sm text-[#98A4B5] mt-1 font-sans">
              Feedback from gamers who completed transactions through our escrow desk
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.map((rev, idx) => (
              <div
                key={idx}
                className="bg-[#141A22] border border-[#27313D] hover:border-[#354252] rounded-xl p-5 flex flex-col justify-between transition-colors duration-150"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#718096] font-mono">{rev.date}</span>
                  </div>

                  <p className="text-xs text-[#98A4B5] leading-relaxed mb-4">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#27313D] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-[#F4F7FA]">{rev.name}</p>
                    <p className="text-[11px] text-[#718096]">{rev.game}</p>
                  </div>
                  <span className="text-[11px] text-[#25D3C0] font-medium">
                    Verified purchase
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>


      {/* ==================================================
          9. FREQUENTLY ASKED QUESTIONS
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[800px] mx-auto px-4 sm:px-6">
          
          <div className="mb-8">
            <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#F4F7FA]">
              Frequently asked questions
            </h2>
            <p className="text-xs sm:text-sm text-[#98A4B5] mt-1 font-sans">
              Answers to common questions regarding account verification, delivery, and warranty
            </p>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[#27313D] bg-[#141A22] rounded-xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left p-4 sm:p-4.5 flex items-center justify-between gap-4 font-heading font-medium text-sm text-[#F4F7FA] hover:text-[#25D3C0] transition-colors cursor-pointer bg-[#141A22]"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#25D3C0] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#718096] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-4.5 pb-4 text-xs text-[#98A4B5] leading-relaxed border-t border-[#27313D] pt-3 bg-[#0B0F14]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>


      {/* ==================================================
          10. REASSURING ESCROW FOOTER BAND (Replaces loud Marquee)
          ================================================== */}
      <section className="w-full bg-[#141A22] py-10 border-t border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <h3 className="font-heading font-bold text-lg sm:text-xl text-[#F4F7FA]">
              Ready to trade with escrow protection?
            </h3>
            <p className="text-xs sm:text-sm text-[#98A4B5] mt-1 max-w-xl">
              Every purchase includes our 48-hour inspection guarantee and dedicated human support desk.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('games')}
              className="btn-primary px-6 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <span>Explore all listings</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}

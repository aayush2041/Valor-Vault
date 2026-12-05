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
  KeyRound,
  ShieldAlert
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
      listings: '1,240 offers',
      badge: 'Popular'
    },
    {
      id: 'bgmi',
      name: 'BGMI',
      slug: 'bgmi',
      image: '/shopify_assets/logo_bgmi.png',
      category: 'BGMI',
      listings: '840 offers',
      badge: 'Hot'
    },
    {
      id: 'youtube',
      name: 'YouTube Channels',
      slug: 'youtube',
      image: '/shopify_assets/logo_youtube.svg',
      category: 'YouTube',
      listings: '320 offers',
      badge: 'Verified'
    },
    {
      id: 'pubg',
      name: 'PUBG Mobile',
      slug: 'pubg',
      image: '/shopify_assets/logo_pubg.svg',
      category: 'PUBG',
      listings: '510 offers',
      badge: 'Active'
    },
    {
      id: 'freefire',
      name: 'Free Fire',
      slug: 'freefire',
      image: '/shopify_assets/logo_freefire.png',
      category: 'Free Fire',
      listings: '430 offers',
      badge: 'Trending'
    }
  ];

  const trustBadges = [
    {
      icon: ShieldCheck,
      title: 'Escrow Protection',
      desc: 'Funds are safeguarded in escrow until you inspect credentials and verify access.'
    },
    {
      icon: Zap,
      title: 'Instant Vault Delivery',
      desc: 'Automated digital credential transfer to your vault immediately upon verification.'
    },
    {
      icon: FileCheck2,
      title: '100% Pre-Audited Accounts',
      desc: 'All listings are audited for original first email ownership and clean standing.'
    },
    {
      icon: Headphones,
      title: '24/7 Human Support',
      desc: 'Dedicated gaming support desk available 7 days a week (9:00 AM – 11:30 PM IST).'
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
      q: 'How does Escrow Protection safeguard my purchase?',
      a: 'When you place an order, your payment is held securely in escrow. Digital credentials are systematically transferred to your encrypted digital vault. Every purchase includes a free 10-day warranty (or optional 1-month extended warranty for ₹99) before transaction closure.'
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
      a: 'If you are banned or lose access within your active warranty window (10 days free, or 1 month for ₹99), our support desk issues a replacement or full refund. After the selected warranty period expires, no warranty applies.'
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
    <div className="w-full bg-[#09090B] text-[#9D9DA8] min-h-screen">
      
      {/* ==================================================
          1. HERO WITH ESCROW PROTECTION VALUE PROP
          ================================================== */}
      <section className="relative w-full min-h-[480px] sm:min-h-[540px] lg:h-[600px] bg-[#09090B] overflow-hidden flex items-center border-b border-[#232326]">
        {/* Right Artwork Container with Multi-Directional Dark Vignette */}
        <div className="absolute inset-y-0 right-0 w-full lg:w-[62%] z-0 overflow-hidden pointer-events-none">
          <picture>
            <source srcSet="/shopify_assets/hero.webp" type="image/webp" />
            <img
              src="/shopify_assets/hero.webp"
              alt="ValorVault Gaming Marketplace"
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
              background: 'linear-gradient(to right, #09090B 0%, rgba(9, 9, 11, 0.96) 28%, rgba(9, 9, 11, 0.65) 58%, rgba(9, 9, 11, 0.15) 85%, transparent 100%)'
            }}
          />
          {/* Right edge soft blend */}
          <div
            className="absolute inset-y-0 right-0 w-28 sm:w-40 pointer-events-none"
            style={{
              background: 'linear-gradient(to left, #09090B 0%, rgba(9, 9, 11, 0.75) 40%, transparent 100%)'
            }}
          />
          {/* Top edge soft blend */}
          <div
            className="absolute inset-x-0 top-0 h-24 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, #09090B 0%, rgba(9, 9, 11, 0.6) 30%, transparent 100%)'
            }}
          />
          {/* Bottom edge fade */}
          <div
            className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, transparent 0%, rgba(9, 9, 11, 0.7) 40%, #09090B 100%)'
            }}
          />
          {/* Radial dark vignette to harmonize artwork with charcoal/navy canvas */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 65% 45%, transparent 42%, rgba(9, 9, 11, 0.5) 75%, #09090B 100%)'
            }}
          />
          {/* Mobile dark overlay */}
          <div
            className="absolute inset-0 sm:hidden pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(9, 9, 11, 0.95) 0%, rgba(9, 9, 11, 0.88) 55%, #09090B 100%)'
            }}
          />
        </div>

        {/* Global Container */}
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 w-full flex items-center">
          <div className="w-full lg:w-[56%] flex flex-col items-start justify-center py-10 sm:py-16 lg:py-0">
            
            {/* Escrow Protection Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#101013] text-[#E3AF35] border border-[#232326] mb-5 shadow-xs">
              <ShieldCheck className="w-4 h-4 text-[#E3AF35]" />
              <span>100% Escrow Protection Guarantee</span>
            </div>

            {/* Hero Heading in High-Impact Eldorado Style */}
            <h1 className="font-heading font-extrabold text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-[56px] text-[#FAFAFA] tracking-tight leading-[1.12] sm:leading-[1.08] max-w-[640px] break-words">
              Buy & Sell Game Accounts <span className="text-[#E3AF35]">Safely.</span>
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base text-[#9D9DA8] leading-relaxed max-w-xl mt-3 sm:mt-4 font-sans">
              The premier marketplace for verified Valorant profiles, BGMI accounts, and digital assets. Trade securely with Escrow Protection, 10-day free warranty, instant delivery, and zero buyer surcharge on direct UPI.
            </p>

            {/* Eldorado Quick Game Selector Pills */}
            <div className="flex flex-wrap items-center gap-2 mt-5">
              <span className="text-xs text-[#64666A] font-semibold mr-1">Trending:</span>
              {games.slice(0, 4).map((g) => (
                <button
                  key={g.id}
                  onClick={() => navigate('games', { category: g.category })}
                  className="px-2.5 py-1 rounded bg-[#101013] hover:bg-[#17171B] border border-[#232326] hover:border-[#E3AF35] text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
                >
                  {g.name}
                </button>
              ))}
            </div>

            {/* Main CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-7 w-full sm:w-auto">
              <button
                onClick={() => navigate('games')}
                className="btn-primary px-7 py-3 text-sm font-bold cursor-pointer"
              >
                <span>Browse All Offers</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('process')}
                className="btn-secondary px-6 py-3 text-sm font-semibold cursor-pointer"
              >
                How Escrow Works
              </button>
            </div>

            {/* Escrow Trust Bar */}
            <div className="flex flex-wrap items-center gap-5 sm:gap-6 mt-8 pt-6 border-t border-[#232326] text-xs text-[#9D9DA8]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" strokeWidth={2} />
                <span className="text-[#FAFAFA] font-medium">10-Day Free Warranty</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" strokeWidth={2} />
                <span className="text-[#FAFAFA] font-medium">Original Email Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#E3AF35]" strokeWidth={2} />
                <span className="text-[#FAFAFA] font-medium">Instant Vault Release</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================
          2. LIVE TRANSACTIONS ACTIVITY TICKER
          ================================================== */}
      <section className="w-full bg-[#101013] border-b border-[#232326] py-2.5 text-xs overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0 text-[#E3AF35] font-bold text-xs uppercase tracking-wide">
            <Activity className="w-3.5 h-3.5 text-[#E3AF35]" strokeWidth={2} />
            <span>Recent Dispatches:</span>
          </div>

          <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar text-xs text-[#64666A]">
            {liveFeed.map((f, i) => (
              <div key={i} className="flex items-center gap-2 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span className="font-normal text-[#FAFAFA] truncate max-w-[220px]">{f.item}</span>
                <span className="font-mono text-[#E3AF35] tabular-nums font-bold">{f.price}</span>
                <span className="text-[11px] text-[#64666A]">({f.time})</span>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ==================================================
          3. ESCROW PROTECTION CORE PILLARS
          ================================================== */}
      <section className="w-full py-12 bg-[#09090B] border-b border-[#232326]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trustBadges.map((badge, idx) => {
              const Icon = badge.icon;
              return (
                <div
                  key={idx}
                  className="bg-[#101013] border border-[#232326] hover:border-[#E3AF35] rounded-xl p-5 flex items-start gap-3.5 transition-colors duration-150"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#17171B] text-[#E3AF35] border border-[#232326] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5 text-[#E3AF35]" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-sm text-[#FAFAFA]">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-[#9D9DA8] mt-1 leading-relaxed">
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
          4. BROWSE BY GAME (ELDORADO TILES)
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#09090B] border-b border-[#232326]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E3AF35]">
                Marketplace
              </span>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#FAFAFA] mt-0.5">
                Popular Game Titles
              </h2>
            </div>

            <button
              onClick={() => navigate('games')}
              className="text-xs font-bold text-[#E3AF35] hover:text-[#D19D28] flex items-center gap-1.5 transition-colors cursor-pointer group"
            >
              <span>View All Games</span>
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
                className="bg-[#101013] border border-[#232326] hover:border-[#E3AF35] rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-colors duration-150 relative group"
              >
                {/* Small Pill Badge */}
                <span className="absolute top-2.5 right-2.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#17171B] text-[#E3AF35] border border-[#232326]">
                  {game.badge}
                </span>

                <div className="w-full h-16 rounded-lg bg-[#09090B] border border-[#232326] flex items-center justify-center p-3 mb-3">
                  <img
                    src={game.image}
                    alt={game.name}
                    className="max-h-10 max-w-[100px] w-auto h-auto object-contain"
                    loading="lazy"
                  />
                </div>

                <h3 className="font-heading font-bold text-sm text-[#FAFAFA] group-hover:text-[#E3AF35] transition-colors">
                  {game.name}
                </h3>
                <span className="text-[11px] font-mono text-[#64666A] tabular-nums mt-0.5">
                  {game.listings}
                </span>
              </div>
            ))}
          </div>

        </div>
      </section>


      {/* ==================================================
          5. VERIFIED OFFERS CATALOG (ELDORADO TABBED VIEW)
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#09090B] border-b border-[#232326]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E3AF35]">
                Verified Marketplace
              </span>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#FAFAFA] mt-0.5">
                Active Listings & Accounts
              </h2>
            </div>

            {/* Filter Tabs in Eldorado Style */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 bg-[#101013] rounded-lg border border-[#232326]">
              {[
                { id: 'all', label: 'All Offers' },
                { id: 'featured', label: 'Featured' },
                { id: 'deals', label: 'Top Discounts' },
                { id: 'valorant', label: 'Valorant' },
                { id: 'bgmi', label: 'BGMI' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-[#E3AF35] text-[#09090B]'
                      : 'text-[#9D9DA8] hover:text-[#FAFAFA]'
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
          <div className="mt-8 pt-6 border-t border-[#232326] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-[#64666A] font-mono tabular-nums">
              Showing {displayedProducts.length} of {productList.length} verified listings
            </span>
            <button
              onClick={() => navigate('games')}
              className="btn-secondary px-5 py-2 text-xs font-bold"
            >
              <span>Explore Complete Catalog</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>

        </div>
      </section>


      {/* ==================================================
          6. ESCROW PROTECTION PROTOCOL SPOTLIGHT
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#09090B] border-b border-[#232326]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[#101013] border border-[#232326] p-6 sm:p-10 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E3AF35] uppercase tracking-wide">
                  <ShieldCheck className="w-4 h-4 text-[#E3AF35]" />
                  <span>Escrow Protection Protocol</span>
                </div>
                <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#FAFAFA] leading-tight">
                  How Every Transaction is Secured from Payment to Vault Release.
                </h3>
                <p className="text-sm text-[#9D9DA8] leading-relaxed">
                  Unlike risky peer-to-peer discord trades, ValorVault acts as your impartial escrow intermediary. Your funds remain safeguarded in our trust account until you inspect game skins, test login access, and bind your private recovery details.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <FileCheck2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" strokeWidth={2} />
                    <p className="text-xs text-[#9D9DA8]">
                      <strong className="text-[#FAFAFA] font-semibold">Original First Email Access:</strong> Accounts include first creation receipts, original email credentials, and full ownership handover.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" strokeWidth={2} />
                    <p className="text-xs text-[#9D9DA8]">
                      <strong className="text-[#FAFAFA] font-semibold">Flexible Account Warranty:</strong> Free 10-day warranty included with every order, or extend to 1 full month for ₹99. No warranty applies after expiration.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <KeyRound className="w-4 h-4 text-[#E3AF35] shrink-0 mt-0.5" strokeWidth={2} />
                    <p className="text-xs text-[#9D9DA8]">
                      <strong className="text-[#FAFAFA] font-semibold">Encrypted Vault Delivery:</strong> Passwords, backup keys, and step-by-step account migration instructions safely delivered to your personal vault.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => navigate('process')}
                    className="btn-secondary px-5 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    <span>Read Escrow Documentation</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </button>
                </div>
              </div>

              {/* Security Metrics Panel */}
              <div className="lg:col-span-6 grid grid-cols-2 gap-3.5">
                <div className="bg-[#09090B] border border-[#232326] rounded-xl p-5">
                  <span className="text-[11px] text-[#64666A] font-semibold uppercase">Free Warranty</span>
                  <p className="font-heading font-extrabold text-2xl text-[#FAFAFA] mt-1 font-mono tabular-nums">10 Days</p>
                  <p className="text-[11px] text-[#9D9DA8] mt-1">Or extend coverage to 1 month for ₹99</p>
                </div>

                <div className="bg-[#09090B] border border-[#232326] rounded-xl p-5">
                  <span className="text-[11px] text-[#64666A] font-semibold uppercase">Average Delivery</span>
                  <p className="font-heading font-extrabold text-2xl text-[#10B981] mt-1 font-mono tabular-nums">~7 mins</p>
                  <p className="text-[11px] text-[#9D9DA8] mt-1">Automated dispatch after UPI confirmation</p>
                </div>

                <div className="bg-[#09090B] border border-[#232326] rounded-xl p-5">
                  <span className="text-[11px] text-[#64666A] font-semibold uppercase">Account Verification</span>
                  <p className="font-heading font-extrabold text-2xl text-[#E3AF35] mt-1 font-mono tabular-nums">100%</p>
                  <p className="text-[11px] text-[#9D9DA8] mt-1">Audited for bans, locks, and original ownership</p>
                </div>

                <div className="bg-[#09090B] border border-[#232326] rounded-xl p-5">
                  <span className="text-[11px] text-[#64666A] font-semibold uppercase">Platform Fee</span>
                  <p className="font-heading font-extrabold text-2xl text-[#FAFAFA] mt-1 font-mono tabular-nums">0%</p>
                  <p className="text-[11px] text-[#9D9DA8] mt-1">Zero buyer surcharge on direct UPI transfers</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>


      {/* ==================================================
          7. PROMOTION & COUPON (ELDORADO GOLD BANNER)
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#09090B] border-b border-[#232326]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[#101013] border border-[#232326] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
            <div className="space-y-1.5 max-w-xl">
              <span className="text-xs font-bold text-[#E3AF35] uppercase tracking-wider">
                Special Buyer Discount
              </span>
              <h3 className="font-heading font-extrabold text-xl sm:text-2xl text-[#FAFAFA]">
                Save Flat ₹50 on Your First Escrow Order
              </h3>
              <p className="text-xs sm:text-sm text-[#9D9DA8] leading-relaxed">
                Apply coupon code during checkout on any verified Valorant, BGMI, or digital account listing.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div
                onClick={handleCopyCoupon}
                className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#09090B] border border-[#232326] hover:border-[#E3AF35] cursor-pointer transition-colors select-none"
                title="Click to copy coupon code"
              >
                <Tag className="w-4 h-4 text-[#E3AF35]" />
                <span className="font-mono font-bold text-sm text-[#FAFAFA] tracking-wider">FIRST50</span>
                {copiedCoupon ? (
                  <Check className="w-4 h-4 text-[#10B981]" />
                ) : (
                  <Copy className="w-4 h-4 text-[#64666A]" />
                )}
              </div>

              <button
                onClick={() => navigate('games')}
                className="btn-primary px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                Browse Offers
              </button>
            </div>
          </div>
        </div>
      </section>


      {/* ==================================================
          8. VERIFIED CUSTOMER REVIEWS
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#09090B] border-b border-[#232326]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          
          <div className="max-w-xl mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E3AF35]">
              Trust & Transparency
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#FAFAFA] mt-0.5">
              Verified Buyer Feedback
            </h2>
            <p className="text-xs sm:text-sm text-[#9D9DA8] mt-1 font-sans">
              Real feedback from gamers who traded verified accounts through our escrow desk
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.map((rev, idx) => (
              <div
                key={idx}
                className="bg-[#101013] border border-[#232326] hover:border-[#E3AF35] rounded-xl p-5 flex flex-col justify-between transition-colors duration-150"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#E3AF35] text-[#E3AF35]" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#64666A] font-mono">{rev.date}</span>
                  </div>

                  <p className="text-xs text-[#9D9DA8] leading-relaxed mb-4">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#232326] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#FAFAFA]">{rev.name}</p>
                    <p className="text-[11px] text-[#64666A]">{rev.game}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#10B981] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Verified Buyer</span>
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
      <section className="w-full py-12 lg:py-16 bg-[#09090B] border-b border-[#232326]">
        <div className="max-w-[800px] mx-auto px-4 sm:px-6">
          
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E3AF35]">
              Help & Support
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#FAFAFA] mt-0.5">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#9D9DA8] mt-1 font-sans">
              Clear answers to common questions about account delivery, verification, and warranty
            </p>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[#232326] bg-[#101013] rounded-xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left p-4 sm:p-4.5 flex items-center justify-between gap-4 font-heading font-semibold text-sm text-[#FAFAFA] hover:text-[#E3AF35] transition-colors cursor-pointer bg-[#101013]"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#E3AF35] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#64666A] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-4.5 pb-4 text-xs text-[#9D9DA8] leading-relaxed border-t border-[#232326] pt-3 bg-[#09090B]">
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
          10. REASSURING FOOTER GUARANTEE BAND
          ================================================== */}
      <section className="w-full bg-[#101013] py-12 border-t border-[#232326]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <h3 className="font-heading font-bold text-xl text-[#FAFAFA]">
              Ready to trade with 100% Escrow Protection?
            </h3>
            <p className="text-xs sm:text-sm text-[#9D9DA8] mt-1 max-w-xl">
              Every purchase includes our 10-day free warranty (or 1-month extended option), verified first email delivery, and 24/7 dedicated human support.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('games')}
              className="btn-primary px-7 py-3 text-xs font-bold cursor-pointer"
            >
              <span>Explore Marketplace Offers</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}

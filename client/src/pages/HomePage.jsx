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
  Clock,
  Sparkles,
  Award,
  TrendingUp,
  Activity
} from 'lucide-react';

export default function HomePage() {
  const { products, navigate } = useStore();
  const [selectedGame, setSelectedGame] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);

  const games = [
    {
      id: 'valorant',
      name: 'VALORANT',
      slug: 'valorant',
      image: '/shopify_assets/logo_valorant.svg',
      category: 'Valorant',
      listings: '1,248+ listings'
    },
    {
      id: 'bgmi',
      name: 'BGMI',
      slug: 'bgmi',
      image: '/shopify_assets/logo_bgmi.png',
      category: 'BGMI',
      listings: '840+ listings'
    },
    {
      id: 'youtube',
      name: 'YOUTUBE',
      slug: 'youtube',
      image: '/shopify_assets/logo_youtube.svg',
      category: 'YouTube',
      listings: '320+ channels'
    },
    {
      id: 'pubg',
      name: 'PUBG MOBILE',
      slug: 'pubg',
      image: '/shopify_assets/logo_pubg.svg',
      category: 'PUBG',
      listings: '512+ listings'
    },
    {
      id: 'freefire',
      name: 'FREE FIRE',
      slug: 'freefire',
      image: '/shopify_assets/logo_freefire.png',
      category: 'Free Fire',
      listings: '430+ listings'
    }
  ];

  const trustBadges = [
    {
      icon: Zap,
      title: 'Instant Delivery',
      desc: 'Automated digital vault credential release upon verification.'
    },
    {
      icon: Lock,
      title: 'Escrow Protection',
      desc: 'Funds are safeguarded until you inspect and verify access.'
    },
    {
      icon: Award,
      title: 'Verified Ownership',
      desc: 'All listings are audited for original email & clean status.'
    },
    {
      icon: Headphones,
      title: '24/7 Human Support',
      desc: 'Dedicated gaming support desk available 7 days a week.'
    }
  ];

  const liveFeed = [
    { item: 'VALORANT Kuronami Vandal Account', price: '₹4,499', time: '3m ago', region: 'AP' },
    { item: 'BGMI Glacier M416 + Fool Set Profile', price: '₹7,999', time: '9m ago', region: 'Global' },
    { item: 'YouTube 125k Monetized Channel', price: '₹18,500', time: '18m ago', region: 'Verified' },
    { item: 'VALORANT Prime 2.0 Karambit Account', price: '₹3,200', time: '26m ago', region: 'AP' }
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
      comment: 'Super fast delivery. Got the Kurogami Vandal account within 7 minutes of UTR submission. Full email access included.'
    },
    {
      name: 'Aditya K.',
      game: 'BGMI Glacier M416 Profile',
      rating: 5,
      date: '4 days ago',
      comment: 'Escrow system gave me full confidence. Checked the inventory, changed passwords, and confirmed the order. 10/10 service.'
    },
    {
      name: 'Samir V.',
      game: 'YouTube Monetized Channel',
      rating: 5,
      date: '1 week ago',
      comment: 'Primary ownership was transferred seamlessly. Clean AdSense link with zero strikes. Very professional team.'
    }
  ];

  const productList = Array.isArray(products) ? products : [];
  
  // Featured products (top items)
  const featuredProducts = productList.filter(p => p.is_featured || p.is_deal).slice(0, 4);
  const displayFeatured = featuredProducts.length > 0 ? featuredProducts : productList.slice(0, 4);

  // Best Sellers (deals or high discount)
  const bestSellers = productList
    .filter(p => Number(p.original_price || 0) > Number(p.price || 0) || p.is_deal)
    .slice(0, 4);
  const displayBestSellers = bestSellers.length > 0 ? bestSellers : productList.slice(4, 8);

  // New arrivals (latest items)
  const newArrivals = [...productList].reverse().slice(0, 4);

  return (
    <div className="w-full bg-[#0B0F14] text-[#98A4B5] min-h-screen">
      
      {/* ==================================================
          1. HERO & MAIN CTA
          ================================================== */}
      <section className="relative w-full min-h-[460px] sm:min-h-[500px] lg:h-[580px] bg-[#0B0F14] overflow-hidden flex items-center border-b border-[#27313D]">
        {/* Right Artwork Container */}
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
            className="absolute inset-y-0 right-0 w-24 sm:w-36 pointer-events-none"
            style={{
              background: 'linear-gradient(to left, #0B0F14 0%, rgba(11, 15, 20, 0.7) 35%, transparent 100%)'
            }}
          />
          {/* Top edge soft blend */}
          <div
            className="absolute inset-x-0 top-0 h-20 pointer-events-none"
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
              background: 'radial-gradient(circle at 65% 45%, transparent 42%, rgba(11, 15, 20, 0.45) 75%, #0B0F14 100%)'
            }}
          />
          {/* Mobile dark overlay */}
          <div
            className="absolute inset-0 sm:hidden pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(11, 15, 20, 0.94) 0%, rgba(11, 15, 20, 0.85) 55%, #0B0F14 100%)'
            }}
          />
        </div>

        {/* Global Container */}
        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 w-full flex items-center">
          <div className="w-full lg:w-[54%] flex flex-col items-start justify-center py-10 sm:py-14 lg:py-0">
            
            {/* Small Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold tracking-wide uppercase bg-[#202936] text-[#98A4B5] border border-[#27313D] mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D3C0] animate-pulse" />
              <span>⚡ #1 Verified Gaming Escrow Marketplace</span>
            </div>

            {/* Hero Heading */}
            <h1 className="font-heading font-extrabold text-[32px] xs:text-4xl sm:text-5xl lg:text-[58px] text-[#F4F7FA] tracking-[-0.035em] leading-[1.04] sm:leading-[0.98] uppercase max-w-[650px]">
              YOUR GAMING.
              <br />
              <span className="text-[#25D3C0]">
                YOUR VAULT.
              </span>
            </h1>

            {/* Description */}
            <p className="text-[14px] sm:text-[16px] text-[#98A4B5] leading-relaxed max-w-lg mt-3 sm:mt-4 font-sans">
              Buy and sell audited Valorant accounts, BGMI profiles, and digital gaming assets with automated escrow protection and instant encrypted delivery.
            </p>

            {/* Main CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-6 sm:mt-8 w-full sm:w-auto">
              <button
                onClick={() => navigate('games')}
                className="btn-primary px-8 py-3.5 text-sm"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('process')}
                className="btn-secondary px-7 py-3.5 text-sm"
              >
                How Escrow Works
              </button>
            </div>

            {/* Mini Trust Bar */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-8 pt-6 border-t border-[#27313D] text-xs text-[#718096]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#25D3C0]" />
                <span className="font-bold text-[#F4F7FA]">48h Inspection Warranty</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#25D3C0]" />
                <span className="font-bold text-[#F4F7FA]">100% Verified Ownership</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#25D3C0]" />
                <span className="font-bold text-[#F4F7FA]">Instant Vault Release</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================
          1B. LIVE RECENT DISPATCHES TICKER
          ================================================== */}
      <section className="w-full bg-[#141A22] border-b border-[#27313D] py-3 text-xs overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0 text-[#25D3C0] font-extrabold uppercase tracking-wider text-[11px]">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>Live Vault Dispatches:</span>
          </div>

          <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar text-[12px] text-[#718096]">
            {liveFeed.map((f, i) => (
              <div key={i} className="flex items-center gap-2 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#25D3C0]" />
                <span className="font-medium text-[#F4F7FA] truncate max-w-[200px]">{f.item}</span>
                <span className="font-mono font-bold text-[#25D3C0]">{f.price}</span>
                <span className="text-[10px] text-[#718096]">({f.time})</span>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ==================================================
          2. TRUST SECTION
          ================================================== */}
      <section className="w-full py-10 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trustBadges.map((badge, idx) => {
              const Icon = badge.icon;
              return (
                <div
                  key={idx}
                  className="bg-[#141A22] border border-[#27313D] hover:border-[#354252] rounded-2xl p-5 flex items-start gap-3.5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#202936] text-[#25D3C0] border border-[#27313D] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-sm text-[#F4F7FA] uppercase tracking-tight">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-[#718096] mt-1 leading-relaxed">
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
          3. CATEGORIES / POPULAR GAMES
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#25D3C0]">
                Game Hub
              </span>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F4F7FA] uppercase tracking-tight mt-1">
                Browse By Game
              </h2>
            </div>

            <button
              onClick={() => navigate('games')}
              className="text-xs font-bold uppercase tracking-wider text-[#25D3C0] hover:text-[#32E2CE] flex items-center gap-1.5 transition-colors cursor-pointer group"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {games.map((game) => (
              <div
                key={game.id}
                onClick={() => {
                  setSelectedGame(game.slug);
                  navigate('games', { category: game.category });
                }}
                className="bg-[#141A22] border border-[#27313D] hover:border-[#25D3C0]/40 rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer select-none group transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="w-full h-18 rounded-xl bg-[#0B0F14] border border-[#27313D] flex items-center justify-center p-3 mb-3 group-hover:border-[#25D3C0]/40 transition-colors">
                  <img
                    src={game.image}
                    alt={game.name}
                    className="max-h-11 max-w-[110px] w-auto h-auto object-contain transition-transform group-hover:scale-105"
                    loading="lazy"
                  />
                </div>

                <h3 className="font-heading font-bold text-sm text-[#F4F7FA] group-hover:text-[#25D3C0] uppercase tracking-wide transition-colors">
                  {game.name}
                </h3>
                <span className="text-[11px] text-[#718096] mt-0.5">
                  {game.listings}
                </span>
              </div>
            ))}
          </div>

        </div>
      </section>


      {/* ==================================================
          4. FEATURED PRODUCTS
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#25D3C0]">
                Curated
              </span>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F4F7FA] uppercase tracking-tight mt-1">
                Featured Listings
              </h2>
              <p className="text-xs sm:text-sm text-[#718096] mt-1">
                Top audited gaming assets verified by our escrow team
              </p>
            </div>

            <button
              onClick={() => navigate('games')}
              className="btn-secondary px-5 py-2 text-xs font-bold uppercase tracking-wider self-start sm:self-auto"
            >
              Browse All ({productList.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {displayFeatured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

        </div>
      </section>


      {/* ==================================================
          5. BEST SELLERS / HOT DEALS
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#F05B67] bg-[#F05B67]/15 px-2.5 py-0.5 rounded-md border border-[#F05B67]/30 mb-1">
                <Sparkles className="w-3 h-3" />
                <span>Limited Deals</span>
              </div>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F4F7FA] uppercase tracking-tight mt-1">
                Best Sellers & Top Discounts
              </h2>
              <p className="text-xs sm:text-sm text-[#718096] mt-1">
                High-tier inventory with special promotional pricing
              </p>
            </div>

            <button
              onClick={() => navigate('games', { is_deal: 'true' })}
              className="text-xs font-bold uppercase tracking-wider text-[#25D3C0] hover:text-[#32E2CE] flex items-center gap-1.5 transition-colors cursor-pointer group"
            >
              <span>See All Deals</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {displayBestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

        </div>
      </section>


      {/* ==================================================
          6. NEW ARRIVALS
          ================================================== */}
      {newArrivals.length > 0 && (
        <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#25D3C0]">
                  Just Added
                </span>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F4F7FA] uppercase tracking-tight mt-1">
                  New Arrivals
                </h2>
                <p className="text-xs sm:text-sm text-[#718096] mt-1">
                  Freshly audited inventory uploaded in the last 24 hours
                </p>
              </div>

              <button
                onClick={() => navigate('games')}
                className="text-xs font-bold uppercase tracking-wider text-[#25D3C0] hover:text-[#32E2CE] flex items-center gap-1.5 transition-colors cursor-pointer group"
              >
                <span>View Full Catalog</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

          </div>
        </section>
      )}


      {/* ==================================================
          7. SPECIAL PROMO / OFFER BANNER
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-r from-[#141A22] via-[#202936] to-[#141A22] border border-[#27313D] p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#202936] text-[#98A4B5] border border-[#27313D]">
                <Tag className="w-3.5 h-3.5 text-[#25D3C0]" />
                <span>Special Promotion</span>
              </div>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight text-[#F4F7FA]">
                Use Coupon Code <span className="text-[#25D3C0]">FIRST50</span>
              </h2>
              <p className="text-sm text-[#98A4B5] leading-relaxed font-sans">
                Enjoy flat ₹50 OFF on your first escrow purchase. Valid on all Valorant and BGMI verified accounts.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 z-10 shrink-0">
              <button
                onClick={() => navigate('games')}
                className="btn-primary px-8 py-3.5 text-sm"
              >
                Apply Coupon Now
              </button>
            </div>

            {/* Subtle Accent Glow */}
            <div className="absolute right-0 top-0 w-80 h-80 bg-[#25D3C0]/5 rounded-full blur-3xl pointer-events-none" />
          </div>
        </div>
      </section>


      {/* ==================================================
          8. REVIEWS / TESTIMONIALS
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14] border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#25D3C0]">
              Trust & Transparency
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F4F7FA] uppercase tracking-tight mt-1">
              Verified Customer Reviews
            </h2>
            <p className="text-xs sm:text-sm text-[#718096] mt-1.5 font-sans">
              Read feedback from gamers who purchased verified accounts through our escrow desk
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.map((rev, idx) => (
              <div
                key={idx}
                className="bg-[#141A22] border border-[#27313D] rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:border-[#354252] transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#718096]">{rev.date}</span>
                  </div>

                  <p className="text-xs text-[#98A4B5] leading-relaxed mb-4">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#27313D] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#F4F7FA]">{rev.name}</p>
                    <p className="text-[11px] text-[#718096]">{rev.game}</p>
                  </div>
                  <span className="badge-verified">
                    Verified Buyer
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>


      {/* ==================================================
          9. FREQUENTLY ASKED QUESTIONS (FAQ)
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0F14]">
        <div className="max-w-[800px] mx-auto px-4 sm:px-6">
          
          <div className="text-center mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#25D3C0]">
              Help & Information
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F4F7FA] uppercase tracking-tight mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#718096] mt-1.5 font-sans">
              Everything you need to know about our escrow protection and delivery process
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[#27313D] bg-[#141A22] rounded-2xl overflow-hidden transition-all duration-150"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-heading font-bold text-sm text-[#F4F7FA] hover:text-[#25D3C0] transition-colors cursor-pointer bg-[#141A22]"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#25D3C0] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#718096] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 text-xs text-[#98A4B5] leading-relaxed border-t border-[#27313D] pt-3 bg-[#0B0F14]">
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
          10. MARQUEE BAR
          ================================================== */}
      <section
        onClick={() => navigate('games')}
        className="w-full bg-[#0B0F14] text-white py-4 overflow-hidden cursor-pointer select-none border-t border-[#27313D] hover:bg-[#141A22] transition-colors"
      >
        <div className="animate-marquee whitespace-nowrap flex items-center gap-6 sm:gap-12 font-heading font-extrabold text-lg sm:text-2xl uppercase tracking-wider">
          {[...Array(12)].map((_, i) => (
            <span key={i} className="flex items-center gap-5 sm:gap-8">
              <span className="text-[#F4F7FA]">EXPLORE VERIFIED ACCOUNTS</span>
              <span className="text-[#25D3C0] text-lg sm:text-xl">•</span>
            </span>
          ))}
        </div>
      </section>

    </div>
  );
}

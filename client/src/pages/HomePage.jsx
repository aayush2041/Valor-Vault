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
  Award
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
    <div className="w-full bg-[#090A0F] text-[#CBD5E1] min-h-screen">
      
      {/* ==================================================
          1. HERO & MAIN CTA
          ================================================== */}
      <section className="relative w-full min-h-[460px] sm:min-h-[500px] lg:h-[560px] bg-[#090A0F] overflow-hidden flex items-center border-b border-[#1A1E2E]">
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
              className="w-full h-full object-cover object-right-top opacity-75 sm:opacity-85 mix-blend-screen"
            />
          </picture>
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to right, #090A0F 0%, rgba(9, 10, 15, 0.95) 25%, rgba(9, 10, 15, 0.65) 55%, rgba(9, 10, 15, 0.15) 85%, transparent 100%)'
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, transparent 0%, rgba(9, 10, 15, 0.7) 40%, #090A0F 100%)'
            }}
          />
          <div
            className="absolute inset-0 sm:hidden pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(9, 10, 15, 0.95) 0%, rgba(9, 10, 15, 0.88) 55%, #090A0F 100%)'
            }}
          />
        </div>

        {/* Global Container */}
        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 w-full flex items-center">
          <div className="w-full lg:w-[54%] flex flex-col items-start justify-center py-10 sm:py-14 lg:py-0">
            
            {/* Small Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold tracking-wide uppercase bg-[#7C4DFF]/15 text-[#A78BFA] border border-[#7C4DFF]/30 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7C4DFF] animate-pulse" />
              <span>⚡ #1 Verified Gaming Escrow Marketplace</span>
            </div>

            {/* Hero Heading */}
            <h1 className="font-heading font-extrabold text-[32px] xs:text-4xl sm:text-5xl lg:text-[58px] text-[#F8FAFC] tracking-[-0.035em] leading-[1.04] sm:leading-[0.98] uppercase max-w-[650px]">
              YOUR GAMING.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A78BFA] via-[#7C4DFF] to-[#6366F1]">
                YOUR VAULT.
              </span>
            </h1>

            {/* Description */}
            <p className="text-[14px] sm:text-[16px] text-[#94A3B8] leading-relaxed max-w-lg mt-3 sm:mt-4 font-sans">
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
            <div className="flex items-center gap-6 mt-8 pt-6 border-t border-[#1E2335] text-xs text-[#94A3B8]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-[#F8FAFC]">48h Warranty</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-[#F8FAFC]">100% Verified</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#A78BFA]" />
                <span className="font-bold text-[#F8FAFC]">Instant Vault</span>
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* ==================================================
          2. TRUST SECTION
          ================================================== */}
      <section className="w-full py-10 bg-[#090A0F] border-b border-[#1A1E2E]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trustBadges.map((badge, idx) => {
              const Icon = badge.icon;
              return (
                <div
                  key={idx}
                  className="bg-[#12151F] border border-[#222738] hover:border-[#7C4DFF]/50 rounded-2xl p-5 flex items-start gap-3.5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#7C4DFF]/15 text-[#A78BFA] border border-[#7C4DFF]/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-sm text-[#F8FAFC] uppercase tracking-tight">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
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
      <section className="w-full py-12 lg:py-16 bg-[#090A0F] border-b border-[#1A1E2E]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#A78BFA]">
                Game Hub
              </span>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F8FAFC] uppercase tracking-tight mt-1">
                Browse By Game
              </h2>
            </div>

            <button
              onClick={() => navigate('games')}
              className="text-xs font-bold uppercase tracking-wider text-[#A78BFA] hover:text-[#C4B5FD] flex items-center gap-1.5 transition-colors cursor-pointer group"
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
                className="bg-[#12151F] border border-[#222738] hover:border-[#7C4DFF]/60 rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer select-none group transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="w-full h-18 rounded-xl bg-[#090A0F] border border-[#1E2335] flex items-center justify-center p-3 mb-3 group-hover:border-[#7C4DFF]/40 transition-colors">
                  <img
                    src={game.image}
                    alt={game.name}
                    className="max-h-11 max-w-[110px] w-auto h-auto object-contain transition-transform group-hover:scale-105"
                    loading="lazy"
                  />
                </div>

                <h3 className="font-heading font-bold text-sm text-[#F8FAFC] group-hover:text-[#A78BFA] uppercase tracking-wide transition-colors">
                  {game.name}
                </h3>
                <span className="text-[11px] text-[#64748B] mt-0.5">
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
      <section className="w-full py-12 lg:py-16 bg-[#090A0F] border-b border-[#1A1E2E]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#A78BFA]">
                Curated
              </span>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F8FAFC] uppercase tracking-tight mt-1">
                Featured Listings
              </h2>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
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
      <section className="w-full py-12 lg:py-16 bg-[#0B0D14] border-b border-[#1A1E2E]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-rose-400 bg-rose-500/15 px-2.5 py-0.5 rounded-md border border-rose-500/30 mb-1">
                <Sparkles className="w-3 h-3" />
                <span>Limited Deals</span>
              </div>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F8FAFC] uppercase tracking-tight mt-1">
                Best Sellers & Top Discounts
              </h2>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                High-tier inventory with special promotional pricing
              </p>
            </div>

            <button
              onClick={() => navigate('games', { is_deal: 'true' })}
              className="text-xs font-bold uppercase tracking-wider text-[#A78BFA] hover:text-[#C4B5FD] flex items-center gap-1.5 transition-colors cursor-pointer group"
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
        <section className="w-full py-12 lg:py-16 bg-[#090A0F] border-b border-[#1A1E2E]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#A78BFA]">
                  Just Added
                </span>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F8FAFC] uppercase tracking-tight mt-1">
                  New Arrivals
                </h2>
                <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                  Freshly audited inventory uploaded in the last 24 hours
                </p>
              </div>

              <button
                onClick={() => navigate('games')}
                className="text-xs font-bold uppercase tracking-wider text-[#A78BFA] hover:text-[#C4B5FD] flex items-center gap-1.5 transition-colors cursor-pointer group"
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
      <section className="w-full py-12 lg:py-16 bg-[#090A0F] border-b border-[#1A1E2E]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-r from-[#12151F] via-[#181C2A] to-[#1E2338] border border-[#262C3F] p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#7C4DFF]/20 text-[#A78BFA] border border-[#7C4DFF]/30">
                <Tag className="w-3.5 h-3.5" />
                <span>Special Promotion</span>
              </div>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight text-[#F8FAFC]">
                Use Coupon Code <span className="text-[#A78BFA]">FIRST50</span>
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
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

            {/* Background Accent Glow */}
            <div className="absolute right-0 top-0 w-80 h-80 bg-[#7C4DFF]/15 rounded-full blur-3xl pointer-events-none" />
          </div>
        </div>
      </section>


      {/* ==================================================
          8. REVIEWS / TESTIMONIALS
          ================================================== */}
      <section className="w-full py-12 lg:py-16 bg-[#0B0D14] border-b border-[#1A1E2E]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#A78BFA]">
              Trust & Transparency
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F8FAFC] uppercase tracking-tight mt-1">
              Verified Customer Reviews
            </h2>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1.5">
              Read feedback from gamers who purchased verified accounts through our escrow desk
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.map((rev, idx) => (
              <div
                key={idx}
                className="bg-[#12151F] border border-[#222738] rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:border-[#7C4DFF]/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#64748B]">{rev.date}</span>
                  </div>

                  <p className="text-xs text-[#CBD5E1] leading-relaxed mb-4">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1E2335] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#F8FAFC]">{rev.name}</p>
                    <p className="text-[11px] text-[#64748B]">{rev.game}</p>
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
      <section className="w-full py-12 lg:py-16 bg-[#090A0F]">
        <div className="max-w-[800px] mx-auto px-4 sm:px-6">
          
          <div className="text-center mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#A78BFA]">
              Help & Information
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F8FAFC] uppercase tracking-tight mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1.5">
              Everything you need to know about our escrow protection and delivery process
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[#222738] bg-[#12151F] rounded-2xl overflow-hidden transition-all duration-150"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-heading font-bold text-sm text-[#F8FAFC] hover:text-[#A78BFA] transition-colors cursor-pointer bg-[#12151F]"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#A78BFA] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 text-xs text-[#CBD5E1] leading-relaxed border-t border-[#1E2335] pt-3 bg-[#0E1017]">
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
        className="w-full bg-[#07080C] text-white py-4 overflow-hidden cursor-pointer select-none border-t border-[#1A1E2E] hover:bg-[#0E1017] transition-colors"
      >
        <div className="animate-marquee whitespace-nowrap flex items-center gap-6 sm:gap-12 font-heading font-extrabold text-lg sm:text-2xl uppercase tracking-wider">
          {[...Array(12)].map((_, i) => (
            <span key={i} className="flex items-center gap-5 sm:gap-8">
              <span>EXPLORE VERIFIED ACCOUNTS</span>
              <span className="text-[#7C4DFF] text-lg sm:text-xl">•</span>
            </span>
          ))}
        </div>
      </section>

    </div>
  );
}

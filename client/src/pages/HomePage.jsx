import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import {
  ValorantLogo,
  BgmiLogo,
  PubgLogo,
  FreeFireLogo,
  YoutubeLogo,
  Cs2Logo,
  CodLogo
} from '../components/GameLogos';
import {
  ShieldCheck,
  Zap,
  Lock,
  Headphones,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Search,
  PlusCircle,
  TrendingUp,
  Clock,
  Award,
  Layers,
  Coins,
  Shield,
  HelpCircle
} from 'lucide-react';

export default function HomePage() {
  const { products, navigate, currentUser, setAuthModalOpen, setAuthModalMode } = useStore();
  const [selectedGame, setSelectedGame] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);

  // Real games available on ValorVault with real imagery
  const popularGames = [
    {
      id: 'valorant',
      name: 'VALORANT',
      slug: 'valorant',
      category: 'Valorant',
      image: '/shopify_assets/cat_valorant.webp',
      logo: ValorantLogo,
      listings: '1,248 Listings',
      highlight: 'Immortal & VP Keys'
    },
    {
      id: 'bgmi',
      name: 'BGMI',
      slug: 'bgmi',
      category: 'BGMI',
      image: '/shopify_assets/cat_bgmi.webp',
      logo: BgmiLogo,
      listings: '832 Listings',
      highlight: 'Glacier M416 & UC'
    },
    {
      id: 'pubg',
      name: 'PUBG MOBILE',
      slug: 'pubg',
      category: 'PUBG',
      image: '/shopify_assets/cat_pubg.webp',
      logo: PubgLogo,
      listings: '521 Listings',
      highlight: 'X-Suits & UC Packs'
    },
    {
      id: 'freefire',
      name: 'FREE FIRE',
      slug: 'freefire',
      category: 'Free Fire',
      image: '/shopify_assets/cat_freefire.webp',
      logo: FreeFireLogo,
      listings: '430 Listings',
      highlight: 'Evo Guns & Diamonds'
    },
    {
      id: 'youtube',
      name: 'YOUTUBE',
      slug: 'youtube',
      category: 'YouTube',
      image: '/shopify_assets/cat_youtube.webp',
      logo: YoutubeLogo,
      listings: '184 Listings',
      highlight: 'Monetized Channels'
    }
  ];

  // Trust Indicators
  const trustBadges = [
    {
      icon: ShieldCheck,
      title: '100% Escrow Protection',
      desc: 'Funds held securely until you verify and secure account login.'
    },
    {
      icon: Zap,
      title: 'Instant Digital Delivery',
      desc: 'Credentials and voucher codes dispatched directly to your private vault.'
    },
    {
      icon: CheckCircle2,
      title: 'Verified Sellers',
      desc: 'Every seller undergoes KYC and historical transaction verification.'
    },
    {
      icon: Headphones,
      title: '24/7 Dedicated Support',
      desc: 'Live dispute resolution and support from verified gaming specialists.'
    }
  ];

  // How ValorVault Works - Typography and icons only, no generic stock photos!
  const processSteps = [
    {
      num: '01',
      title: 'BUY',
      sub: 'Find the product you want.',
      desc: 'Browse verified game accounts, rank tiers, or instant in-game currency vouchers with transparent specs.'
    },
    {
      num: '02',
      title: 'VERIFY',
      sub: 'Review product and seller info.',
      desc: 'Examine actual uncropped inventory screenshots, level, verified seller rating, and escrow warranty terms.'
    },
    {
      num: '03',
      title: 'PAY',
      sub: 'Complete purchase securely.',
      desc: 'Pay instantly via UPI (GPay, PhonePe, Paytm) or Bank Transfer with automated escrow hold.'
    },
    {
      num: '04',
      title: 'RECEIVE',
      sub: 'Get your digital product.',
      desc: 'Credentials and prepaid keys unseal instantly inside your encrypted Customer Vault with email confirmation.'
    }
  ];

  // FAQs
  const faqs = [
    {
      q: 'How does ValorVault Escrow protect my purchase?',
      a: 'When you purchase an account or currency, your payment is held in escrow by ValorVault. The seller does not receive the funds until you have received the credentials, verified the in-game inventory, and updated your recovery email/password.'
    },
    {
      q: 'How fast do I receive my account login details or currency?',
      a: 'Instant to 15 minutes! Automated account listings and Riot/Krafton digital vouchers are dispatched directly to your Customer Vault immediately after payment verification.'
    },
    {
      q: 'Can I change the email and password on purchased accounts?',
      a: 'Yes. All game accounts listed as "Full Access" on ValorVault come with changeable first email and recovery settings. Full step-by-step instructions are provided in your vault delivery.'
    },
    {
      q: 'How do I sell my gaming account or currency vouchers?',
      a: 'Click "Start Selling" or visit your account dashboard. Create a listing with real uncropped inventory screenshots, set your price, and list for free. You only pay a minimal platform fee upon a successful sale.'
    },
    {
      q: 'What payment methods are supported on ValorVault?',
      a: 'We support all major Indian UPI applications (Google Pay, PhonePe, Paytm, BHIM, CRED) and direct IMPS/NEFT Bank Transfers with 12-digit UTR verification.'
    }
  ];

  const productList = Array.isArray(products) ? products : [];

  const filteredProducts = selectedGame === 'all'
    ? productList
    : productList.filter((p) => {
        const cat = (p.category || p.category_name || p.category_slug || '').toLowerCase();
        return cat.includes(selectedGame.toLowerCase());
      });

  const recentlyAdded = [...productList].reverse().slice(0, 4);
  const bestSellers = productList.filter((p) => p.is_deal || Number(p.price) > 1500).slice(0, 4);

  return (
    <div className="w-full bg-[#0B0E14] text-slate-300 min-h-screen font-sans selection:bg-[#7C4DFF] selection:text-white">
      
      {/* ==================================================
          1. HERO SECTION (Real Game Collage, Exact Spec Copy)
          ================================================== */}
      <section className="relative w-full border-b border-[#1A2232] bg-gradient-to-b from-[#0F1420] via-[#0B0E14] to-[#0B0E14] overflow-hidden py-12 lg:py-20">
        
        {/* Subtle background ambient mesh */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#7C4DFF]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-72 h-72 bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Column: Headline & Action */}
            <div className="lg:col-span-6 flex flex-col items-start">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#181E2C] text-[#A78BFA] border border-[#7C4DFF]/30 mb-6 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Verified Gaming Escrow Marketplace</span>
              </div>

              {/* Exact Headline from user prompt */}
              <h1 className="font-heading font-black text-4xl sm:text-5xl lg:text-[58px] text-white tracking-[-0.03em] leading-[1.05] uppercase">
                Your Gaming.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-white">
                  Your Vault.
                </span>
              </h1>

              {/* Exact Supporting Text from user prompt */}
              <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-lg mt-5 font-sans">
                Buy trusted gaming accounts, in-game currency and digital gaming products in one secure marketplace.
              </p>

              {/* CTAs: Exact "Explore Marketplace" and "Start Selling" */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mt-8 w-full sm:w-auto">
                <button
                  onClick={() => navigate('games')}
                  className="px-8 py-3.5 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-[0_4px_20px_rgba(124,77,255,0.4)] transition-all duration-200 hover:-translate-y-[1px] cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    if (currentUser) {
                      navigate('account', { tab: 'listings' });
                    } else {
                      setAuthModalMode('signup');
                      setAuthModalOpen(true);
                    }
                  }}
                  className="px-7 py-3.5 bg-[#161B26] hover:bg-[#1E2536] text-white border border-[#232B3E] hover:border-slate-500 font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all duration-200 hover:-translate-y-[1px] cursor-pointer flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-4 h-4 text-[#A78BFA]" />
                  <span>Start Selling</span>
                </button>
              </div>

              {/* Quick stats under CTAs */}
              <div className="grid grid-cols-3 gap-6 pt-8 mt-8 border-t border-[#1E2536] w-full max-w-md text-left">
                <div>
                  <div className="font-heading font-black text-xl text-white">50K+</div>
                  <div className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">Active Gamers</div>
                </div>
                <div>
                  <div className="font-heading font-black text-xl text-emerald-400">100%</div>
                  <div className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">Escrow Protected</div>
                </div>
                <div>
                  <div className="font-heading font-black text-xl text-[#A78BFA]">&lt; 15m</div>
                  <div className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">Avg. Delivery</div>
                </div>
              </div>

            </div>

            {/* Right Column: Authentic Mosaic/Grid of REAL games available on ValorVault */}
            <div className="lg:col-span-6">
              <div className="relative grid grid-cols-2 gap-3.5 sm:gap-4 p-2 sm:p-4 rounded-3xl bg-[#0D1119] border border-[#1A2232] shadow-2xl">
                
                {/* Tile 1: Valorant (Real official artwork) */}
                <div
                  onClick={() => navigate('games', { category: 'valorant' })}
                  className="group relative col-span-2 sm:col-span-1 h-44 sm:h-52 rounded-2xl overflow-hidden cursor-pointer border border-[#1E2536] hover:border-[#FF4655]/60 transition-all duration-300"
                >
                  <img
                    src="/shopify_assets/cat_valorant.webp"
                    alt="Valorant Marketplace"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/40 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <ValorantLogo className="w-7 h-7" color="#FF4655" />
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Valorant</span>
                      <p className="font-heading font-extrabold text-sm text-white">Accounts & VP</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 bg-black/60 px-2 py-0.5 rounded-md">
                      1,248
                    </span>
                  </div>
                </div>

                {/* Tile 2: BGMI (Real official artwork) */}
                <div
                  onClick={() => navigate('games', { category: 'bgmi' })}
                  className="group relative col-span-2 sm:col-span-1 h-44 sm:h-52 rounded-2xl overflow-hidden cursor-pointer border border-[#1E2536] hover:border-amber-500/60 transition-all duration-300"
                >
                  <img
                    src="/shopify_assets/cat_bgmi.webp"
                    alt="BGMI Marketplace"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/40 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <BgmiLogo className="w-7 h-7" />
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">BGMI</span>
                      <p className="font-heading font-extrabold text-sm text-white">Glacier & UC</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 bg-black/60 px-2 py-0.5 rounded-md">
                      832
                    </span>
                  </div>
                </div>

                {/* Tile 3: PUBG Mobile (Real artwork) */}
                <div
                  onClick={() => navigate('games', { category: 'pubg' })}
                  className="group relative h-36 sm:h-40 rounded-2xl overflow-hidden cursor-pointer border border-[#1E2536] hover:border-[#F1A80A]/60 transition-all duration-300"
                >
                  <img
                    src="/shopify_assets/cat_pubg.webp"
                    alt="PUBG Mobile"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/40 to-transparent" />
                  <div className="absolute top-2.5 left-2.5">
                    <PubgLogo className="w-6 h-6" />
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-[#F1A80A] uppercase tracking-wider">PUBG</span>
                      <p className="font-heading font-extrabold text-xs text-white">Global & UC</p>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 bg-black/60 px-1.5 py-0.5 rounded-md">
                      521
                    </span>
                  </div>
                </div>

                {/* Tile 4: Free Fire (Real artwork) */}
                <div
                  onClick={() => navigate('games', { category: 'freefire' })}
                  className="group relative h-36 sm:h-40 rounded-2xl overflow-hidden cursor-pointer border border-[#1E2536] hover:border-orange-500/60 transition-all duration-300"
                >
                  <img
                    src="/shopify_assets/cat_freefire.webp"
                    alt="Free Fire"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/40 to-transparent" />
                  <div className="absolute top-2.5 left-2.5">
                    <FreeFireLogo className="w-6 h-6" />
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-orange-400 uppercase tracking-wider">Free Fire</span>
                      <p className="font-heading font-extrabold text-xs text-white">Evo Guns & Diamonds</p>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 bg-black/60 px-1.5 py-0.5 rounded-md">
                      430
                    </span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>


      {/* ==================================================
          2. TRUST INDICATORS SECTION
          ================================================== */}
      <section className="w-full py-8 bg-[#0D1119] border-b border-[#1A2232]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trustBadges.map((badge, idx) => {
              const Icon = badge.icon;
              return (
                <div
                  key={idx}
                  className="bg-[#121620] border border-[#1E2536] hover:border-[#7C4DFF]/40 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#7C4DFF]/15 border border-[#7C4DFF]/30 text-[#A78BFA] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-extrabold text-xs uppercase tracking-wider text-white">
                      {badge.title}
                    </h3>
                    <p className="text-[12px] text-slate-400 mt-1 leading-snug">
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
          3. POPULAR GAMES CAROUSEL / GRID
          ================================================== */}
      <section className="w-full py-12 lg:py-16 border-b border-[#1A2232]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-[#A78BFA]">
                Categories
              </span>
              <h2 className="font-heading font-black text-2xl sm:text-3xl text-white uppercase tracking-tight mt-1">
                POPULAR GAMES
              </h2>
            </div>

            <button
              onClick={() => navigate('games')}
              className="text-xs font-bold uppercase tracking-wider text-[#A78BFA] hover:text-white flex items-center gap-1.5 transition cursor-pointer"
            >
              <span>View All Games</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {popularGames.map((game) => {
              const LogoComp = game.logo;
              return (
                <div
                  key={game.id}
                  onClick={() => navigate('games', { category: game.category })}
                  className="group relative h-64 sm:h-72 rounded-2xl overflow-hidden bg-[#121620] border border-[#1E2536] hover:border-[#7C4DFF]/60 cursor-pointer flex flex-col justify-between p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
                >
                  {/* Real Game Artwork with Cover & Dark Gradient */}
                  <img
                    src={game.image}
                    alt={game.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/60 to-[#0B0E14]/20 group-hover:via-[#0B0E14]/50 transition-colors" />

                  {/* Top Bar inside Card */}
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="p-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/10">
                      <LogoComp className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-300 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10">
                      {game.listings}
                    </span>
                  </div>

                  {/* Bottom Content inside Card */}
                  <div className="relative z-10">
                    <h3 className="font-heading font-black text-base text-white tracking-wide uppercase">
                      {game.name}
                    </h3>
                    <p className="text-[11px] text-slate-300 font-semibold mt-0.5">
                      {game.highlight}
                    </p>

                    {/* Explore button on hover */}
                    <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11px] font-extrabold text-[#A78BFA] group-hover:text-white transition-colors">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>


      {/* ==================================================
          4. FEATURED CATEGORIES
          ================================================== */}
      <section className="w-full py-12 lg:py-16 border-b border-[#1A2232] bg-[#0E121A]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#A78BFA]">
              Digital Offerings
            </span>
            <h2 className="font-heading font-black text-2xl sm:text-3xl text-white uppercase tracking-tight mt-1">
              FEATURED CATEGORIES
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Browse our verified marketplace by product specialization.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div
              onClick={() => navigate('games')}
              className="bg-[#121620] border border-[#1E2536] hover:border-[#7C4DFF]/50 p-6 rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-1 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#7C4DFF]/15 text-[#A78BFA] flex items-center justify-center mb-4 border border-[#7C4DFF]/30">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-extrabold text-base text-white group-hover:text-[#A78BFA] transition-colors">
                Game Accounts
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Ranked, smurf, and stacked collections with rare skins and full email recovery transfer.
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A78BFA] mt-4">
                <span>Browse Accounts</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>

            <div
              onClick={() => navigate('games', { category: 'valorant' })}
              className="bg-[#121620] border border-[#1E2536] hover:border-[#7C4DFF]/50 p-6 rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-1 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mb-4 border border-amber-500/30">
                <Coins className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-extrabold text-base text-white group-hover:text-amber-400 transition-colors">
                In-Game Currency
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Instant Riot Valorant Points codes, BGMI UC top-ups, and Free Fire Diamond vouchers at discount rates.
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 mt-4">
                <span>Browse Currency</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>

            <div
              onClick={() => navigate('games', { category: 'valorant' })}
              className="bg-[#121620] border border-[#1E2536] hover:border-[#7C4DFF]/50 p-6 rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-1 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mb-4 border border-rose-500/30">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-extrabold text-base text-white group-hover:text-rose-400 transition-colors">
                Rare Weapon Skins
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Accounts equipped with maxed animations like Prime Vandal, Reaver Karambit, and Glacier M416.
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 mt-4">
                <span>Browse Skins</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>

            <div
              onClick={() => navigate('games', { category: 'youtube' })}
              className="bg-[#121620] border border-[#1E2536] hover:border-[#7C4DFF]/50 p-6 rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-1 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-4 border border-emerald-500/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-extrabold text-base text-white group-hover:text-emerald-400 transition-colors">
                Creator & Social Channels
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Monetized YouTube channels and creator assets with organic audiences and primary owner escrow transfer.
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 mt-4">
                <span>Browse Channels</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>

          </div>

        </div>
      </section>


      {/* ==================================================
          5. TRENDING PRODUCTS
          ================================================== */}
      <section className="w-full py-12 lg:py-16 border-b border-[#1A2232]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-[#A78BFA] flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Live Marketplace Listings</span>
              </span>
              <h2 className="font-heading font-black text-2xl sm:text-3xl text-white uppercase tracking-tight mt-1">
                TRENDING PRODUCTS
              </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'valorant', label: 'Valorant' },
                { id: 'bgmi', label: 'BGMI' },
                { id: 'pubg', label: 'PUBG' },
                { id: 'freefire', label: 'Free Fire' },
                { id: 'youtube', label: 'YouTube' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedGame(tab.id)}
                  className={`text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-xl transition cursor-pointer shrink-0 ${
                    selectedGame === tab.id
                      ? 'bg-[#7C4DFF] text-white shadow-sm'
                      : 'bg-[#161B26] text-slate-400 hover:text-white border border-[#232B3E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid of Redesigned ProductCards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              onClick={() => navigate('games')}
              className="px-8 py-3.5 bg-[#161B26] hover:bg-[#1E2536] text-white border border-[#232B3E] hover:border-[#7C4DFF] font-extrabold text-xs uppercase tracking-widest rounded-xl transition cursor-pointer inline-flex items-center gap-2"
            >
              <span>View All {productList.length} Listings</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </section>


      {/* ==================================================
          6. RECENTLY ADDED & BEST SELLERS
          ================================================== */}
      <section className="w-full py-12 lg:py-16 border-b border-[#1A2232] bg-[#0E121A]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-14">
          
          {/* Recently Added Row */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-400" />
                <h3 className="font-heading font-black text-xl text-white uppercase tracking-tight">
                  RECENTLY ADDED LISTINGS
                </h3>
              </div>
              <button
                onClick={() => navigate('games')}
                className="text-xs font-bold text-[#A78BFA] hover:text-white uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                <span>Browse All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {recentlyAdded.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>

          {/* Best Sellers Row */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h3 className="font-heading font-black text-xl text-white uppercase tracking-tight">
                  BEST SELLERS & TOP VALUES
                </h3>
              </div>
              <button
                onClick={() => navigate('games', { is_deal: 'true' })}
                className="text-xs font-bold text-[#A78BFA] hover:text-white uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                <span>View Deals</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>

        </div>
      </section>


      {/* ==================================================
          7. HOW VALORVAULT WORKS (Exact Prompt Spec)
          ================================================== */}
      <section className="w-full py-16 lg:py-20 border-b border-[#1A2232]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#A78BFA]">
              Escrow Architecture
            </span>
            <h2 className="font-heading font-black text-2xl sm:text-3xl text-white uppercase tracking-tight mt-1">
              HOW VALORVAULT WORKS
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Clean, predictable digital trading built with guaranteed buyer protection.
            </p>
          </div>

          {/* 4 Steps - Typography & Icons Only (NO generic stock photography!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {processSteps.map((step) => (
              <div
                key={step.num}
                className="bg-[#121620] border border-[#1E2536] hover:border-[#7C4DFF]/50 rounded-2xl p-6 relative flex flex-col justify-between transition-all duration-200"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono font-black text-2xl text-[#7C4DFF]">
                      {step.num}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-[#161B26] px-2 py-0.5 rounded-md border border-[#232B3E]">
                      Step {step.num}
                    </span>
                  </div>

                  <h3 className="font-heading font-black text-xl text-white tracking-wide uppercase">
                    {step.title}
                  </h3>
                  <p className="text-xs font-bold text-[#A78BFA] mt-1">
                    {step.sub}
                  </p>
                  <p className="text-xs text-slate-400 mt-2.5 leading-relaxed font-sans">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#1E2536] flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Escrow Verified</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>


      {/* ==================================================
          8. SELLER SECTION (Exact Prompt Spec)
          ================================================== */}
      <section className="w-full py-16 lg:py-20 border-b border-[#1A2232] bg-[#0E121A] relative overflow-hidden">
        
        {/* Subtle glow */}
        <div className="absolute right-10 bottom-0 w-80 h-80 bg-[#7C4DFF]/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="bg-gradient-to-r from-[#121620] to-[#181E2C] border border-[#232B3E] rounded-3xl p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-10 shadow-2xl">
            
            <div className="max-w-xl">
              <span className="text-xs uppercase font-extrabold tracking-widest text-[#A78BFA] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Seller Marketplace</span>
              </span>

              {/* Exact Headline from Prompt */}
              <h2 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-tight mt-2 leading-tight">
                Turn your digital inventory into value.
              </h2>

              <p className="text-sm sm:text-base text-slate-400 leading-relaxed mt-4">
                List verified Valorant, BGMI, PUBG accounts, or in-game currencies with zero upfront costs. Access over 50,000+ ready buyers with guaranteed UPI payout upon verified delivery.
              </p>

              <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-[#232B3E]">
                <div>
                  <div className="font-heading font-extrabold text-lg text-white">0%</div>
                  <div className="text-[11px] text-slate-400 font-semibold">Listing Fee</div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-lg text-emerald-400">Instant</div>
                  <div className="text-[11px] text-slate-400 font-semibold">UPI Settlement</div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-lg text-[#A78BFA]">100%</div>
                  <div className="text-[11px] text-slate-400 font-semibold">Seller Protection</div>
                </div>
              </div>
            </div>

            {/* CTA Button: Start Selling */}
            <div className="shrink-0 flex flex-col items-center sm:items-start gap-3">
              <button
                onClick={() => {
                  if (currentUser) {
                    navigate('account', { tab: 'listings' });
                  } else {
                    setAuthModalMode('signup');
                    setAuthModalOpen(true);
                  }
                }}
                className="px-8 py-4 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-[0_4px_20px_rgba(124,77,255,0.4)] transition-all duration-200 hover:-translate-y-1 cursor-pointer flex items-center gap-2"
              >
                <span>Start Selling</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-[11px] text-slate-400">Takes less than 2 minutes to create a listing</span>
            </div>

          </div>
        </div>
      </section>


      {/* ==================================================
          9. FAQ SECTION
          ================================================== */}
      <section className="w-full py-16 lg:py-20">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6">
          
          <div className="text-center mb-10">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#A78BFA] inline-flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Questions & Answers</span>
            </span>
            <h2 className="font-heading font-black text-2xl sm:text-3xl text-white uppercase tracking-tight mt-1">
              FREQUENTLY ASKED QUESTIONS
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-[#121620] border border-[#1E2536] rounded-2xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="font-heading font-extrabold text-sm text-white pr-4">
                      {faq.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#A78BFA] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 text-xs sm:text-[13px] text-slate-400 leading-relaxed border-t border-[#1A2232] pt-4 font-sans">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Receipt,
  Key,
  ShieldCheck,
  Headphones,
  Settings,
  Sparkles
} from 'lucide-react';
import SearchModal from './SearchModal';

export default function Navbar() {
  const {
    currentUser,
    logoutUser,
    cartCount,
    wishlistCount,
    setIsCartOpen,
    navigate,
    currentRoute,
    setAuthModalOpen,
    setAuthModalMode
  } = useStore();

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navClass = (page) => {
    const isActive =
      currentRoute.page === page ||
      ((page === 'games' || page === 'catalog') && (currentRoute.page === 'games' || currentRoute.page === 'catalog'));
    return `text-[13px] font-semibold transition-colors duration-150 cursor-pointer select-none py-1 relative ${
      isActive
        ? 'text-[#F7FAFC] after:content-[""] after:absolute after:-bottom-1.5 after:left-0 after:right-0 after:h-[2px] after:bg-[#FFB800] after:rounded-full'
        : 'text-[#94A3B8] hover:text-[#F7FAFC]'
    }`;
  };

  const categories = [
    { label: 'All Offers', category: 'all' },
    { label: 'Valorant', category: 'Valorant' },
    { label: 'BGMI', category: 'BGMI' },
    { label: 'YouTube Channels', category: 'YouTube' },
    { label: 'PUBG Mobile', category: 'PUBG' },
    { label: 'Free Fire', category: 'Free Fire' }
  ];

  return (
    <>
      {/* Top Announcement Bar (Eldorado Safe Trading & Currency) */}
      <div className="bg-[#0D1017] text-[#94A3B8] text-[11px] font-medium py-1.5 px-3 sm:px-6 border-b border-[#20293A] overflow-hidden">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4 min-w-0">
          <div className="flex items-center gap-2 truncate min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
            <span className="truncate text-[11px]">
              <span className="text-[#F7FAFC] font-semibold">TradeShield™ Protected:</span> 48h Inspection Window • Direct Escrow Settlement • Instant Delivery
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-4 shrink-0 text-[#94A3B8]">
            <span className="text-[#F7FAFC] font-semibold">🇮🇳 INR (₹)</span>
            <span>•</span>
            <button
              onClick={() => navigate('contact')}
              className="hover:text-[#F7FAFC] transition-colors cursor-pointer"
            >
              24/7 Help Desk
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#10141D]/95 backdrop-blur-md border-b border-[#263143] transition-all">
        <div className="max-w-[1280px] mx-auto h-[64px] sm:h-[72px] px-3 sm:px-6 flex items-center justify-between gap-3 sm:gap-6">
          
          {/* Left: Mobile Menu & Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] rounded-lg transition-colors cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" strokeWidth={2} />
            </button>

            {/* Eldorado-style Logo */}
            <div
              onClick={() => navigate('home')}
              className="flex items-center gap-2 cursor-pointer group select-none py-1"
            >
              <img
                src="/shopify_assets/logo.png"
                alt="ValorVault"
                className="h-8 w-auto object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="flex flex-col">
                <span className="font-extrabold text-[18px] sm:text-[20px] tracking-tight text-[#F7FAFC] uppercase leading-none font-heading">
                  VALOR<span className="text-[#FFB800]">VAULT</span>
                </span>
                <span className="hidden sm:inline-block text-[9px] font-bold tracking-widest text-[#64748B] uppercase mt-0.5">
                  Safe Gaming Market
                </span>
              </div>
            </div>
          </div>

          {/* Center: Eldorado Global Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-2">
            <div
              onClick={() => setSearchModalOpen(true)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#171D2A] border border-[#263143] hover:border-[#FFB800] transition-colors cursor-pointer text-xs text-[#64748B]"
            >
              <Search className="w-4 h-4 text-[#FFB800] shrink-0" />
              <span className="truncate">Search games, verified accounts, skins...</span>
              <kbd className="hidden lg:inline-block ml-auto text-[10px] font-mono bg-[#10141D] text-[#94A3B8] border border-[#263143] px-1.5 py-0.5 rounded">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Center Right: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 shrink-0">
            <span onClick={() => navigate('home')} className={navClass('home')}>
              Home
            </span>
            <span onClick={() => navigate('games')} className={navClass('games')}>
              Marketplace
            </span>
            <span onClick={() => navigate('process')} className={navClass('process')}>
              How it works
            </span>
            <span onClick={() => navigate('contact')} className={navClass('contact')}>
              Support
            </span>
          </nav>

          {/* Right: Actions (Wishlist, Cart, Auth / User) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Mobile Search Trigger */}
            <button
              onClick={() => setSearchModalOpen(true)}
              className="md:hidden p-2 text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] rounded-lg cursor-pointer transition-colors"
              title="Search catalog"
              aria-label="Search catalog"
            >
              <Search className="w-5 h-5" strokeWidth={2} />
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => navigate('account', { tab: 'wishlist' })}
              className="relative hidden sm:flex p-2 text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] rounded-lg cursor-pointer transition-colors items-center justify-center"
              title="Saved items"
              aria-label={`Wishlist with ${wishlistCount || 0} items`}
            >
              <Heart className="w-5 h-5" strokeWidth={1.75} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#EF4444] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Trigger with Eldorado Gold Badge */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] rounded-lg cursor-pointer transition-colors flex items-center justify-center"
              aria-label={`Cart with ${cartCount} items`}
            >
              <ShoppingCart className="w-5 h-5" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FFB800] text-[#10141D] text-[10px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account / User Menu or Eldorado Gold Auth Buttons */}
            {currentUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 py-1.5 px-3 border border-[#263143] hover:border-[#FFB800] text-[#F7FAFC] text-xs font-semibold rounded-lg transition-colors cursor-pointer bg-[#171D2A]"
                >
                  <User className="w-3.5 h-3.5 text-[#FFB800]" strokeWidth={2} />
                  <span className="hidden sm:inline max-w-[100px] truncate">
                    {currentUser.name || currentUser.username}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#64748B]" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#171D2A] border border-[#263143] rounded-xl shadow-2xl z-50 py-2 animate-in fade-in duration-150">
                    <div className="px-4 py-2 border-b border-[#263143]">
                      <p className="text-[11px] text-[#64748B]">Signed in as</p>
                      <p className="text-xs font-bold text-[#F7FAFC] truncate">{currentUser.email}</p>
                      <span className="inline-block mt-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#1F2737] text-[#94A3B8] border border-[#263143]">
                        {currentUser.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'overview' });
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <User className="w-3.5 h-3.5 text-[#64748B]" />
                        Account Overview
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'orders' });
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5 text-[#64748B]" />
                        My Orders
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'deliveries' });
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Key className="w-3.5 h-3.5 text-[#FFB800]" />
                        Digital Vault
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'wishlist' });
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#EF4444]" />
                        Wishlist ({wishlistCount || 0})
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('contact');
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F7FAFC] hover:bg-[#1F2737] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Headphones className="w-3.5 h-3.5 text-[#64748B]" />
                        Support Desk
                      </button>

                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            navigate('admin');
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-bold text-[#FFB800] hover:bg-[#1F2737] flex items-center gap-2 border-t border-[#263143] cursor-pointer transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          Admin Console
                        </button>
                      )}
                    </div>

                    <div className="border-t border-[#263143] pt-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logoutUser();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#EF4444] hover:bg-[#EF4444]/10 flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => {
                    setAuthModalMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="hidden sm:inline-block text-xs font-semibold px-3 py-2 text-[#94A3B8] hover:text-[#F7FAFC] transition-colors cursor-pointer"
                >
                  Log In
                </button>
                <button
                  onClick={() => {
                    setAuthModalMode('signup');
                    setAuthModalOpen(true);
                  }}
                  className="text-xs font-bold px-2.5 sm:px-4 py-1.5 sm:py-2 bg-[#FFB800] hover:bg-[#FFA000] text-[#10141D] rounded-lg shadow-sm transition-colors cursor-pointer shrink-0"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Eldorado Quick Category Sub-Navigation Bar */}
        <div className="hidden sm:block border-t border-[#1F2737] bg-[#0E121A] py-2 px-3 sm:px-6">
          <div className="max-w-[1280px] mx-auto flex items-center gap-3 sm:gap-6 overflow-x-auto no-scrollbar text-xs">
            {categories.map((cat, i) => (
              <button
                key={i}
                onClick={() => navigate('games', { category: cat.category })}
                className="text-[#94A3B8] hover:text-[#FFB800] whitespace-nowrap transition-colors cursor-pointer font-medium py-0.5"
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-full max-w-xs bg-[#10141D] text-[#F7FAFC] h-full shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-200 border-r border-[#263143]">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-[#263143]">
                <div className="flex items-center gap-2">
                  <img src="/shopify_assets/logo.png" alt="Logo" className="h-7 w-auto" />
                  <span className="font-extrabold text-base tracking-tight uppercase font-heading text-[#F7FAFC]">
                    VALOR<span className="text-[#FFB800]">VAULT</span>
                  </span>
                </div>
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 text-[#64748B] hover:text-[#F7FAFC] rounded-lg cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="p-5 space-y-1">
                <div
                  onClick={() => {
                    navigate('home');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-semibold text-[#94A3B8] hover:text-[#F7FAFC] cursor-pointer py-2.5 border-b border-[#263143] transition-colors"
                >
                  Home
                </div>
                <div
                  onClick={() => {
                    navigate('games');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-semibold text-[#94A3B8] hover:text-[#F7FAFC] cursor-pointer py-2.5 border-b border-[#263143] transition-colors"
                >
                  Browse Marketplace
                </div>
                <div
                  onClick={() => {
                    navigate('account', { tab: 'wishlist' });
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-semibold text-[#94A3B8] hover:text-[#F7FAFC] cursor-pointer py-2.5 border-b border-[#263143] transition-colors flex items-center justify-between"
                >
                  <span>Wishlist</span>
                  {wishlistCount > 0 && (
                    <span className="bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 text-xs font-bold px-2 py-0.5 rounded-full">
                      {wishlistCount}
                    </span>
                  )}
                </div>
                <div
                  onClick={() => {
                    navigate('process');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-semibold text-[#94A3B8] hover:text-[#F7FAFC] cursor-pointer py-2.5 border-b border-[#263143] transition-colors"
                >
                  How TradeShield Works
                </div>
                <div
                  onClick={() => {
                    navigate('contact');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-semibold text-[#94A3B8] hover:text-[#F7FAFC] cursor-pointer py-2.5 border-b border-[#263143] transition-colors"
                >
                  24/7 Support Desk
                </div>

                {/* Mobile Quick Categories */}
                <div className="pt-4">
                  <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-2">
                    Popular Games
                  </p>
                  <div className="space-y-1">
                    {categories.map((cat, i) => (
                      <div
                        key={i}
                        onClick={() => {
                          navigate('games', { category: cat.category });
                          setMobileDrawerOpen(false);
                        }}
                        className="text-xs text-[#94A3B8] hover:text-[#FFB800] py-1.5 cursor-pointer transition-colors"
                      >
                        {cat.label}
                      </div>
                    ))}
                  </div>
                </div>
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="p-5 border-t border-[#263143] bg-[#0E121A] space-y-3">
              {currentUser ? (
                <div className="space-y-2">
                  <div className="text-[11px] text-[#64748B] font-semibold">
                    Account: {currentUser.name || currentUser.username}
                  </div>
                  <button
                    onClick={() => {
                      navigate('account');
                      setMobileDrawerOpen(false);
                    }}
                    className="w-full py-2.5 bg-[#171D2A] hover:bg-[#1F2737] border border-[#263143] text-[#F7FAFC] text-xs font-bold rounded-lg transition cursor-pointer"
                  >
                    View Account & Orders
                  </button>
                  <button
                    onClick={() => {
                      logoutUser();
                      setMobileDrawerOpen(false);
                    }}
                    className="w-full py-2.5 border border-[#263143] hover:border-[#EF4444]/50 text-xs font-bold rounded-lg transition cursor-pointer text-[#EF4444] bg-[#171D2A]"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setAuthModalMode('login');
                      setAuthModalOpen(true);
                      setMobileDrawerOpen(false);
                    }}
                    className="w-full py-2.5 bg-[#171D2A] hover:bg-[#1F2737] border border-[#263143] text-[#F7FAFC] text-xs font-semibold rounded-lg transition cursor-pointer"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => {
                      setAuthModalMode('signup');
                      setAuthModalOpen(true);
                      setMobileDrawerOpen(false);
                    }}
                    className="w-full py-2.5 bg-[#FFB800] hover:bg-[#FFA000] text-[#10141D] text-xs font-bold rounded-lg shadow-sm transition cursor-pointer"
                  >
                    Create Free Account
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Global Predictive Search Modal */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />
    </>
  );
}

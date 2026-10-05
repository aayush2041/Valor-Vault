import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import {
  Search,
  ShoppingCart,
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
  Sparkles,
  PlusCircle,
  Tag
} from 'lucide-react';
import SearchModal from './SearchModal';

export default function Navbar() {
  const {
    currentUser,
    logoutUser,
    cartCount,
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
      ((page === 'games' || page === 'catalog') &&
        (currentRoute.page === 'games' || currentRoute.page === 'catalog'));
    return `text-[13px] font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer select-none py-1.5 relative ${
      isActive
        ? 'text-white after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#7C4DFF] after:rounded-full'
        : 'text-slate-400 hover:text-white'
    }`;
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#07090E] text-slate-300 text-[10px] sm:text-[11px] font-semibold py-1.5 sm:py-2 px-3 sm:px-4 text-center tracking-wider uppercase border-b border-[#141A26]">
        <div className="max-w-[1240px] mx-auto flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="truncate">
            <span className="hidden sm:inline">Instant Digital Delivery • 100% Escrow Protection • Verified Gamer Marketplace</span>
            <span className="sm:hidden">⚡ Instant Digital Delivery • 24/7 Escrow Protection</span>
          </span>
        </div>
      </div>

      {/* Main Header (64px mobile, 72px desktop) */}
      <header className="sticky top-0 z-40 bg-[#0B0E14]/90 backdrop-blur-md border-b border-[#1E2536] transition-all">
        <div className="max-w-[1240px] mx-auto h-[64px] sm:h-[72px] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-6">
          
          {/* Left: Mobile Menu Button & Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" strokeWidth={2} />
            </button>

            {/* Logo */}
            <div
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none py-1"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7C4DFF] to-[#A78BFA] flex items-center justify-center shadow-[0_0_15px_rgba(124,77,255,0.4)]">
                <span className="font-heading font-black text-white text-base tracking-tighter">V</span>
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-[19px] tracking-tight text-white uppercase leading-none font-heading">
                  VALOR<span className="text-[#A78BFA]">VAULT</span>
                </span>
                <span className="text-[9px] font-bold tracking-widest text-slate-400 uppercase mt-0.5">
                  Gaming Vault
                </span>
              </div>
            </div>
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7">
            <span onClick={() => navigate('home')} className={navClass('home')}>
              Home
            </span>
            <span onClick={() => navigate('games')} className={navClass('games')}>
              Marketplace
            </span>
            <span onClick={() => navigate('process')} className={navClass('process')}>
              How It Works
            </span>
            <span onClick={() => navigate('contact')} className={navClass('contact')}>
              Support
            </span>
          </nav>

          {/* Right: Actions (Search, Start Selling, Account, Cart) */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Search Icon Button */}
            <button
              onClick={() => setSearchModalOpen(true)}
              className="p-2 text-slate-300 hover:text-white hover:bg-[#161B26] rounded-xl cursor-pointer transition-colors flex items-center justify-center border border-transparent hover:border-[#232B3E]"
              title="Search"
              aria-label="Search"
            >
              <Search className="w-4 h-4" strokeWidth={2} />
            </button>

            {/* Start Selling Button (Desktop) */}
            <button
              onClick={() => {
                if (currentUser) {
                  navigate('account', { tab: 'listings' });
                } else {
                  setAuthModalMode('signup');
                  setAuthModalOpen(true);
                }
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#161B26] hover:bg-[#1E2536] text-white border border-[#232B3E] hover:border-[#7C4DFF]/50 transition-all cursor-pointer hover:-translate-y-[1px]"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>Start Selling</span>
            </button>

            {/* Account / User Menu */}
            {currentUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 py-1.5 px-3 border border-[#232B3E] hover:border-slate-500 text-white text-xs font-bold rounded-xl transition-all duration-150 hover:-translate-y-[1px] cursor-pointer bg-[#121620]"
                >
                  <div className="w-5 h-5 rounded-full bg-[#7C4DFF]/20 text-[#A78BFA] flex items-center justify-center text-[10px] font-bold border border-[#7C4DFF]/40">
                    {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="hidden md:inline max-w-[100px] truncate">{currentUser.name || 'Account'}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#121620] border border-[#1E2536] rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in duration-150">
                    <div className="px-4 py-2.5 border-b border-[#1E2536]">
                      <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{currentUser.email}</p>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'overview' });
                        }}
                        className="w-full px-4 py-2 text-left text-xs text-slate-300 hover:text-white hover:bg-[#181E2C] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Key className="w-3.5 h-3.5 text-[#A78BFA]" />
                        <span>Customer Vault</span>
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('orders');
                        }}
                        className="w-full px-4 py-2 text-left text-xs text-slate-300 hover:text-white hover:bg-[#181E2C] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5 text-emerald-400" />
                        <span>My Orders</span>
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('contact');
                        }}
                        className="w-full px-4 py-2 text-left text-xs text-slate-300 hover:text-white hover:bg-[#181E2C] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Headphones className="w-3.5 h-3.5 text-blue-400" />
                        <span>Support Tickets</span>
                      </button>

                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            navigate('admin');
                          }}
                          className="w-full px-4 py-2 text-left text-xs text-amber-300 hover:text-amber-200 hover:bg-[#181E2C] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5 text-amber-400" />
                          <span>Admin Portal</span>
                        </button>
                      )}
                    </div>

                    <div className="border-t border-[#1E2536] pt-1 mt-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logoutUser();
                        }}
                        className="w-full px-4 py-2 text-left text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setAuthModalMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
                >
                  Log In
                </button>
                <button
                  onClick={() => {
                    setAuthModalMode('signup');
                    setAuthModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white transition shadow-sm cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-slate-300 hover:text-white hover:bg-[#161B26] rounded-xl cursor-pointer transition-colors border border-transparent hover:border-[#232B3E]"
              title="Cart"
              aria-label="Open Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4" strokeWidth={2} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#7C4DFF] text-white text-[9px] font-black flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="fixed top-0 bottom-0 left-0 w-3/4 max-w-xs bg-[#0B0E14] border-r border-[#1E2536] p-6 flex flex-col justify-between z-50">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#1E2536]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#7C4DFF] to-[#A78BFA] flex items-center justify-center">
                    <span className="font-heading font-black text-white text-sm">V</span>
                  </div>
                  <span className="font-extrabold text-base tracking-tight text-white uppercase font-heading">
                    VALOR<span className="text-[#A78BFA]">VAULT</span>
                  </span>
                </div>
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col space-y-3">
                <button
                  onClick={() => {
                    navigate('home');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-left py-2 text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-[#A78BFA]"
                >
                  Home
                </button>
                <button
                  onClick={() => {
                    navigate('games');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-left py-2 text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-[#A78BFA]"
                >
                  Marketplace
                </button>
                <button
                  onClick={() => {
                    navigate('process');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-left py-2 text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-[#A78BFA]"
                >
                  How It Works
                </button>
                <button
                  onClick={() => {
                    navigate('contact');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-left py-2 text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-[#A78BFA]"
                >
                  Support
                </button>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#1E2536] space-y-3">
              <button
                onClick={() => {
                  setMobileDrawerOpen(false);
                  if (currentUser) {
                    navigate('account', { tab: 'listings' });
                  } else {
                    setAuthModalMode('signup');
                    setAuthModalOpen(true);
                  }
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#161B26] text-white border border-[#232B3E] flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4 text-[#A78BFA]" />
                <span>Start Selling</span>
              </button>
              <div className="flex items-center gap-2 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-xl">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>100% Escrow Buyer Protection</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />
    </>
  );
}

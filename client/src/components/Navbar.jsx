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
  Settings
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
    return `text-[13px] font-bold tracking-wider uppercase transition-all duration-150 cursor-pointer select-none py-1.5 relative ${
      isActive
        ? 'text-[#F4F7FA] after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#25D3C0] after:rounded-full'
        : 'text-[#98A4B5] hover:text-[#F4F7FA]'
    }`;
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#0B0F14] text-[#98A4B5] text-[10px] sm:text-[11px] font-semibold py-1.5 sm:py-2 px-3 sm:px-4 text-center tracking-wider uppercase border-b border-[#27313D]">
        <div className="max-w-[1240px] mx-auto flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#25D3C0] animate-pulse shrink-0" />
          <span className="text-[#98A4B5] truncate">
            <span className="hidden sm:inline">⚡ Instant Digital Delivery • Verified 24/7 Escrow Protection • Official ValorVault Store</span>
            <span className="sm:hidden">⚡ Instant Digital Delivery • 24/7 Escrow Protection</span>
          </span>
        </div>
      </div>

      {/* Main Header (64px mobile, 72px desktop) */}
      <header className="sticky top-0 z-40 bg-[#0B0F14]/95 backdrop-blur-md border-b border-[#27313D] transition-all">
        <div className="max-w-[1240px] mx-auto h-[64px] sm:h-[72px] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-6">
          {/* Left: Mobile Menu Button & Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] rounded-xl transition-colors cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" strokeWidth={2} />
            </button>

            {/* Logo */}
            <div
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 cursor-pointer group select-none py-1"
            >
              <img
                src="/shopify_assets/logo.png"
                alt="ValorVault"
                className="h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="flex flex-col">
                <span className="font-extrabold text-[19px] tracking-tight text-[#F4F7FA] uppercase leading-none font-heading">
                  VALOR<span className="text-[#25D3C0]">VAULT</span>
                </span>
                <span className="text-[9px] font-bold tracking-widest text-[#718096] uppercase mt-0.5">
                  Gaming Vault
                </span>
              </div>
            </div>
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8">
            <span onClick={() => navigate('home')} className={navClass('home')}>
              Home
            </span>
            <span onClick={() => navigate('games')} className={navClass('games')}>
              Catalog
            </span>
            <span onClick={() => navigate('process')} className={navClass('process')}>
              How it works
            </span>
            <span onClick={() => navigate('contact')} className={navClass('contact')}>
              Support
            </span>
          </nav>

          {/* Right: Actions (Search, Wishlist, Account, Cart) */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Search Icon Button */}
            <button
              onClick={() => setSearchModalOpen(true)}
              className="p-2 text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] rounded-xl cursor-pointer transition-colors flex items-center justify-center"
              title="Search catalog"
              aria-label="Search catalog"
            >
              <Search className="w-4.5 h-4.5" strokeWidth={2} />
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => navigate('account', { tab: 'wishlist' })}
              className="relative hidden sm:flex p-2 text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] rounded-xl cursor-pointer transition-colors items-center justify-center"
              title="Saved items"
              aria-label={`Wishlist with ${wishlistCount || 0} items`}
            >
              <Heart className="w-4.5 h-4.5" strokeWidth={2} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#F05B67] text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Icon & Sliding Drawer Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] rounded-xl cursor-pointer transition-colors flex items-center justify-center"
              aria-label={`Cart with ${cartCount} items`}
            >
              <ShoppingCart className="w-4.5 h-4.5" strokeWidth={2} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#25D3C0] text-[#0B0F14] text-[10px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account / User Menu */}
            {currentUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 py-1.5 px-2.5 sm:px-3 border border-[#27313D] hover:border-[#25D3C0] text-[#F4F7FA] text-xs font-bold rounded-xl transition-all duration-150 hover:-translate-y-[1px] cursor-pointer bg-[#202936]"
                >
                  <User className="w-3.5 h-3.5 text-[#98A4B5]" strokeWidth={2} />
                  <span className="hidden sm:inline max-w-[90px] truncate">
                    {currentUser.name || currentUser.username}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#718096]" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#141A22] border border-[#27313D] rounded-2xl shadow-2xl z-50 py-2 animate-in fade-in duration-150">
                    <div className="px-4 py-2 border-b border-[#27313D]">
                      <p className="text-[11px] text-[#718096]">Signed in as</p>
                      <p className="text-xs font-bold text-[#F4F7FA] truncate">{currentUser.email}</p>
                      <span className="inline-block mt-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#202936] text-[#98A4B5] border border-[#27313D]">
                        {currentUser.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'overview' });
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <User className="w-3.5 h-3.5 text-[#718096]" />
                        Account Overview
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'orders' });
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5 text-[#718096]" />
                        My Orders
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'deliveries' });
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Key className="w-3.5 h-3.5 text-[#25D3C0]" />
                        Digital Vault
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('account', { tab: 'wishlist' });
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#F05B67]" />
                        Wishlist ({wishlistCount || 0})
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('contact');
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-[#98A4B5] hover:text-[#F4F7FA] hover:bg-[#202936] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Headphones className="w-3.5 h-3.5 text-[#718096]" />
                        Support Desk
                      </button>

                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            navigate('admin');
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-bold text-[#98A4B5] hover:bg-[#25D3C0]/15 flex items-center gap-2 border-t border-[#27313D] cursor-pointer transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          Admin Console
                        </button>
                      )}
                    </div>

                    <div className="border-t border-[#27313D] pt-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logoutUser();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-[#F05B67] hover:bg-[#F05B67]/10 flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
                className="text-[11px] sm:text-xs uppercase font-bold tracking-wider px-3 sm:px-4 py-1.5 sm:py-2 bg-[#25D3C0] hover:bg-[#32E2CE] text-[#0B0F14] rounded-xl shadow-sm transition-all duration-150 hover:-translate-y-[1px] cursor-pointer"
              >
                Log In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-full max-w-xs bg-[#0B0F14] text-[#F4F7FA] h-full shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-200 border-r border-[#27313D]">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-[#27313D]">
                <div className="flex items-center gap-2">
                  <img src="/shopify_assets/logo.png" alt="Logo" className="h-7 w-auto" />
                  <span className="font-extrabold text-base tracking-tight uppercase font-heading text-[#F4F7FA]">
                    VALOR<span className="text-[#25D3C0]">VAULT</span>
                  </span>
                </div>
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 text-[#718096] hover:text-[#F4F7FA] rounded-lg cursor-pointer transition-colors"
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
                  className="text-sm font-bold uppercase tracking-wider text-[#98A4B5] hover:text-[#F4F7FA] cursor-pointer py-2.5 border-b border-[#27313D] transition-colors"
                >
                  Home
                </div>
                <div
                  onClick={() => {
                    navigate('games');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-bold uppercase tracking-wider text-[#98A4B5] hover:text-[#F4F7FA] cursor-pointer py-2.5 border-b border-[#27313D] transition-colors"
                >
                  Browse Catalog
                </div>
                <div
                  onClick={() => {
                    navigate('account', { tab: 'wishlist' });
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-bold uppercase tracking-wider text-[#98A4B5] hover:text-[#F4F7FA] cursor-pointer py-2.5 border-b border-[#27313D] transition-colors flex items-center justify-between"
                >
                  <span>Wishlist</span>
                  {wishlistCount > 0 && (
                    <span className="bg-[#F05B67]/20 text-[#F05B67] border border-[#F05B67]/30 text-xs font-bold px-2 py-0.5 rounded-full">
                      {wishlistCount}
                    </span>
                  )}
                </div>
                <div
                  onClick={() => {
                    navigate('process');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-bold uppercase tracking-wider text-[#98A4B5] hover:text-[#F4F7FA] cursor-pointer py-2.5 border-b border-[#27313D] transition-colors"
                >
                  How it Works
                </div>
                <div
                  onClick={() => {
                    navigate('contact');
                    setMobileDrawerOpen(false);
                  }}
                  className="text-sm font-bold uppercase tracking-wider text-[#98A4B5] hover:text-[#F4F7FA] cursor-pointer py-2.5 border-b border-[#27313D] transition-colors"
                >
                  Support Desk
                </div>
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="p-5 border-t border-[#27313D] bg-[#0B0F14] space-y-3">
              {currentUser ? (
                <div className="space-y-2">
                  <div className="text-[11px] text-[#718096] font-semibold uppercase">
                    Account: {currentUser.name || currentUser.username}
                  </div>
                  <button
                    onClick={() => {
                      navigate('account');
                      setMobileDrawerOpen(false);
                    }}
                    className="w-full py-2.5 bg-[#202936] hover:bg-[#273242] border border-[#27313D] text-[#F4F7FA] text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
                  >
                    View Account & Orders
                  </button>
                  <button
                    onClick={() => {
                      logoutUser();
                      setMobileDrawerOpen(false);
                    }}
                    className="w-full py-2.5 border border-[#27313D] hover:border-[#F05B67]/50 text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer text-[#F05B67] bg-[#141A22]"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setAuthModalMode('login');
                    setAuthModalOpen(true);
                    setMobileDrawerOpen(false);
                  }}
                  className="w-full py-3 bg-[#25D3C0] hover:bg-[#32E2CE] text-[#0B0F14] text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition cursor-pointer"
                >
                  Log In / Create Account
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Predictive Search Modal */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />
    </>
  );
}

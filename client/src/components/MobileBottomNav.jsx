import React from 'react';
import { useStore } from '../context/StoreContext';
import { Home, Gamepad2, Heart, ShoppingBag, User } from 'lucide-react';

export default function MobileBottomNav() {
  const { currentRoute, navigate, cartCount, wishlistCount, setIsCartOpen, currentUser } = useStore();

  const isActive = (page, tab) => {
    if (tab) {
      return currentRoute.page === page && currentRoute.params?.tab === tab;
    }
    return currentRoute.page === page;
  };

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B0F14]/95 backdrop-blur-md border-t border-[#27313D] px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.5)]">
      {/* Home */}
      <button
        type="button"
        onClick={() => navigate('home')}
        aria-label="Home"
        className={`flex flex-col items-center justify-center gap-1 p-1 min-h-[44px] min-w-[48px] transition cursor-pointer ${
          isActive('home') ? 'text-[#25D3C0]' : 'text-[#718096] hover:text-[#F4F7FA]'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] font-bold">Home</span>
      </button>

      {/* Catalog */}
      <button
        type="button"
        onClick={() => navigate('games', { category: 'all' })}
        aria-label="Browse Catalog"
        className={`flex flex-col items-center justify-center gap-1 p-1 min-h-[44px] min-w-[48px] transition cursor-pointer ${
          isActive('games') || isActive('catalog') ? 'text-[#25D3C0]' : 'text-[#718096] hover:text-[#F4F7FA]'
        }`}
      >
        <Gamepad2 className="w-5 h-5" />
        <span className="text-[10px] font-bold">Catalog</span>
      </button>

      {/* Wishlist */}
      <button
        type="button"
        onClick={() => navigate('account', { tab: 'wishlist' })}
        aria-label={`Wishlist with ${wishlistCount || 0} items`}
        className={`relative flex flex-col items-center justify-center gap-1 p-1 min-h-[44px] min-w-[48px] transition cursor-pointer ${
          isActive('account', 'wishlist') ? 'text-[#25D3C0]' : 'text-[#718096] hover:text-[#F4F7FA]'
        }`}
      >
        <Heart className="w-5 h-5" />
        {wishlistCount > 0 && (
          <span className="absolute top-0.5 right-1.5 bg-rose-500 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
            {wishlistCount}
          </span>
        )}
        <span className="text-[10px] font-bold">Wishlist</span>
      </button>

      {/* Cart Drawer Trigger */}
      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        aria-label={`Open Cart with ${cartCount || 0} items`}
        className="relative flex flex-col items-center justify-center gap-1 p-1 min-h-[44px] min-w-[48px] transition cursor-pointer text-[#718096] hover:text-[#F4F7FA]"
      >
        <ShoppingBag className="w-5 h-5" />
        {cartCount > 0 && (
          <span className="absolute top-0.5 right-1.5 bg-[#25D3C0] text-[#0B0F14] text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
            {cartCount}
          </span>
        )}
        <span className="text-[10px] font-bold">Cart</span>
      </button>

      {/* Account / Profile */}
      <button
        type="button"
        onClick={() => {
          if (currentUser) {
            navigate('account');
          } else {
            navigate('login');
          }
        }}
        aria-label="User Account"
        className={`flex flex-col items-center justify-center gap-1 p-1 min-h-[44px] min-w-[48px] transition cursor-pointer ${
          isActive('account') && !currentRoute.params?.tab ? 'text-[#25D3C0]' : 'text-[#718096] hover:text-[#F4F7FA]'
        }`}
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] font-bold">Account</span>
      </button>
    </nav>
  );
}

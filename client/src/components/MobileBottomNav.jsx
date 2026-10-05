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
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E4E7] px-2 py-1.5 flex items-center justify-around shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
      {/* Home */}
      <button
        onClick={() => navigate('home')}
        aria-label="Home"
        className={`flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          isActive('home') ? 'text-[#7C4DFF]' : 'text-[#71717A] hover:text-[#09090B]'
        }`}
      >
        <Home className="w-4.5 h-4.5" />
        <span className="text-[10px] font-bold">Home</span>
      </button>

      {/* Catalog */}
      <button
        onClick={() => navigate('games', { category: 'all' })}
        aria-label="Browse Catalog"
        className={`flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          isActive('games') || isActive('catalog') ? 'text-[#7C4DFF]' : 'text-[#71717A] hover:text-[#09090B]'
        }`}
      >
        <Gamepad2 className="w-4.5 h-4.5" />
        <span className="text-[10px] font-bold">Catalog</span>
      </button>

      {/* Wishlist */}
      <button
        onClick={() => navigate('account', { tab: 'wishlist' })}
        aria-label={`Wishlist with ${wishlistCount || 0} items`}
        className={`relative flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          isActive('account', 'wishlist') ? 'text-[#7C4DFF]' : 'text-[#71717A] hover:text-[#09090B]'
        }`}
      >
        <Heart className="w-4.5 h-4.5" />
        {wishlistCount > 0 && (
          <span className="absolute top-0 right-1 bg-rose-500 text-white text-[9px] font-extrabold w-3.5 h-3.5 rounded-full flex items-center justify-center">
            {wishlistCount}
          </span>
        )}
        <span className="text-[10px] font-bold">Wishlist</span>
      </button>

      {/* Cart Drawer Trigger */}
      <button
        onClick={() => setIsCartOpen(true)}
        aria-label={`Open Cart with ${cartCount || 0} items`}
        className="relative flex flex-col items-center gap-1 p-1 transition cursor-pointer text-[#71717A] hover:text-[#09090B]"
      >
        <ShoppingBag className="w-4.5 h-4.5" />
        {cartCount > 0 && (
          <span className="absolute top-0 right-1 bg-[#7C4DFF] text-white text-[9px] font-extrabold w-3.5 h-3.5 rounded-full flex items-center justify-center">
            {cartCount}
          </span>
        )}
        <span className="text-[10px] font-bold">Cart</span>
      </button>

      {/* Account / Profile */}
      <button
        onClick={() => {
          if (currentUser) {
            navigate('account');
          } else {
            navigate('login');
          }
        }}
        aria-label="User Account"
        className={`flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          isActive('account') && !currentRoute.params?.tab ? 'text-[#7C4DFF]' : 'text-[#71717A] hover:text-[#09090B]'
        }`}
      >
        <User className="w-4.5 h-4.5" />
        <span className="text-[10px] font-bold">Account</span>
      </button>
    </nav>
  );
}

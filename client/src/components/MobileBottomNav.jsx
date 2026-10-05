import React from 'react';
import { useStore } from '../context/StoreContext';
import { Home, Gamepad2, Tag, Receipt, User } from 'lucide-react';

export default function MobileBottomNav() {
  const { currentRoute, navigate, currentUser } = useStore();

  const isActive = (page) => currentRoute.page === page;

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B0E14]/95 backdrop-blur-md border-t border-[#1E2536] px-2 py-1.5 flex items-center justify-around shadow-2xl">
      <button
        onClick={() => navigate('home')}
        className={`flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          isActive('home') ? 'text-[#A78BFA]' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Home className="w-4 h-4" />
        <span className="text-[10px] font-bold">Home</span>
      </button>

      <button
        onClick={() => navigate('games', { category: 'all' })}
        className={`flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          isActive('games') || isActive('catalog') ? 'text-[#A78BFA]' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Gamepad2 className="w-4 h-4" />
        <span className="text-[10px] font-bold">Games</span>
      </button>

      <button
        onClick={() => navigate('games', { is_deal: 'true' })}
        className={`flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          currentRoute.params?.is_deal === 'true' ? 'text-[#A78BFA]' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Tag className="w-4 h-4" />
        <span className="text-[10px] font-bold">Deals</span>
      </button>

      <button
        onClick={() => navigate('orders')}
        className={`flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          isActive('orders') ? 'text-[#A78BFA]' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Receipt className="w-4 h-4" />
        <span className="text-[10px] font-bold">Orders</span>
      </button>

      <button
        onClick={() => {
          if (currentUser) {
            navigate('account');
          } else {
            navigate('login');
          }
        }}
        className={`flex flex-col items-center gap-1 p-1 transition cursor-pointer ${
          isActive('account') || isActive('login') ? 'text-[#A78BFA]' : 'text-slate-400 hover:text-white'
        }`}
      >
        <User className="w-4 h-4" />
        <span className="text-[10px] font-bold">Profile</span>
      </button>
    </nav>
  );
}

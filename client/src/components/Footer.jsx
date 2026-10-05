import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ArrowRight, ShieldCheck, Mail, CheckCircle2 } from 'lucide-react';

export default function Footer() {
  const { navigate } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="w-full bg-[#07090E] text-slate-300 border-t border-[#161D2B] text-xs font-sans">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 sm:gap-10">
          
          {/* Brand Column */}
          <div className="sm:col-span-2 md:col-span-4 space-y-4">
            <div
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 cursor-pointer select-none"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7C4DFF] to-[#A78BFA] flex items-center justify-center shadow-[0_0_15px_rgba(124,77,255,0.4)]">
                <span className="font-heading font-black text-white text-base">V</span>
              </div>
              <span className="font-heading font-extrabold text-xl uppercase tracking-tight text-white">
                VALOR<span className="text-[#A78BFA]">VAULT</span>
              </span>
            </div>

            <p className="text-[13px] text-slate-400 leading-relaxed max-w-sm font-sans">
              The trusted digital marketplace for gamers. Buy and sell verified gaming accounts, in-game currency, and creator channels with automated escrow protection.
            </p>

            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl max-w-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Instant Digital Delivery • 100% Escrow Protection</span>
            </div>
          </div>

          {/* 1. Marketplace Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-white">
              Marketplace
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button
                  onClick={() => navigate('games', { category: 'all' })}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Games
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('games', { category: 'valorant' })}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Accounts
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('games', { category: 'bgmi' })}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Currency
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('games', { category: 'youtube' })}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Social Accounts
                </button>
              </li>
            </ul>
          </div>

          {/* 2. Company Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-white">
              Company
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button
                  onClick={() => navigate('process')}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('contact')}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('contact')}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Support
                </button>
              </li>
            </ul>
          </div>

          {/* 3. Legal Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-white">
              Legal
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button
                  onClick={() => navigate('terms')}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Terms
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('privacy')}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Privacy
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('refund-policy')}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Refund Policy
                </button>
              </li>
            </ul>
          </div>

          {/* 4. Seller Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-white">
              Seller
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button
                  onClick={() => navigate('account', { tab: 'listings' })}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Sell on ValorVault
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('process')}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Seller Guidelines
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('account', { tab: 'listings' })}
                  className="hover:text-[#A78BFA] transition-colors cursor-pointer text-left"
                >
                  Seller Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('admin')}
                  className="hover:text-amber-400 transition-colors cursor-pointer text-left text-[11px] text-slate-500"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Verified Escrow Notice */}
        <div className="mt-12 pt-8 border-t border-[#161D2B] flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} ValorVault Gaming Enterprises. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Official UPI & Bank Escrow Integration</span>
            </span>
            <span>•</span>
            <span>All digital trademarks belong to their respective publishers.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

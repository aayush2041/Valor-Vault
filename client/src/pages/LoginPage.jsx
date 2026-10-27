import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Lock, Mail, ArrowRight, ShieldCheck, User } from 'lucide-react';

export default function LoginPage() {
  const { loginUser, navigate, addToast } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.login(email, password);
      if (res.success && res.user) {
        loginUser(res.user);
        if (res.user.role === 'admin') {
          navigate('admin');
        } else {
          navigate('account');
        }
      } else {
        addToast(res.error || 'Invalid email or password', 'error');
      }
    } catch {
      addToast('Failed to sign in. Please verify your details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#090A0F] min-h-[80vh] flex items-center justify-center px-4 py-16 text-[#F8FAFC]">
      <div className="w-full max-w-md bg-[#12151F] border border-[#222738] rounded-2xl p-8 space-y-6 shadow-xl">
        {/* Brand Emblem & Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/30 mb-2 shadow-md">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-[#F8FAFC] tracking-tight">Welcome Back</h1>
          <p className="text-xs text-[#94A3B8] leading-relaxed max-w-xs mx-auto">
            Login to your ValorVault account to manage orders and access your digital vault.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="login-email-input" className="block text-[#CBD5E1] mb-1.5 font-bold">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-email-input"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-[#0E1017] border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] text-xs font-semibold text-[#F8FAFC] placeholder-[#64748B] rounded-xl pl-10 pr-4 py-3 outline-none transition"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="login-password-input" className="text-[#CBD5E1] font-bold">Password</label>
              <button
                type="button"
                onClick={() => addToast('Please reach out via the Support Desk to reset your password.', 'info')}
                className="text-[11px] text-[#8B5CF6] hover:underline font-bold cursor-pointer"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password-input"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0E1017] border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] text-xs font-semibold text-[#F8FAFC] placeholder-[#64748B] rounded-xl pl-10 pr-4 py-3 outline-none transition"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-extrabold text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="pt-2 border-t border-[#222738] text-center text-xs text-[#94A3B8]">
          <span>Don't have an account? </span>
          <button
            onClick={() => navigate('signup')}
            className="text-[#8B5CF6] font-bold hover:underline cursor-pointer"
          >
            Create an Account
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { X, Lock, Mail, User, Phone, ArrowRight, ShieldCheck, Check } from 'lucide-react';

export default function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    loginUser,
    addToast
  } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (authModalMode === 'login') {
        const res = await api.login(email, password);
        if (res.success && res.user) {
          loginUser(res.user);
        } else {
          addToast(res.error || 'Invalid email or password', 'error');
        }
      } else {
        if (password !== confirmPassword) {
          addToast('Passwords do not match', 'error');
          setLoading(false);
          return;
        }
        const res = await api.register(name, email, phone, password);
        if (res.success && res.user) {
          loginUser(res.user);
        } else {
          addToast(res.error || 'Failed to create account', 'error');
        }
      }
    } catch {
      addToast('Authentication error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-white border border-[#E4E4E7] rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 text-[#09090B]">
        {/* Close Button */}
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#71717A] hover:text-[#09090B] hover:bg-neutral-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand & Header */}
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#F1ECFF] text-[#7C4DFF] mb-1">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-[#09090B] tracking-tight">
            {authModalMode === 'login' ? 'Welcome Back' : 'Create an Account'}
          </h2>
          <p className="text-xs text-[#71717A] leading-relaxed max-w-xs mx-auto">
            {authModalMode === 'login'
              ? 'Sign in to access your digital vault and manage your orders.'
              : 'Sign up to purchase verified accounts and digital gaming products.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-[#F4F4F5] border border-[#E4E4E7] rounded-xl p-1">
          <button
            type="button"
            onClick={() => setAuthModalMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              authModalMode === 'login'
                ? 'bg-white text-[#09090B] shadow-xs'
                : 'text-[#71717A] hover:text-[#09090B]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setAuthModalMode('signup')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              authModalMode === 'signup'
                ? 'bg-white text-[#09090B] shadow-xs'
                : 'text-[#71717A] hover:text-[#09090B]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {authModalMode === 'signup' && (
            <>
              <div>
                <label className="text-xs font-bold text-[#09090B] mb-1.5 block">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full bg-[#FAFAFA] border border-[#E4E4E7] focus:border-[#7C4DFF] focus:bg-white text-xs font-semibold text-[#09090B] rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-[#09090B] mb-1.5 block">Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full bg-[#FAFAFA] border border-[#E4E4E7] focus:border-[#7C4DFF] focus:bg-white text-xs font-semibold text-[#09090B] rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-bold text-[#09090B] mb-1.5 block">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-[#FAFAFA] border border-[#E4E4E7] focus:border-[#7C4DFF] focus:bg-white text-xs font-semibold text-[#09090B] rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#09090B] mb-1.5 block">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#FAFAFA] border border-[#E4E4E7] focus:border-[#7C4DFF] focus:bg-white text-xs font-semibold text-[#09090B] rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
              />
            </div>
          </div>

          {authModalMode === 'signup' && (
            <div>
              <label className="text-xs font-bold text-[#09090B] mb-1.5 block">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#FAFAFA] border border-[#E4E4E7] focus:border-[#7C4DFF] focus:bg-white text-xs font-semibold text-[#09090B] rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
                />
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-extrabold text-xs transition shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Please wait...' : authModalMode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

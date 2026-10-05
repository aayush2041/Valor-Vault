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
          setAuthModalOpen(false);
          addToast('Successfully signed in!', 'success');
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
          setAuthModalOpen(false);
          addToast('Account created successfully!', 'success');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150 font-sans">
      <div className="relative w-full max-w-md bg-[#121620] border border-[#1E2536] rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 text-slate-300">
        {/* Close Button */}
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#1A2232] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand & Header */}
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#7C4DFF]/15 text-[#A78BFA] mb-1 border border-[#7C4DFF]/30">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight font-heading">
            {authModalMode === 'login' ? 'Welcome Back' : 'Create an Account'}
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
            {authModalMode === 'login'
              ? 'Sign in to access your digital vault and proceed with verified escrow purchases.'
              : 'Sign up to purchase high-tier accounts and redeem instant digital vouchers.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-[#0D1119] border border-[#1E2536] rounded-2xl p-1">
          <button
            type="button"
            onClick={() => setAuthModalMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              authModalMode === 'login'
                ? 'bg-[#1E2536] text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setAuthModalMode('signup')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              authModalMode === 'signup'
                ? 'bg-[#1E2536] text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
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
                <label className="text-xs font-bold text-slate-300 mb-1 block">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full bg-[#0D1119] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-bold text-white rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 mb-1 block">Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full bg-[#0D1119] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-bold text-white rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-bold text-slate-300 mb-1 block">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#0D1119] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-bold text-white rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 mb-1 block">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0D1119] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-bold text-white rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
              />
            </div>
          </div>

          {authModalMode === 'signup' && (
            <div>
              <label className="text-xs font-bold text-slate-300 mb-1 block">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0D1119] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-bold text-white rounded-xl pl-10 pr-3 py-2.5 outline-none transition"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-extrabold uppercase tracking-wider rounded-xl transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>{authModalMode === 'login' ? 'Sign In' : 'Create Vault Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-[#1E2536] flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>256-Bit SSL Encrypted Escrow Vault</span>
        </div>
      </div>
    </div>
  );
}

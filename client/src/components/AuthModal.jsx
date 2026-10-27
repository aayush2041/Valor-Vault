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
          addToast?.('Welcome back! You are now signed in.', 'success');
        } else {
          addToast?.(res.error || 'Invalid email or password', 'error');
        }
      } else {
        if (password !== confirmPassword) {
          addToast?.('Passwords do not match', 'error');
          setLoading(false);
          return;
        }
        const res = await api.register(name, email, phone, password);
        if (res.success && res.user) {
          loginUser(res.user);
          setAuthModalOpen(false);
          addToast?.('Account created successfully!', 'success');
        } else {
          addToast?.(res.error || 'Failed to create account', 'error');
        }
      }
    } catch {
      addToast?.('Authentication error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-[#12151F] border border-[#262C3F] rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 text-[#F8FAFC]">
        {/* Close Button */}
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1A1E2E] transition cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand & Header */}
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#7C4DFF]/15 text-[#A78BFA] border border-[#7C4DFF]/30 mb-1">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-[#F8FAFC] tracking-tight">
            {authModalMode === 'login' ? 'Welcome Back' : 'Create an Account'}
          </h2>
          <p className="text-xs text-[#94A3B8] leading-relaxed max-w-xs mx-auto">
            {authModalMode === 'login'
              ? 'Sign in to access your digital vault and manage your orders.'
              : 'Sign up to purchase verified accounts and digital gaming products.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-[#0A0C12] border border-[#222738] rounded-xl p-1">
          <button
            type="button"
            onClick={() => setAuthModalMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              authModalMode === 'login'
                ? 'bg-[#181C2A] text-[#F8FAFC] shadow-xs border border-[#282E42]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setAuthModalMode('signup')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              authModalMode === 'signup'
                ? 'bg-[#181C2A] text-[#F8FAFC] shadow-xs border border-[#282E42]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {authModalMode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@example.com"
                className="input-field pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field pl-10"
              />
            </div>
          </div>

          {authModalMode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 mt-2 text-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>{authModalMode === 'login' ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-[#1E2335]">
          <p className="text-xs text-[#94A3B8]">
            {authModalMode === 'login' ? "Don't have an account? " : 'Already registered? '}
            <button
              type="button"
              onClick={() => setAuthModalMode(authModalMode === 'login' ? 'signup' : 'login')}
              className="text-[#A78BFA] hover:text-[#C4B5FD] font-bold cursor-pointer"
            >
              {authModalMode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

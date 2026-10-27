import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Lock, Mail, User, Phone, ShieldCheck, ArrowRight } from 'lucide-react';

export default function SignupPage() {
  const { loginUser, navigate, addToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.register(name, email, phone, password);
      if (res.success && res.user) {
        loginUser(res.user);
        navigate('account');
      } else {
        addToast(res.error || 'Failed to create account', 'error');
      }
    } catch {
      addToast('Error during account creation. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#090A0F] min-h-[85vh] flex items-center justify-center px-4 py-16 text-[#F8FAFC]">
      <div className="w-full max-w-md bg-[#12151F] border border-[#222738] rounded-2xl p-8 space-y-6 shadow-xl">
        {/* Brand Emblem & Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/30 mb-2 shadow-md">
            <User className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-[#F8FAFC] tracking-tight">Create Account</h1>
          <p className="text-xs text-[#94A3B8] leading-relaxed max-w-xs mx-auto">
            Your email is used for order verification and authenticated digital vault delivery.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label htmlFor="signup-name-input" className="block text-[#CBD5E1] mb-1 font-bold">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-name-input"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full bg-[#0E1017] border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] text-xs font-semibold text-[#F8FAFC] placeholder-[#64748B] rounded-xl pl-10 pr-4 py-2.5 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email-input" className="block text-[#CBD5E1] mb-1 font-bold">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-email-input"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-[#0E1017] border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] text-xs font-semibold text-[#F8FAFC] placeholder-[#64748B] rounded-xl pl-10 pr-4 py-2.5 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-phone-input" className="block text-[#CBD5E1] mb-1 font-bold">Mobile Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-phone-input"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98000 00000"
                className="w-full bg-[#0E1017] border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] text-xs font-semibold text-[#F8FAFC] placeholder-[#64748B] rounded-xl pl-10 pr-4 py-2.5 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-password-input" className="block text-[#CBD5E1] mb-1 font-bold">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-password-input"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0E1017] border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] text-xs font-semibold text-[#F8FAFC] placeholder-[#64748B] rounded-xl pl-10 pr-4 py-2.5 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-confirm-password-input" className="block text-[#CBD5E1] mb-1 font-bold">Confirm Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-confirm-password-input"
                name="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0E1017] border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] text-xs font-semibold text-[#F8FAFC] placeholder-[#64748B] rounded-xl pl-10 pr-4 py-2.5 outline-none transition"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-extrabold text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Creating...' : 'Register Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="pt-2 border-t border-[#222738] text-center text-xs text-[#94A3B8]">
          <span>Already have an account? </span>
          <button
            onClick={() => navigate('login')}
            className="text-[#8B5CF6] font-bold hover:underline cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

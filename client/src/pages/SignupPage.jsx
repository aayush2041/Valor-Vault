import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Lock, Mail, User, Phone, ArrowRight } from 'lucide-react';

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
    <div className="bg-[#0B0E14] min-h-[85vh] flex items-center justify-center px-4 py-16 text-slate-200 font-sans">
      <div className="w-full max-w-md bg-[#121620] border border-[#1E2536] rounded-2xl p-8 space-y-6">
        {/* Brand Emblem & Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#7C4DFF]/15 text-[#A78BFA] border border-[#7C4DFF]/30 mb-2">
            <User className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-heading font-black text-white tracking-tight">Create Account</h1>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
            Your email is used for order verification and authenticated digital vault delivery.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-200 mb-1 font-bold uppercase tracking-wider text-[11px]">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-semibold text-white rounded-xl pl-10 pr-4 py-2.5 outline-none placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-200 mb-1 font-bold uppercase tracking-wider text-[11px]">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-semibold text-white rounded-xl pl-10 pr-4 py-2.5 outline-none placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-200 mb-1 font-bold uppercase tracking-wider text-[11px]">Mobile Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98000 00000"
                className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-semibold text-white rounded-xl pl-10 pr-4 py-2.5 outline-none placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-200 mb-1 font-bold uppercase tracking-wider text-[11px]">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-semibold text-white rounded-xl pl-10 pr-4 py-2.5 outline-none placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-200 mb-1 font-bold uppercase tracking-wider text-[11px]">Confirm Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-semibold text-white rounded-xl pl-10 pr-4 py-2.5 outline-none placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-black text-xs uppercase tracking-widest transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Creating...' : 'Register Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="pt-2 border-t border-[#1E2536] text-center text-xs text-slate-400">
          <span>Already have an account? </span>
          <button
            onClick={() => navigate('login')}
            className="text-[#A78BFA] font-bold hover:underline"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

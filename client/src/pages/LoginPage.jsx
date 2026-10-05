import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Lock, Mail, ArrowRight } from 'lucide-react';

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
    <div className="bg-[#0B0E14] min-h-[80vh] flex items-center justify-center px-4 py-16 text-slate-200 font-sans">
      <div className="w-full max-w-md bg-[#121620] border border-[#1E2536] rounded-2xl p-8 space-y-6">
        {/* Brand Emblem & Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#7C4DFF]/15 text-[#A78BFA] border border-[#7C4DFF]/30 mb-2">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-heading font-black text-white tracking-tight">Welcome Back</h1>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
            Login to your ValorVault account to manage orders and access your digital vault.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-200 mb-1.5 font-bold uppercase tracking-wider text-[11px]">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-semibold text-white rounded-xl pl-10 pr-4 py-3 outline-none placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-slate-200 font-bold uppercase tracking-wider text-[11px]">Password</label>
              <button
                type="button"
                onClick={() => addToast('Please reach out via the Support Desk to reset your password.', 'info')}
                className="text-[11px] text-[#A78BFA] hover:underline font-semibold"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] text-xs font-semibold text-white rounded-xl pl-10 pr-4 py-3 outline-none placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-black text-xs uppercase tracking-widest transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="pt-2 border-t border-[#1E2536] text-center text-xs text-slate-400">
          <span>Don't have an account? </span>
          <button
            onClick={() => navigate('signup')}
            className="text-[#A78BFA] font-bold hover:underline"
          >
            Create an Account
          </button>
        </div>
      </div>
    </div>
  );
}

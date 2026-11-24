import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { loginUser, navigate, addToast } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="bg-[#0B0F14] min-h-[80vh] flex items-center justify-center px-4 py-12 sm:py-16 text-[#F4F7FA]">
      <div className="w-full max-w-md bg-[#141A22] border border-[#27313D] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        {/* Brand Emblem & Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#202936] text-[#25D3C0] border border-[#27313D] mb-2 shadow-md">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-[#F4F7FA] tracking-tight">Welcome Back</h1>
          <p className="text-xs text-[#718096] leading-relaxed max-w-xs mx-auto">
            Login to your ValorVault account to manage orders and access your digital vault.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="form-group">
            <label htmlFor="login-email-input" className="block text-[#98A4B5] font-bold">
              Email Address
            </label>
            <div className="input-wrapper has-leading-icon">
              <span className="input-icon-leading">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="login-email-input"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="input-field input-with-icon"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="flex justify-between items-center">
              <label htmlFor="login-password-input" className="text-[#98A4B5] font-bold">
                Password
              </label>
              <button
                type="button"
                onClick={() => addToast('Please reach out via the Support Desk to reset your password.', 'info')}
                className="text-[11px] text-[#25D3C0] hover:underline font-bold cursor-pointer"
              >
                Forgot?
              </button>
            </div>
            <div className="input-wrapper has-leading-icon has-trailing-action">
              <span className="input-icon-leading">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="login-password-input"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field input-with-icon input-with-action"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="input-icon-trailing"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 px-4 text-xs uppercase font-extrabold tracking-wider"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="pt-2 border-t border-[#27313D] text-center text-xs text-[#718096]">
          <span>Don't have an account? </span>
          <button
            onClick={() => navigate('signup')}
            className="text-[#25D3C0] font-bold hover:underline cursor-pointer"
          >
            Create an Account
          </button>
        </div>
      </div>
    </div>
  );
}

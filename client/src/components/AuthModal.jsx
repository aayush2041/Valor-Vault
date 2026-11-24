import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { X, Lock, Mail, User, Phone, ArrowRight, Eye, EyeOff } from 'lucide-react';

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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150 overflow-y-auto">
      <div className="relative w-full max-w-[420px] max-h-[calc(100dvh-1.5rem)] bg-[#141A22] border border-[#27313D] rounded-2xl shadow-2xl p-4 sm:p-6 text-[#F4F7FA] flex flex-col my-auto overflow-hidden">
        {/* Close Button: safely positioned with clear spacing away from heading */}
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-3.5 right-3.5 p-2 rounded-xl text-[#718096] hover:text-[#F4F7FA] hover:bg-[#202936] transition cursor-pointer z-20"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Scrollable Modal Content Body (fits keyboards without clipping) */}
        <div className="overflow-y-auto overflow-x-hidden pr-0.5 space-y-4 sm:space-y-4.5 flex-1">
          {/* Brand & Header */}
          <div className="text-center space-y-1 pt-1 px-8">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#202936] text-[#25D3C0] border border-[#27313D] mb-0.5">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#F4F7FA] tracking-tight">
              {authModalMode === 'login' ? 'Welcome Back' : 'Create an Account'}
            </h2>
            <p className="text-xs text-[#718096] leading-relaxed max-w-xs mx-auto">
              {authModalMode === 'login'
                ? 'Sign in to access your digital vault and manage orders.'
                : 'Sign up to purchase verified accounts and digital gaming products.'}
            </p>
          </div>

          {/* Mode Toggle Tabs: equal 50/50 grid, guaranteed alignment */}
          <div className="grid grid-cols-2 bg-[#0B0F14] border border-[#27313D] rounded-xl p-1 gap-1">
            <button
              type="button"
              onClick={() => setAuthModalMode('login')}
              className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer text-center ${
                authModalMode === 'login'
                  ? 'bg-[#202936] text-[#F4F7FA] shadow-xs border border-[#27313D]'
                  : 'text-[#718096] hover:text-[#F4F7FA]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthModalMode('signup')}
              className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer text-center ${
                authModalMode === 'signup'
                  ? 'bg-[#202936] text-[#F4F7FA] shadow-xs border border-[#27313D]'
                  : 'text-[#718096] hover:text-[#F4F7FA]'
              }`}
            >
              Register
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-3.5">
            {authModalMode === 'signup' && (
              <>
                <div className="form-group">
                  <label htmlFor="auth-modal-name" className="block text-xs font-semibold text-[#98A4B5]">
                    Full Name
                  </label>
                  <div className="input-wrapper has-leading-icon">
                    <span className="input-icon-leading">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      id="auth-modal-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="input-field input-with-icon"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="auth-modal-phone" className="block text-xs font-semibold text-[#98A4B5]">
                    Phone Number
                  </label>
                  <div className="input-wrapper has-leading-icon">
                    <span className="input-icon-leading">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input
                      id="auth-modal-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="input-field input-with-icon"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="auth-modal-email" className="block text-xs font-semibold text-[#98A4B5]">
                Email Address
              </label>
              <div className="input-wrapper has-leading-icon">
                <span className="input-icon-leading">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="auth-modal-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="player@example.com"
                  className="input-field input-with-icon"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="auth-modal-password" className="block text-xs font-semibold text-[#98A4B5]">
                Password
              </label>
              <div className="input-wrapper has-leading-icon has-trailing-action">
                <span className="input-icon-leading">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="auth-modal-password"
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

            {authModalMode === 'signup' && (
              <div className="form-group">
                <label htmlFor="auth-modal-confirm-password" className="block text-xs font-semibold text-[#98A4B5]">
                  Confirm Password
                </label>
                <div className="input-wrapper has-leading-icon has-trailing-action">
                  <span className="input-icon-leading">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    id="auth-modal-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field input-with-icon input-with-action"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="input-icon-trailing"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 mt-1.5 text-xs uppercase font-extrabold tracking-wider flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-[#0B0F14] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{authModalMode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-[#27313D]">
            <p className="text-xs text-[#718096]">
              {authModalMode === 'login' ? "Don't have an account? " : 'Already registered? '}
              <button
                type="button"
                onClick={() => setAuthModalMode(authModalMode === 'login' ? 'signup' : 'login')}
                className="text-[#25D3C0] hover:text-[#32E2CE] font-bold cursor-pointer"
              >
                {authModalMode === 'login' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

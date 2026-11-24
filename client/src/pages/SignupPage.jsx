import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Lock, Mail, User, Phone, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function SignupPage() {
  const { loginUser, navigate, addToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
    <div className="bg-[#0B0F14] min-h-[85vh] flex items-center justify-center px-4 py-12 sm:py-16 text-[#F4F7FA]">
      <div className="w-full max-w-md bg-[#141A22] border border-[#27313D] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        {/* Brand Emblem & Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#202936] text-[#25D3C0] border border-[#27313D] mb-2 shadow-md">
            <User className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-[#F4F7FA] tracking-tight">Create Account</h1>
          <p className="text-xs text-[#718096] leading-relaxed max-w-xs mx-auto">
            Your email is used for order verification and authenticated digital vault delivery.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="form-group">
            <label htmlFor="signup-name-input" className="block text-[#98A4B5] font-bold">
              Full Name
            </label>
            <div className="input-wrapper has-leading-icon">
              <span className="input-icon-leading">
                <User className="w-4 h-4" />
              </span>
              <input
                id="signup-name-input"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Full Name"
                className="input-field input-with-icon"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="signup-email-input" className="block text-[#98A4B5] font-bold">
              Email Address
            </label>
            <div className="input-wrapper has-leading-icon">
              <span className="input-icon-leading">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="signup-email-input"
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
            <label htmlFor="signup-phone-input" className="block text-[#98A4B5] font-bold">
              Mobile Phone Number
            </label>
            <div className="input-wrapper has-leading-icon">
              <span className="input-icon-leading">
                <Phone className="w-4 h-4" />
              </span>
              <input
                id="signup-phone-input"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98000 00000"
                className="input-field input-with-icon"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="signup-password-input" className="block text-[#98A4B5] font-bold">
              Password
            </label>
            <div className="input-wrapper has-leading-icon has-trailing-action">
              <span className="input-icon-leading">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="signup-password-input"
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

          <div className="form-group">
            <label htmlFor="signup-confirm-password-input" className="block text-[#98A4B5] font-bold">
              Confirm Password
            </label>
            <div className="input-wrapper has-leading-icon has-trailing-action">
              <span className="input-icon-leading">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="signup-confirm-password-input"
                name="confirmPassword"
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

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 px-4 text-xs uppercase font-extrabold tracking-wider"
            >
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="pt-2 border-t border-[#27313D] text-center text-xs text-[#718096]">
          <span>Already registered? </span>
          <button
            onClick={() => navigate('login')}
            className="text-[#25D3C0] font-bold hover:underline cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

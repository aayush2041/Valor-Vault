import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Mail, Phone, MessageSquare, Headphones, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { api } from '../api';

export default function ContactPage() {
  const { currentUser, showToast, settings } = useStore();
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: '',
    comment: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.comment) {
      showToast?.('Please fill out all required fields', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.createTicket({
        title: `Contact Inquiry from ${formData.name}`,
        message: `${formData.comment}\n\nPhone: ${formData.phone || 'N/A'}`,
        user_email: formData.email,
        priority: 'medium'
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-[#0B0F14] text-[#B7C2D0] min-h-screen py-12 lg:py-20">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="border-b border-[#1E2836] pb-6 mb-10 max-w-4xl">
          <span className="text-xs uppercase tracking-widest text-[#2DD4BF] font-extrabold">
            Customer Support & Assistance
          </span>
          <h1 className="font-heading font-extrabold text-3xl sm:text-5xl uppercase tracking-tight text-[#F3F6FA] mt-2">
            Contact Us
          </h1>
          <p className="text-sm font-semibold text-[#8996A7] mt-2">
            Have questions about accounts, verification, or payments? We respond within minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 max-w-4xl">
          
          {/* Left Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="p-8 border border-[#2B3745] rounded-2xl bg-[#151C25] text-center space-y-4 shadow-xl">
                <div className="w-12 h-12 bg-emerald-500/10 text-[#34D399] border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-xl uppercase text-[#F3F6FA]">Message Received</h3>
                <p className="text-sm text-[#8996A7]">
                  Thank you for reaching out. A ValorVault support agent will respond to <strong className="text-[#F3F6FA]">{formData.email}</strong> within 15 minutes.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', phone: '', comment: '' });
                  }}
                  className="btn-primary px-6 py-2.5 text-xs"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 bg-[#151C25] border border-[#2B3745] rounded-2xl p-6 sm:p-8 shadow-xl">
                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-[#B7C2D0]">
                    Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Your Name"
                    className="w-full px-4 py-3 border border-[#2B3745] focus:border-[#2DD4BF] focus:ring-1 focus:ring-[#2DD4BF]/30 rounded-xl text-sm outline-none font-sans bg-[#11151C] text-[#F3F6FA] placeholder-[#8996A7] transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-[#B7C2D0]">
                      Email <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@email.com"
                      className="w-full px-4 py-3 border border-[#2B3745] focus:border-[#2DD4BF] focus:ring-1 focus:ring-[#2DD4BF]/30 rounded-xl text-sm outline-none font-sans bg-[#11151C] text-[#F3F6FA] placeholder-[#8996A7] transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-[#B7C2D0]">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full px-4 py-3 border border-[#2B3745] focus:border-[#2DD4BF] focus:ring-1 focus:ring-[#2DD4BF]/30 rounded-xl text-sm outline-none font-sans bg-[#11151C] text-[#F3F6FA] placeholder-[#8996A7] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-[#B7C2D0]">
                    Comment / Details <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={formData.comment}
                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                    placeholder="Include your Order ID or question about accounts/payments..."
                    className="w-full px-4 py-3 border border-[#2B3745] focus:border-[#2DD4BF] focus:ring-1 focus:ring-[#2DD4BF]/30 rounded-xl text-sm outline-none font-sans resize-y bg-[#11151C] text-[#F3F6FA] placeholder-[#8996A7] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3.5 text-xs uppercase tracking-wider"
                >
                  <span>{loading ? 'Sending...' : 'Send Message'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right Direct Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-[#151C25] border border-[#2B3745] rounded-2xl space-y-4 shadow-xl">
              <h3 className="font-heading font-bold text-base uppercase text-[#F3F6FA]">
                Direct Contacts
              </h3>
              
              <div className="space-y-3.5 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1C2632] flex items-center justify-center shrink-0 mt-0.5 border border-[#2B3745]">
                    <Mail className="w-4 h-4 text-[#2DD4BF]" />
                  </div>
                  <div>
                    <span className="font-bold text-[#F3F6FA] block">Email Support</span>
                    <a
                      href={`mailto:${settings?.support_email || 'iushyt12@gmail.com'}`}
                      className="text-[#8996A7] hover:text-[#2DD4BF] font-medium transition-colors"
                    >
                      {settings?.support_email || 'iushyt12@gmail.com'}
                    </a>
                  </div>
                </div>

                {settings?.support_phone && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#1C2632] flex items-center justify-center shrink-0 mt-0.5 border border-[#2B3745]">
                      <Phone className="w-4 h-4 text-[#2DD4BF]" />
                    </div>
                    <div>
                      <span className="font-bold text-[#F3F6FA] block">Helpline</span>
                      <span className="text-[#8996A7] font-medium">{settings.support_phone}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1C2632] flex items-center justify-center shrink-0 mt-0.5 border border-[#2B3745]">
                    <Headphones className="w-4 h-4 text-[#2DD4BF]" />
                  </div>
                  <div>
                    <span className="font-bold text-[#F3F6FA] block">Live Desk Hours</span>
                    <span className="text-[#8996A7]">{settings?.support_hours || '09:00 AM – 11:30 PM IST (7 Days/Week)'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1C2632] flex items-center justify-center shrink-0 mt-0.5 border border-[#2B3745]">
                    <MessageSquare className="w-4 h-4 text-[#2DD4BF]" />
                  </div>
                  <div>
                    <span className="font-bold text-[#F3F6FA] block">Direct Turnaround</span>
                    <span className="text-[#8996A7]">Tickets reviewed within 15 minutes</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 border border-emerald-500/30 bg-emerald-500/10 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-[#34D399] font-bold text-xs uppercase">
                <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                <span>Buyer Protection Guarantee</span>
              </div>
              <p className="text-xs text-[#8996A7] leading-relaxed font-sans">
                Every transaction on ValorVault is backed by our customer protection fund. If credentials fail verification within warranty, you are eligible for immediate replacement or full refund.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

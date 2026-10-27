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
    <div className="w-full bg-[#090A0F] text-[#F8FAFC] min-h-screen py-12 lg:py-20">
      <div className="max-w-[1240px] mx-auto px-6">
        
        {/* Header */}
        <div className="border-b border-[#222738] pb-6 mb-10 max-w-4xl">
          <span className="text-xs uppercase tracking-widest text-[#8B5CF6] font-bold">
            Customer Support & Assistance
          </span>
          <h1 className="font-heading font-extrabold text-3xl sm:text-5xl uppercase tracking-tight text-[#F8FAFC] mt-2">
            Contact Us
          </h1>
          <p className="text-sm font-semibold text-[#94A3B8] mt-2">
            Have questions about accounts, verification, or payments? We respond within minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 max-w-4xl">
          
          {/* Left Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="p-8 border border-[#222738] rounded-2xl bg-[#12151F] text-center space-y-4 shadow-xl">
                <div className="w-12 h-12 bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-xl uppercase text-[#F8FAFC]">Message Received</h3>
                <p className="text-sm text-[#94A3B8]">
                  Thank you for reaching out. A ValorVault support agent will respond to <strong className="text-white">{formData.email}</strong> within 15 minutes.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', phone: '', comment: '' });
                  }}
                  className="px-6 py-2.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-md"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 bg-[#12151F] border border-[#222738] rounded-2xl p-6 sm:p-8 shadow-xl">
                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-[#CBD5E1]">
                    Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Your Name"
                    className="w-full px-4 py-3 border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] rounded-xl text-sm outline-none font-sans bg-[#0E1017] text-[#F8FAFC] placeholder-[#64748B] transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-[#CBD5E1]">
                      Email <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@email.com"
                      className="w-full px-4 py-3 border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] rounded-xl text-sm outline-none font-sans bg-[#0E1017] text-[#F8FAFC] placeholder-[#64748B] transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-[#CBD5E1]">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full px-4 py-3 border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] rounded-xl text-sm outline-none font-sans bg-[#0E1017] text-[#F8FAFC] placeholder-[#64748B] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-[#CBD5E1]">
                    Comment / Details <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={formData.comment}
                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                    placeholder="Include your Order ID or question about accounts/payments..."
                    className="w-full px-4 py-3 border border-[#222738] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] rounded-xl text-sm outline-none font-sans resize-y bg-[#0E1017] text-[#F8FAFC] placeholder-[#64748B] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-bold text-xs uppercase tracking-widest rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-lg"
                >
                  <span>{loading ? 'Sending...' : 'Send Message'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right Direct Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-[#12151F] border border-[#222738] rounded-2xl space-y-4 shadow-xl">
              <h3 className="font-heading font-bold text-base uppercase text-[#F8FAFC]">
                Direct Contacts
              </h3>
              
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#F8FAFC] block">Email Support</span>
                    <a
                      href={`mailto:${settings?.support_email || 'iushyt12@gmail.com'}`}
                      className="text-[#94A3B8] hover:text-[#8B5CF6] font-medium transition-colors"
                    >
                      {settings?.support_email || 'iushyt12@gmail.com'}
                    </a>
                  </div>
                </div>

                {settings?.support_phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#F8FAFC] block">Helpline</span>
                      <span className="text-[#94A3B8] font-medium">{settings.support_phone}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Headphones className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#F8FAFC] block">Live Hours</span>
                    <span className="text-[#94A3B8]">{settings?.support_hours || '09:00 AM – 11:30 PM IST (7 Days/Week)'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageSquare className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#F8FAFC] block">Direct Turnaround</span>
                    <span className="text-[#94A3B8]">Tickets reviewed within 15 minutes</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 border border-emerald-500/30 bg-emerald-950/30 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Buyer Protection Guarantee</span>
              </div>
              <p className="text-xs text-emerald-200/80 leading-relaxed font-sans">
                Every transaction on ValorVault is backed by our customer protection fund. If credentials fail verification within warranty, you are eligible for immediate replacement or full refund.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

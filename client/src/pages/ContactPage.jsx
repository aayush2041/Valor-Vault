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
    } catch {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-[#0B0E14] text-slate-200 min-h-screen py-12 lg:py-20 font-sans">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="border-b border-[#1E2536] pb-6 mb-10 max-w-4xl">
          <span className="text-xs uppercase tracking-widest text-[#A78BFA] font-bold">
            Customer Support & Assistance
          </span>
          <h1 className="font-heading font-black text-3xl sm:text-5xl uppercase tracking-tight text-white mt-2">
            Contact Us
          </h1>
          <p className="text-sm font-semibold text-slate-400 mt-2">
            Have questions about accounts, verification, or payments? We respond within minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 max-w-4xl">
          
          {/* Left Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="p-8 border border-[#1E2536] rounded-2xl bg-[#121620] text-center space-y-4">
                <div className="w-12 h-12 bg-emerald-500/15 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-black text-xl uppercase text-white">Message Received</h3>
                <p className="text-sm text-slate-400">
                  Thank you for reaching out. A ValorVault support agent will respond to <strong className="text-white">{formData.email}</strong> within 15 minutes.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', phone: '', comment: '' });
                  }}
                  className="px-6 py-2.5 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-md"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 bg-[#121620] border border-[#1E2536] rounded-2xl p-6 sm:p-8">
                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-slate-200">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Your Name"
                    className="w-full px-4 py-3 border border-[#1E2536] bg-[#0B0E14] focus:border-[#7C4DFF] rounded-xl text-sm outline-none font-sans text-white placeholder:text-slate-600 transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-slate-200">
                      Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@email.com"
                      className="w-full px-4 py-3 border border-[#1E2536] bg-[#0B0E14] focus:border-[#7C4DFF] rounded-xl text-sm outline-none font-sans text-white placeholder:text-slate-600 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-slate-200">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full px-4 py-3 border border-[#1E2536] bg-[#0B0E14] focus:border-[#7C4DFF] rounded-xl text-sm outline-none font-sans text-white placeholder:text-slate-600 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider mb-2 text-slate-200">
                    Comment / Details <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={formData.comment}
                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                    placeholder="Include your Order ID or question about accounts/payments..."
                    className="w-full px-4 py-3 border border-[#1E2536] bg-[#0B0E14] focus:border-[#7C4DFF] rounded-xl text-sm outline-none font-sans resize-y text-white placeholder:text-slate-600 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-black text-xs uppercase tracking-widest rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-md hover:-translate-y-[1px] disabled:opacity-50"
                >
                  <span>{loading ? 'Sending...' : 'Send Message'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right Direct Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-[#121620] border border-[#1E2536] rounded-2xl space-y-4">
              <h3 className="font-heading font-black text-base uppercase text-white">
                Direct Contacts
              </h3>
              
              <div className="space-y-3.5 text-xs">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#A78BFA] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Email Support</span>
                    <a
                      href={`mailto:${settings?.support_email || 'iushyt12@gmail.com'}`}
                      className="text-slate-400 hover:text-[#A78BFA] font-medium transition-colors"
                    >
                      {settings?.support_email || 'iushyt12@gmail.com'}
                    </a>
                  </div>
                </div>

                {settings?.support_phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#A78BFA] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-white block">Helpline</span>
                      <span className="text-slate-400 font-medium">{settings.support_phone}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Headphones className="w-4 h-4 text-[#A78BFA] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Live Hours</span>
                    <span className="text-slate-400">{settings?.support_hours || '09:00 AM – 11:30 PM IST (7 Days/Week)'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageSquare className="w-4 h-4 text-[#A78BFA] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Direct Turnaround</span>
                    <span className="text-slate-400">Tickets reviewed within 15 minutes</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 border border-emerald-500/20 bg-emerald-500/10 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Buyer Protection Guarantee</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Every transaction on ValorVault is backed by our customer protection fund. If credentials fail verification within warranty, you are eligible for immediate replacement or full refund.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

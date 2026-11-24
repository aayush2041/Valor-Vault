import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, Clock, Mail, LayoutDashboard, MessageSquare, Headphones, ArrowRight, CheckCircle2, Zap } from 'lucide-react';

export default function ProcessPage() {
  const { navigate } = useStore();
  const [orderQuery, setOrderQuery] = useState('');

  const handleTrackOrder = (e) => {
    e.preventDefault();
    if (orderQuery.trim()) {
      navigate('orders', { id: orderQuery.trim() });
    }
  };

  return (
    <div className="w-full bg-[#0B0F14] text-[#98A4B5] min-h-screen py-12 lg:py-20">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        
        {/* Top Header */}
        <div className="border-b border-[#27313D] pb-6 mb-10 max-w-4xl">
          <span className="text-xs uppercase tracking-widest text-[#25D3C0] font-extrabold">
            Policy & Escrow Protocol
          </span>
          <h1 className="font-heading font-extrabold text-3xl sm:text-5xl uppercase tracking-tight text-[#F4F7FA] mt-2">
            Shipping & Delivery Policy
          </h1>
          <p className="text-sm font-semibold text-[#718096] mt-2">
            Digital Delivery Workflow & Escrow Verification Protocol – ValorVault
          </p>
        </div>

        {/* Content Box */}
        <div className="space-y-8 font-sans max-w-4xl">
          
          {/* Main Statement */}
          <div className="p-6 bg-[#141A22] border border-[#27313D] rounded-2xl shadow-xl">
            <h2 className="font-heading font-bold text-lg uppercase text-[#F4F7FA] mb-2 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              100% Digital Delivery Guarantee
            </h2>
            <p className="text-sm text-[#718096] leading-relaxed">
              All products sold on <strong className="text-[#F4F7FA]">ValorVault</strong> are delivered digitally. No physical shipment is involved. Once your payment is verified via UPI or Bank Transfer, your account credentials, activation codes, or digital items are dispatched securely directly to your private customer vault.
            </p>
          </div>

          {/* Delivery Times */}
          <div>
            <h3 className="font-heading font-extrabold text-xl uppercase tracking-tight text-[#F4F7FA] mb-4">
              Estimated Delivery Times
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 border border-[#27313D] rounded-2xl bg-[#141A22] shadow-xl">
                <div className="flex items-center gap-2 text-[#25D3C0] mb-2">
                  <Zap className="w-5 h-5" />
                  <span className="text-xs uppercase font-extrabold tracking-wider">Automated Products</span>
                </div>
                <h4 className="font-heading font-bold text-lg text-[#F4F7FA]">Instant to 30 Minutes</h4>
                <p className="text-xs text-[#718096] mt-1">
                  For automated verified inventory, prepaid codes, and pre-audited digital items.
                </p>
              </div>

              <div className="p-5 border border-[#27313D] rounded-2xl bg-[#141A22] shadow-xl">
                <div className="flex items-center gap-2 text-[#718096] mb-2">
                  <Clock className="w-5 h-5" />
                  <span className="text-xs uppercase font-extrabold tracking-wider">Manual Escrow Transfer</span>
                </div>
                <h4 className="font-heading font-bold text-lg text-[#F4F7FA]">Up to 24 Hours</h4>
                <p className="text-xs text-[#718096] mt-1">
                  For high-tier accounts, custom rank transfers, and multi-factor re-binding.
                </p>
              </div>
            </div>
          </div>

          {/* Delivery Channels */}
          <div>
            <h3 className="font-heading font-extrabold text-xl uppercase tracking-tight text-[#F4F7FA] mb-4">
              Orders May Be Delivered Through
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 border border-[#27313D] rounded-2xl text-center flex flex-col items-center bg-[#141A22] shadow-xl">
                <Mail className="w-6 h-6 text-[#25D3C0] mb-2" />
                <span className="font-bold text-sm text-[#F4F7FA]">Email</span>
                <span className="text-[11px] text-[#718096] mt-1">To registered email address</span>
              </div>
              <div className="p-5 border border-[#27313D] rounded-2xl text-center flex flex-col items-center bg-[#141A22] shadow-xl">
                <LayoutDashboard className="w-6 h-6 text-[#25D3C0] mb-2" />
                <span className="font-bold text-sm text-[#F4F7FA]">Customer Dashboard</span>
                <span className="text-[11px] text-[#718096] mt-1">Encrypted Digital Vault</span>
              </div>
              <div className="p-5 border border-[#27313D] rounded-2xl text-center flex flex-col items-center bg-[#141A22] shadow-xl">
                <MessageSquare className="w-6 h-6 text-[#25D3C0] mb-2" />
                <span className="font-bold text-sm text-[#F4F7FA]">Live Chat</span>
                <span className="text-[11px] text-[#718096] mt-1">Direct agent transfer</span>
              </div>
              <div className="p-5 border border-[#27313D] rounded-2xl text-center flex flex-col items-center bg-[#141A22] shadow-xl">
                <Headphones className="w-6 h-6 text-[#25D3C0] mb-2" />
                <span className="font-bold text-sm text-[#F4F7FA]">Discord Support</span>
                <span className="text-[11px] text-[#718096] mt-1">Private ticket room</span>
              </div>
            </div>
          </div>

          {/* Escrow Guarantee & Support Notice */}
          <div className="p-6 border border-[#27313D] rounded-2xl bg-[#141A22] text-white space-y-3 shadow-xl">
            <h4 className="font-heading font-bold text-base uppercase text-[#F4F7FA] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              24-Hour Guarantee Notice
            </h4>
            <p className="text-xs text-[#718096] leading-relaxed">
              If your order has not been received within 24 hours, please contact our support team immediately with your Order Number and payment UTR reference. Our team responds within 15 minutes.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => navigate('contact')}
                className="btn-primary px-6 py-2.5 text-xs"
              >
                Open Support Ticket
              </button>
            </div>
          </div>

          {/* Quick Order Lookup Form */}
          <div className="pt-6 border-t border-[#27313D]">
            <h4 className="font-heading font-bold text-base uppercase mb-3 text-[#F4F7FA]">
              Already have an Order ID?
            </h4>
            <form onSubmit={handleTrackOrder} className="flex gap-2 max-w-md">
              <input
                type="text"
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                placeholder="Enter Order ID (e.g. VV-12345)"
                className="flex-1 px-4 py-3 border border-[#27313D] focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 rounded-xl text-sm outline-none font-mono bg-[#141A22] text-[#F4F7FA] placeholder-[#718096] transition"
              />
              <button
                type="submit"
                className="btn-primary px-6 py-3 text-xs"
              >
                Track
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

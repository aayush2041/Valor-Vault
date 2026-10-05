import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Headphones, Mail, Phone, Clock, MessageSquare, Send, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function CustomerSupportPage() {
  const { currentUser, settings, addToast } = useStore();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTickets();
  }, [currentUser]);

  const loadTickets = async () => {
    try {
      const email = currentUser?.email || '';
      const res = await api.getTickets({ email });
      if (res.success) setTickets(res.tickets);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    setLoading(true);
    try {
      const res = await api.createTicket({
        customer_name: currentUser?.name || 'Customer',
        customer_email: currentUser?.email || '',
        customer_phone: currentUser?.phone || '',
        order_number: orderNumber.trim() || undefined,
        subject: subject.trim(),
        message: message.trim()
      });

      if (res.success) {
        addToast('Support ticket opened successfully. Our team will review it shortly.', 'success');
        setSubject('');
        setMessage('');
        setOrderNumber('');
        loadTickets();
      } else {
        addToast(res.error || 'Failed to submit ticket', 'error');
      }
    } catch {
      addToast('Error submitting support ticket', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0B0E14] min-h-screen py-10 lg:py-16 text-slate-200 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-xl space-y-2">
          <span className="text-xs font-bold uppercase text-[#A78BFA] tracking-wider">
            Official Helpdesk
          </span>
          <h1 className="text-3xl font-heading font-black text-white tracking-tight">Customer Support</h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Need help with manual payment verification, credentials access, or account warranty? Submit a ticket below or reach out directly.
          </p>
        </div>

        {/* Desk Info Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-[#121620] border border-[#1E2536] flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#7C4DFF]/15 text-[#A78BFA] flex items-center justify-center border border-[#7C4DFF]/30">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Operating Hours</span>
              <span className="text-xs font-extrabold text-white">{settings.support_hours || '09:00 AM – 11:30 PM IST'}</span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#121620] border border-[#1E2536] flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Official Support Email</span>
              <a href={`mailto:${settings.support_email || 'iushyt12@gmail.com'}`} className="text-xs font-extrabold text-white hover:text-[#A78BFA] transition-colors">
                {settings.support_email || 'iushyt12@gmail.com'}
              </a>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#121620] border border-[#1E2536] flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Ticket Resolution</span>
              <span className="text-xs font-extrabold text-white">Average replies &lt; 15 mins</span>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submit Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#121620] rounded-2xl border border-[#1E2536] p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-heading font-black text-white">Open a Support Ticket</h2>
            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-200 font-bold uppercase tracking-wider text-[11px] mb-1.5">Related Order Number (Optional)</label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. VV-10248"
                  className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] rounded-xl px-4 py-2.5 text-white outline-none placeholder:text-slate-600 transition"
                />
              </div>

              <div>
                <label className="block text-slate-200 font-bold uppercase tracking-wider text-[11px] mb-1.5">Subject / Issue Type *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Question about payment reconciliation or Riot login"
                  className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] rounded-xl px-4 py-2.5 text-white outline-none placeholder:text-slate-600 transition"
                />
              </div>

              <div>
                <label className="block text-slate-200 font-bold uppercase tracking-wider text-[11px] mb-1.5">Message Details *</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your inquiry in detail..."
                  className="w-full bg-[#0B0E14] border border-[#1E2536] focus:border-[#7C4DFF] rounded-xl p-3 text-white outline-none resize-none placeholder:text-slate-600 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-black text-xs uppercase tracking-widest transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'Submitting...' : 'Submit Support Request'}</span>
              </button>
            </form>
          </div>

          {/* Ticket History (5 cols) */}
          <div className="lg:col-span-5 bg-[#121620] rounded-2xl border border-[#1E2536] p-6 sm:p-8 space-y-4">
            <h3 className="font-heading font-black text-base text-white">Your Recent Tickets</h3>
            {tickets.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No submitted tickets found.</p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div key={t.id} className="p-4 rounded-xl bg-[#0B0E14] border border-[#1E2536] space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-white">{t.ticket_number}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#7C4DFF]/15 text-[#A78BFA] border border-[#7C4DFF]/30 uppercase">
                        {t.status}
                      </span>
                    </div>
                    <p className="font-bold text-white">{t.subject}</p>
                    <p className="text-slate-400 line-clamp-2">{t.message}</p>
                    {t.admin_reply && (
                      <div className="mt-2 p-2.5 rounded-xl bg-[#161B26] border border-[#232B3E] text-slate-200">
                        <span className="font-bold text-[#A78BFA] block text-[10px]">Support Desk Response:</span>
                        {t.admin_reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

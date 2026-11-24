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
    <div className="bg-[#0B0F14] min-h-screen py-10 text-[#F4F7FA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-xl space-y-2">
          <span className="text-xs font-bold uppercase text-[#25D3C0] tracking-wider">
            Official Helpdesk
          </span>
          <h1 className="text-3xl font-heading font-extrabold text-[#F4F7FA] tracking-tight uppercase">Customer Support</h1>
          <p className="text-xs sm:text-sm text-[#718096] leading-relaxed font-sans">
            Need help with manual payment verification, credentials access, or account warranty? Submit a ticket below or reach out directly.
          </p>
        </div>

        {/* Desk Info Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-[#141A22] border border-[#27313D] shadow-xl flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#25D3C0]/15 text-[#25D3C0] border border-[#25D3C0]/30 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-[#718096] block font-medium">Operating Hours</span>
              <span className="text-xs font-extrabold text-[#F4F7FA]">{settings.support_hours || '09:00 AM – 11:30 PM IST'}</span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#141A22] border border-[#27313D] shadow-xl flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-[#25D3C0] border border-emerald-500/30 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-[#718096] block font-medium">Official Support Email</span>
              <a href={`mailto:${settings.support_email || 'iushyt12@gmail.com'}`} className="text-xs font-extrabold text-[#F4F7FA] hover:text-[#25D3C0] transition-colors">
                {settings.support_email || 'iushyt12@gmail.com'}
              </a>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#141A22] border border-[#27313D] shadow-xl flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#25D3C0]/15 text-[#25D3C0] border border-[#25D3C0]/30 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-[#718096] block font-medium">Ticket Resolution</span>
              <span className="text-xs font-extrabold text-[#F4F7FA]">Average replies &lt; 15 mins</span>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submit Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#141A22] rounded-2xl border border-[#27313D] p-6 sm:p-8 shadow-xl space-y-6">
            <h2 className="text-xl font-heading font-extrabold uppercase text-[#F4F7FA] tracking-tight">Open a Support Ticket</h2>
            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#98A4B5] font-bold uppercase tracking-wider text-[11px] mb-1.5">
                  Related Order Number <span className="text-[#718096] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. VV-10248"
                  className="w-full bg-[#141A22] border border-[#27313D] focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 rounded-xl px-4 py-2.5 text-[#F4F7FA] placeholder-[#718096] outline-none font-mono transition"
                />
              </div>

              <div>
                <label className="block text-[#98A4B5] font-bold uppercase tracking-wider text-[11px] mb-1.5">
                  Subject / Issue Type <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Question about payment reconciliation or Riot login"
                  className="w-full bg-[#141A22] border border-[#27313D] focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 rounded-xl px-4 py-2.5 text-[#F4F7FA] placeholder-[#718096] outline-none transition"
                />
              </div>

              <div>
                <label className="block text-[#98A4B5] font-bold uppercase tracking-wider text-[11px] mb-1.5">
                  Message Details <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your inquiry in detail..."
                  className="w-full bg-[#141A22] border border-[#27313D] focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 rounded-xl p-3 text-[#F4F7FA] placeholder-[#718096] outline-none resize-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 text-xs uppercase tracking-wider"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'Submitting...' : 'Submit Support Request'}</span>
              </button>
            </form>
          </div>

          {/* Ticket History (5 cols) */}
          <div className="lg:col-span-5 bg-[#141A22] rounded-2xl border border-[#27313D] p-6 sm:p-8 shadow-xl space-y-4">
            <h3 className="font-heading font-extrabold uppercase text-base text-[#F4F7FA] tracking-tight">Your Recent Tickets</h3>
            {tickets.length === 0 ? (
              <p className="text-xs text-[#718096] py-8 text-center font-sans">No submitted tickets found.</p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div key={t.id} className="p-4 rounded-xl bg-[#141A22] border border-[#27313D] space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-[#F4F7FA] font-mono">{t.ticket_number}</span>
                      <span className="badge-tag">
                        {t.status}
                      </span>
                    </div>
                    <p className="font-bold text-[#F4F7FA]">{t.subject}</p>
                    <p className="text-[#718096] line-clamp-2">{t.message}</p>
                    {t.admin_reply && (
                      <div className="mt-2 p-2.5 rounded-xl bg-[#202936] border border-[#27313D] text-[#F4F7FA]">
                        <span className="font-bold text-[#25D3C0] block text-[10px] uppercase tracking-wider">Support Desk Response:</span>
                        <p className="text-xs text-[#98A4B5] mt-0.5">{t.admin_reply}</p>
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

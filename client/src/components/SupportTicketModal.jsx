import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Headphones, X, Send, AlertCircle, CheckCircle2, Paperclip } from 'lucide-react';

export default function SupportTicketModal() {
  const { supportModalData, setSupportModalData, currentUser, addToast } = useStore();

  const [orderId, setOrderId] = useState(supportModalData?.orderId || '');
  const [issueType, setIssueType] = useState('payment_verification');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!supportModalData?.isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      addToast('Please provide a subject and detailed message', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.createTicket({
        user_id: currentUser?.id,
        customer_name: currentUser?.name || 'Customer',
        customer_email: currentUser?.email || '',
        order_id: orderId.trim() || null,
        issue_type: issueType,
        subject: subject.trim(),
        message: message.trim(),
        attachment_url: attachmentUrl.trim() || null
      });

      if (res.success) {
        addToast(`Ticket #${res.ticketNumber} created successfully! Our team will reply shortly.`, 'success');
        setSupportModalData(null);
      } else {
        addToast(res.error || 'Failed to submit ticket', 'error');
      }
    } catch (err) {
      addToast('Error submitting support ticket', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={() => setSupportModalData(null)}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />

      <div className="relative bg-[#141A22] border border-[#27313D] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-150 text-[#F4F7FA]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#27313D]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#25D3C0]/15 text-[#25D3C0] border border-[#25D3C0]/30 flex items-center justify-center">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-heading font-extrabold text-[#F4F7FA] uppercase tracking-tight">
                Create Support Ticket
              </h3>
              <p className="text-[11px] text-[#718096]">Official support desk active 09:00 - 23:30 IST</p>
            </div>
          </div>
          <button
            onClick={() => setSupportModalData(null)}
            className="text-[#718096] hover:text-[#F4F7FA] p-1.5 rounded-lg hover:bg-[#202936] transition cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-4 text-xs">
          <div>
            <label className="block text-[#98A4B5] font-bold uppercase tracking-wider text-[11px] mb-1.5">
              Issue Category <span className="text-rose-400">*</span>
            </label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full bg-[#141A22] border border-[#27313D] text-[#F4F7FA] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 outline-none cursor-pointer"
            >
              <option value="payment_verification">Payment Verification Delay</option>
              <option value="payment_problem">Payment Problem / Bank Transfer Issue</option>
              <option value="product_issue">Product Issue / Wrong Specifications</option>
              <option value="delivery_issue">Delivery Issue / Vault Access</option>
              <option value="account_issue">Account Login / Password Assistance</option>
              <option value="refund_request">Refund Request</option>
              <option value="other">Other Inquiry</option>
            </select>
          </div>

          <div>
            <label className="block text-[#98A4B5] font-bold uppercase tracking-wider text-[11px] mb-1.5">
              Related Order ID <span className="text-[#718096] font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. VV-10248"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full bg-[#141A22] border border-[#27313D] text-[#F4F7FA] placeholder-[#718096] rounded-xl px-3.5 py-2.5 text-xs font-mono font-medium focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[#98A4B5] font-bold uppercase tracking-wider text-[11px] mb-1.5">
              Subject <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              placeholder="Brief summary of your inquiry"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="w-full bg-[#141A22] border border-[#27313D] text-[#F4F7FA] placeholder-[#718096] rounded-xl px-3.5 py-2.5 text-xs font-medium focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[#98A4B5] font-bold uppercase tracking-wider text-[11px] mb-1.5">
              Detailed Message <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="Please describe your query with any relevant transaction numbers or error details..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              className="w-full bg-[#141A22] border border-[#27313D] text-[#F4F7FA] placeholder-[#718096] rounded-xl p-3 text-xs font-medium focus:border-[#25D3C0] focus:ring-1 focus:ring-[#25D3C0]/30 outline-none resize-none transition"
            />
          </div>

          <div className="form-group">
            <label className="block text-[#98A4B5] font-bold uppercase tracking-wider text-[11px] mb-1.5">
              Attachment Link <span className="text-[#718096] font-normal">(Optional)</span>
            </label>
            <div className="input-wrapper has-leading-icon">
              <span className="input-icon-leading">
                <Paperclip className="w-4 h-4 text-[#718096]" />
              </span>
              <input
                type="text"
                placeholder="https://... or image receipt link"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                className="input-field input-with-icon text-xs"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setSupportModalData(null)}
              className="btn-secondary px-5 py-2.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary px-6 py-2.5 text-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Ticket'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

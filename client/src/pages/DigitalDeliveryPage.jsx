import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import confetti from 'canvas-confetti';
import {
  Key,
  Copy,
  Check,
  Eye,
  EyeOff,
  Download,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function DigitalDeliveryPage() {
  const { currentRoute, navigate, currentUser, requireAuth, showToast, settings } = useStore();
  const orderRef = currentRoute.params?.id || null;

  const [order, setOrder] = useState(null);
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderRef));
  const [revealedPasswords, setRevealedPasswords] = useState({});
  const [copiedKey, setCopiedKey] = useState(null);
  const [acknowledged, setAcknowledged] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      requireAuth({ page: 'delivery', params: currentRoute.params });
      return;
    }

    if (!orderRef) {
      setLoading(false);
      return;
    }

    async function loadDelivery() {
      try {
        setLoading(true);
        const res = await api.getOrderByIdOrNumber(orderRef);
        if (res.success && res.order) {
          setOrder(res.order);
          if (res.order.delivery) {
            setDelivery(res.order.delivery);
          } else {
            const delRes = await api.getOrderDelivery(res.order.id);
            if (delRes.success && delRes.delivery) {
              setDelivery(delRes.delivery);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadDelivery();
  }, [orderRef, currentUser]);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast?.('Copied to clipboard!', 'info');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadTxt = () => {
    if (!delivery?.data) return;
    const data = delivery.data;
    const content = `VALORVAULT DIGITAL DELIVERY CREDENTIALS
========================================
Order ID: ${order?.order_number}
Timestamp: ${new Date().toISOString()}

CREDENTIALS:
${data.username ? `Username: ${data.username}\n` : ''}${data.password ? `Password: ${data.password}\n` : ''}${data.code ? `Code/Voucher: ${data.code}\n` : ''}${data.pin ? `PIN: ${data.pin}\n` : ''}${data.email ? `Linked Email: ${data.email}\n` : ''}

INSTRUCTIONS:
${data.instructions || 'Login to official client and update password and recovery email.'}

========================================
ValorVault 48h Inspection Guarantee Active.
Official Desk: ${settings?.support_email || 'iushyt12@gmail.com'}
`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ValorVault-${order?.order_number || 'delivery'}-credentials.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast?.('Credentials file downloaded securely', 'info');
  };

  const handleConfirmAccess = async () => {
    try {
      if (order?.id) {
        await api.acknowledgeDelivery(order.id);
      }
      setAcknowledged(true);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      showToast?.('Order marked as Completed! Thank you for choosing ValorVault.', 'success');
    } catch {
      showToast?.('Error acknowledging delivery', 'error');
    }
  };

  if (loading) {
    return (
      <div className="bg-[#090A0F] min-h-[70vh] flex items-center justify-center px-4 py-24 text-center">
        <div>
          <div className="w-8 h-8 border-2 border-[#8B5CF6] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[#94A3B8] text-xs font-semibold">Opening Digital Vault...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-[#090A0F] min-h-[70vh] flex items-center justify-center px-4 py-24 text-center">
        <div className="max-w-md w-full bg-[#12151F] border border-[#222738] rounded-2xl p-8 space-y-4 shadow-xl">
          <h2 className="text-2xl font-heading font-extrabold uppercase text-[#F8FAFC]">Digital Vault</h2>
          <p className="text-xs text-[#94A3B8]">
            {orderRef ? 'Unable to find active vault delivery for this order reference.' : 'No order reference provided. Please select an order from your account history.'}
          </p>
          <button
            onClick={() => navigate('account', { tab: 'orders' })}
            className="w-full py-3 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
          >
            View My Orders
          </button>
        </div>
      </div>
    );
  }

  const deliveryData = delivery?.data || {};

  return (
    <div className="bg-[#090A0F] min-h-screen py-8 lg:py-12 text-[#F8FAFC]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Vault Header Banner */}
        <div className="bg-[#12151F] border border-[#222738] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Digital Goods Dispatched</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold uppercase tracking-tight text-[#F8FAFC]">
              Authenticated Digital Vault
            </h1>
            <p className="text-xs text-[#94A3B8]">
              Order <span className="font-bold text-[#F8FAFC]">{order.order_number}</span> • Protected by ValorVault Escrow
            </p>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={handleDownloadTxt}
              className="px-5 py-2.5 bg-[#181C2A] border border-[#2A3146] hover:border-[#8B5CF6] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>

        {/* Credentials Unlocked Card */}
        <div className="bg-[#12151F] border border-[#222738] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-[#222738]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/30 flex items-center justify-center">
                <Key className="w-4.5 h-4.5" />
              </div>
              <div>
                <h2 className="font-heading font-extrabold text-base uppercase text-[#F8FAFC]">
                  Digital Asset Credentials
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Click the copy button or toggle eye icon to reveal passwords
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#A78BFA] bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 px-2.5 py-1 rounded-md">
              Verified
            </span>
          </div>

          {/* Credential Fields */}
          <div className="space-y-3.5">
            {deliveryData.username && (
              <div className="p-4 bg-[#0E1017] border border-[#222738] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                    Account Login / Username
                  </span>
                  <span className="font-bold text-sm text-[#F8FAFC] font-mono select-all">
                    {deliveryData.username}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.username, 'user')}
                  className="px-3 py-1.5 bg-[#181C2A] border border-[#2A3146] hover:border-[#8B5CF6] rounded-lg text-xs font-bold uppercase text-[#CBD5E1] hover:text-white transition flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'user' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#8B5CF6]" />}
                  <span>{copiedKey === 'user' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.password && (
              <div className="p-4 bg-[#0E1017] border border-[#222738] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                    Password / Master Key
                  </span>
                  <span className="font-bold text-sm text-[#F8FAFC] font-mono select-all">
                    {revealedPasswords['pwd'] ? deliveryData.password : '••••••••••••••••'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setRevealedPasswords(prev => ({ ...prev, pwd: !prev.pwd }))}
                    className="p-2 border border-[#222738] rounded-xl text-[#94A3B8] hover:text-white hover:border-[#8B5CF6] cursor-pointer bg-[#181C2A] transition"
                    title="Toggle Visibility"
                  >
                    {revealedPasswords['pwd'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(deliveryData.password, 'pwd')}
                    className="px-3 py-1.5 bg-[#181C2A] border border-[#2A3146] hover:border-[#8B5CF6] rounded-lg text-xs font-bold uppercase text-[#CBD5E1] hover:text-white transition flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'pwd' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#8B5CF6]" />}
                    <span>{copiedKey === 'pwd' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            {deliveryData.code && (
              <div className="p-4 bg-[#0E1017] border border-[#222738] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                    Digital Voucher / Activation Code
                  </span>
                  <span className="font-bold text-base text-[#F8FAFC] font-mono select-all">
                    {deliveryData.code}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.code, 'code')}
                  className="px-3 py-1.5 bg-[#181C2A] border border-[#2A3146] hover:border-[#8B5CF6] rounded-lg text-xs font-bold uppercase text-[#CBD5E1] hover:text-white transition flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#8B5CF6]" />}
                  <span>{copiedKey === 'code' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.email && (
              <div className="p-4 bg-[#0E1017] border border-[#222738] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                    Linked First Email Access
                  </span>
                  <span className="font-bold text-sm text-[#F8FAFC] font-mono select-all">
                    {deliveryData.email}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.email, 'email')}
                  className="px-3 py-1.5 bg-[#181C2A] border border-[#2A3146] hover:border-[#8B5CF6] rounded-lg text-xs font-bold uppercase text-[#CBD5E1] hover:text-white transition flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#8B5CF6]" />}
                  <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.instructions && (
              <div className="p-4 bg-[#181C2A] border border-[#2A3146] rounded-xl text-xs space-y-1">
                <span className="font-bold uppercase tracking-wider block text-[#8B5CF6]">
                  Seller Instructions:
                </span>
                <p className="text-[#94A3B8] font-sans leading-relaxed">
                  {deliveryData.instructions}
                </p>
              </div>
            )}
          </div>

          {/* Acknowledgement / Delivery Confirm Action */}
          <div className="pt-4 border-t border-[#222738]">
            {acknowledged || order.status === 'COMPLETED' ? (
              <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-center space-y-1">
                <p className="font-bold text-xs uppercase text-emerald-400">
                  ✓ Delivery Confirmed & Complete
                </p>
                <p className="text-[11px] text-emerald-300/80">
                  Your 48-hour warranty period is active. Contact support in case of any access discrepancies.
                </p>
              </div>
            ) : (
              <button
                onClick={handleConfirmAccess}
                className="w-full py-4 bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition shadow-lg cursor-pointer"
              >
                I Confirm I Have Tested & Secured My Account
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

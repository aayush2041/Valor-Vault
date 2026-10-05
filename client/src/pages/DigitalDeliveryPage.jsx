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
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-8 h-8 border-2 border-[#7C4DFF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-[#71717A] text-xs font-semibold">Opening Digital Vault...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-2xl font-heading font-extrabold uppercase text-[#09090B]">Digital Vault</h2>
        <p className="text-xs text-[#52525B]">
          {orderRef ? 'Unable to find active vault delivery for this order reference.' : 'No order reference provided. Please select an order from your account history.'}
        </p>
        <button
          onClick={() => navigate('account', { tab: 'orders' })}
          className="btn-primary text-xs font-bold uppercase tracking-wider px-6 py-3 cursor-pointer"
        >
          View My Orders
        </button>
      </div>
    );
  }

  const deliveryData = delivery?.data || {};

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-8 lg:py-12 text-[#09090B]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Vault Header Banner */}
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Digital Goods Dispatched</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold uppercase tracking-tight text-[#09090B]">
              Authenticated Digital Vault
            </h1>
            <p className="text-xs text-[#71717A]">
              Order <span className="font-bold text-[#09090B]">{order.order_number}</span> • Protected by ValorVault Escrow
            </p>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={handleDownloadTxt}
              className="btn-secondary text-xs font-bold uppercase tracking-wider px-5 py-2.5"
            >
              <Download className="w-4 h-4" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>

        {/* Credentials Unlocked Card */}
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[#F4F4F5]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F1ECFF] text-[#7C4DFF] flex items-center justify-center">
                <Key className="w-4.5 h-4.5" />
              </div>
              <div>
                <h2 className="font-heading font-extrabold text-base uppercase text-[#09090B]">
                  Digital Asset Credentials
                </h2>
                <p className="text-xs text-[#71717A]">
                  Click the copy button or toggle eye icon to reveal passwords
                </p>
              </div>
            </div>
            <span className="badge-verified">
              Verified
            </span>
          </div>

          {/* Credential Fields */}
          <div className="space-y-3.5">
            {deliveryData.username && (
              <div className="p-4 bg-[#FAFAFA] border border-[#E4E4E7] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider block">
                    Account Login / Username
                  </span>
                  <span className="font-bold text-sm text-[#09090B] font-mono select-all">
                    {deliveryData.username}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.username, 'user')}
                  className="btn-secondary px-3 py-1.5 text-xs font-bold uppercase"
                >
                  {copiedKey === 'user' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'user' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.password && (
              <div className="p-4 bg-[#FAFAFA] border border-[#E4E4E7] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider block">
                    Password / Master Key
                  </span>
                  <span className="font-bold text-sm text-[#09090B] font-mono select-all">
                    {revealedPasswords['pwd'] ? deliveryData.password : '••••••••••••••••'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setRevealedPasswords(prev => ({ ...prev, pwd: !prev.pwd }))}
                    className="p-2 border border-[#E4E4E7] rounded-xl text-[#71717A] hover:text-[#09090B] hover:border-[#09090B] cursor-pointer bg-white transition"
                    title="Toggle Visibility"
                  >
                    {revealedPasswords['pwd'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(deliveryData.password, 'pwd')}
                    className="btn-secondary px-3 py-1.5 text-xs font-bold uppercase"
                  >
                    {copiedKey === 'pwd' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'pwd' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            {deliveryData.code && (
              <div className="p-4 bg-[#FAFAFA] border border-[#E4E4E7] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider block">
                    Digital Voucher / Activation Code
                  </span>
                  <span className="font-bold text-base text-[#09090B] font-mono select-all">
                    {deliveryData.code}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.code, 'code')}
                  className="btn-secondary px-3 py-1.5 text-xs font-bold uppercase"
                >
                  {copiedKey === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'code' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.email && (
              <div className="p-4 bg-[#FAFAFA] border border-[#E4E4E7] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider block">
                    Linked First Email Access
                  </span>
                  <span className="font-bold text-sm text-[#09090B] font-mono select-all">
                    {deliveryData.email}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.email, 'email')}
                  className="btn-secondary px-3 py-1.5 text-xs font-bold uppercase"
                >
                  {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.instructions && (
              <div className="p-4 bg-[#F1ECFF]/50 border border-[#7C4DFF]/20 rounded-xl text-xs space-y-1">
                <span className="font-bold uppercase tracking-wider block text-[#7C4DFF]">
                  Seller Instructions:
                </span>
                <p className="text-[#52525B] font-sans leading-relaxed">
                  {deliveryData.instructions}
                </p>
              </div>
            )}
          </div>

          {/* Acknowledgement / Delivery Confirm Action */}
          <div className="pt-4 border-t border-[#F4F4F5]">
            {acknowledged || order.status === 'COMPLETED' ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-1">
                <p className="font-bold text-xs uppercase text-emerald-900">
                  ✓ Delivery Confirmed & Complete
                </p>
                <p className="text-[11px] text-emerald-700">
                  Your 48-hour warranty period is active. Contact support in case of any access discrepancies.
                </p>
              </div>
            ) : (
              <button
                onClick={handleConfirmAccess}
                className="btn-primary w-full py-4 text-xs font-bold uppercase tracking-widest"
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

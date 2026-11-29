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
  AlertTriangle,
  ArrowRight,
  Lock,
  Mail,
  Smartphone,
  ExternalLink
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
    const content = `VALORVAULT ENCRYPTED DIGITAL CREDENTIALS
========================================
Order Reference : ${order?.order_number}
Dispatched At   : ${new Date().toISOString()}
Customer Email  : ${currentUser?.email}

CREDENTIAL DETAILS:
${data.username ? `Username/Login : ${data.username}\n` : ''}${data.password ? `Password/Key   : ${data.password}\n` : ''}${data.code ? `Code/Voucher   : ${data.code}\n` : ''}${data.pin ? `PIN/Passcode   : ${data.pin}\n` : ''}${data.email ? `Linked Email   : ${data.email}\n` : ''}
BUYER INSTRUCTIONS:
${data.instructions || 'Login to official client, change the password, and bind your recovery phone and 2FA.'}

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
    showToast?.('Credentials backup downloaded securely', 'info');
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
      <div className="bg-[#10141D] min-h-[70vh] flex items-center justify-center px-4 py-24 text-center">
        <div className="space-y-3">
          <div className="w-10 h-10 border-2 border-[#FFB800] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#718096] text-xs font-bold uppercase tracking-wider">Unsealing Encrypted Vault...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-[#10141D] min-h-[70vh] flex items-center justify-center px-4 py-24 text-center">
        <div className="max-w-md w-full bg-[#171D2A] border border-[#263143] rounded-2xl p-8 space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-[#1F2737] text-[#94A3B8] border border-[#263143] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#FFB800]" />
          </div>
          <h2 className="text-2xl font-heading font-extrabold uppercase text-[#F7FAFC]">Digital Vault</h2>
          <p className="text-xs text-[#718096]">
            {orderRef ? 'Unable to find active vault delivery for this order reference.' : 'No order reference provided. Please select an order from your account history.'}
          </p>
          <button
            onClick={() => navigate('account', { tab: 'orders' })}
            className="btn-primary w-full py-3 text-xs"
          >
            View My Orders
          </button>
        </div>
      </div>
    );
  }

  const deliveryData = delivery?.data || {};

  return (
    <div className="bg-[#10141D] min-h-screen py-8 lg:py-12 text-[#F7FAFC]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Vault Header Banner */}
        <div className="bg-[#171D2A] border border-[#263143] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[#FFB800] text-xs font-bold uppercase tracking-wider mb-1">
              <CheckCircle2 className="w-4 h-4 text-[#FFB800]" />
              <span>Digital Vault Unlocked & Dispatched</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold uppercase tracking-tight text-[#F7FAFC]">
              Authenticated Credentials Vault
            </h1>
            <p className="text-xs text-[#718096]">
              Order <span className="font-bold font-mono text-[#F7FAFC]">{order.order_number}</span> • Protected by ValorVault 48h Inspection Guarantee
            </p>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={handleDownloadTxt}
              className="btn-secondary px-5 py-2.5 text-xs"
            >
              <Download className="w-4 h-4 text-[#FFB800]" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>

        {/* Credentials Unlocked Card */}
        <div className="bg-[#171D2A] border border-[#263143] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-[#263143]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFB800]/15 text-[#FFB800] border border-[#FFB800]/30 flex items-center justify-center">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading font-extrabold text-base uppercase text-[#F7FAFC]">
                  Digital Asset Credentials
                </h2>
                <p className="text-xs text-[#718096]">
                  Copy individual credentials or reveal password strings below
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
              <div className="p-4 bg-[#171D2A] border border-[#263143] rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#718096] uppercase tracking-wider block mb-0.5">
                    Account Login / Username
                  </span>
                  <span className="font-bold text-sm text-[#F7FAFC] font-mono select-all truncate block">
                    {deliveryData.username}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.username, 'user')}
                  className="px-3.5 py-1.5 bg-[#1F2737] border border-[#263143] hover:border-[#38465E] rounded-lg text-xs font-bold uppercase text-[#94A3B8] hover:text-[#F7FAFC] transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedKey === 'user' ? <Check className="w-3.5 h-3.5 text-[#FFB800]" /> : <Copy className="w-3.5 h-3.5 text-[#FFB800]" />}
                  <span>{copiedKey === 'user' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.password && (
              <div className="p-4 bg-[#171D2A] border border-[#263143] rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#718096] uppercase tracking-wider block mb-0.5">
                    Password / Master Key
                  </span>
                  <span className="font-bold text-sm text-[#F7FAFC] font-mono select-all truncate block">
                    {revealedPasswords['pwd'] ? deliveryData.password : '••••••••••••••••'}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setRevealedPasswords(prev => ({ ...prev, pwd: !prev.pwd }))}
                    className="p-2 border border-[#263143] rounded-xl text-[#718096] hover:text-[#F7FAFC] hover:border-[#38465E] cursor-pointer bg-[#1F2737] transition-colors"
                    title={revealedPasswords['pwd'] ? 'Hide Password' : 'Show Password'}
                    aria-label={revealedPasswords['pwd'] ? 'Hide Password' : 'Show Password'}
                  >
                    {revealedPasswords['pwd'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(deliveryData.password, 'pwd')}
                    className="px-3.5 py-1.5 bg-[#1F2737] border border-[#263143] hover:border-[#38465E] rounded-lg text-xs font-bold uppercase text-[#94A3B8] hover:text-[#F7FAFC] transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === 'pwd' ? <Check className="w-3.5 h-3.5 text-[#FFB800]" /> : <Copy className="w-3.5 h-3.5 text-[#FFB800]" />}
                    <span>{copiedKey === 'pwd' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            {deliveryData.code && (
              <div className="p-4 bg-[#171D2A] border border-[#263143] rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#718096] uppercase tracking-wider block mb-0.5">
                    Digital Voucher / Activation Key
                  </span>
                  <span className="font-bold text-base text-[#F7FAFC] font-mono select-all truncate block text-[#FFB800]">
                    {deliveryData.code}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.code, 'code')}
                  className="px-3.5 py-1.5 bg-[#1F2737] border border-[#263143] hover:border-[#38465E] rounded-lg text-xs font-bold uppercase text-[#94A3B8] hover:text-[#F7FAFC] transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedKey === 'code' ? <Check className="w-3.5 h-3.5 text-[#FFB800]" /> : <Copy className="w-3.5 h-3.5 text-[#FFB800]" />}
                  <span>{copiedKey === 'code' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.email && (
              <div className="p-4 bg-[#171D2A] border border-[#263143] rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#718096] uppercase tracking-wider block mb-0.5">
                    Linked First Email Access
                  </span>
                  <span className="font-bold text-sm text-[#F7FAFC] font-mono select-all truncate block">
                    {deliveryData.email}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.email, 'email')}
                  className="px-3.5 py-1.5 bg-[#1F2737] border border-[#263143] hover:border-[#38465E] rounded-lg text-xs font-bold uppercase text-[#94A3B8] hover:text-[#F7FAFC] transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-[#FFB800]" /> : <Copy className="w-3.5 h-3.5 text-[#FFB800]" />}
                  <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.instructions && (
              <div className="p-4 bg-[#1F2737] border border-[#263143] rounded-xl text-xs space-y-1">
                <span className="font-bold uppercase tracking-wider block text-[#FFB800]">
                  Seller & Vault Instructions:
                </span>
                <p className="text-[#94A3B8] font-sans leading-relaxed">
                  {deliveryData.instructions}
                </p>
              </div>
            )}
          </div>

          {/* Account Security Next Steps Checklist */}
          <div className="p-4.5 bg-[#171D2A] border border-[#263143] rounded-xl space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase text-[#F7FAFC] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#FFB800]" />
              Recommended Security Steps:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] text-[#718096]">
              <div className="flex items-start gap-2 bg-[#171D2A] p-2.5 rounded-lg border border-[#263143]">
                <span className="font-bold text-[#FFB800]">1.</span>
                <span>Log in to official launcher & inspect inventory</span>
              </div>
              <div className="flex items-start gap-2 bg-[#171D2A] p-2.5 rounded-lg border border-[#263143]">
                <span className="font-bold text-[#FFB800]">2.</span>
                <span>Change password to a fresh secret phrase</span>
              </div>
              <div className="flex items-start gap-2 bg-[#171D2A] p-2.5 rounded-lg border border-[#263143]">
                <span className="font-bold text-[#FFB800]">3.</span>
                <span>Bind your personal email & 2FA authenticator</span>
              </div>
            </div>
          </div>

          {/* Acknowledgement / Delivery Confirm Action */}
          <div className="pt-4 border-t border-[#263143]">
            {acknowledged || order.status === 'COMPLETED' ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-1">
                <p className="font-bold text-xs uppercase text-[#FFB800] flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Delivery Confirmed & Verified
                </p>
                <p className="text-[11px] text-[#718096]">
                  Your 48-hour warranty period is active. Contact support in case of any access discrepancies.
                </p>
              </div>
            ) : (
              <button
                onClick={handleConfirmAccess}
                className="btn-primary w-full py-3.5 text-xs uppercase tracking-wider"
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

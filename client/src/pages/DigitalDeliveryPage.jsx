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
      <div className="bg-[#0B0F14] min-h-[70vh] flex items-center justify-center px-4 py-24 text-center">
        <div className="space-y-3">
          <div className="w-10 h-10 border-2 border-[#2DD4BF] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#8996A7] text-xs font-bold uppercase tracking-wider">Unsealing Encrypted Vault...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-[#0B0F14] min-h-[70vh] flex items-center justify-center px-4 py-24 text-center">
        <div className="max-w-md w-full bg-[#151C25] border border-[#2B3745] rounded-2xl p-8 space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-[#1C2632] text-[#B7C2D0] border border-[#2B3745] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#2DD4BF]" />
          </div>
          <h2 className="text-2xl font-heading font-extrabold uppercase text-[#F3F6FA]">Digital Vault</h2>
          <p className="text-xs text-[#8996A7]">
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
    <div className="bg-[#0B0F14] min-h-screen py-8 lg:py-12 text-[#F3F6FA]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Vault Header Banner */}
        <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[#34D399] text-xs font-bold uppercase tracking-wider mb-1">
              <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
              <span>Digital Vault Unlocked & Dispatched</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold uppercase tracking-tight text-[#F3F6FA]">
              Authenticated Credentials Vault
            </h1>
            <p className="text-xs text-[#8996A7]">
              Order <span className="font-bold font-mono text-[#F3F6FA]">{order.order_number}</span> • Protected by ValorVault 48h Inspection Guarantee
            </p>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={handleDownloadTxt}
              className="btn-secondary px-5 py-2.5 text-xs"
            >
              <Download className="w-4 h-4 text-[#2DD4BF]" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>

        {/* Credentials Unlocked Card */}
        <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-[#2B3745]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2DD4BF]/15 text-[#2DD4BF] border border-[#2DD4BF]/30 flex items-center justify-center">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading font-extrabold text-base uppercase text-[#F3F6FA]">
                  Digital Asset Credentials
                </h2>
                <p className="text-xs text-[#8996A7]">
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
              <div className="p-4 bg-[#11151C] border border-[#2B3745] rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#8996A7] uppercase tracking-wider block mb-0.5">
                    Account Login / Username
                  </span>
                  <span className="font-bold text-sm text-[#F3F6FA] font-mono select-all truncate block">
                    {deliveryData.username}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.username, 'user')}
                  className="px-3.5 py-1.5 bg-[#1C2632] border border-[#2B3745] hover:border-[#3D4D61] rounded-lg text-xs font-bold uppercase text-[#B7C2D0] hover:text-[#F3F6FA] transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedKey === 'user' ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                  <span>{copiedKey === 'user' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.password && (
              <div className="p-4 bg-[#11151C] border border-[#2B3745] rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#8996A7] uppercase tracking-wider block mb-0.5">
                    Password / Master Key
                  </span>
                  <span className="font-bold text-sm text-[#F3F6FA] font-mono select-all truncate block">
                    {revealedPasswords['pwd'] ? deliveryData.password : '••••••••••••••••'}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setRevealedPasswords(prev => ({ ...prev, pwd: !prev.pwd }))}
                    className="p-2 border border-[#2B3745] rounded-xl text-[#8996A7] hover:text-[#F3F6FA] hover:border-[#3D4D61] cursor-pointer bg-[#1C2632] transition-colors"
                    title={revealedPasswords['pwd'] ? 'Hide Password' : 'Show Password'}
                    aria-label={revealedPasswords['pwd'] ? 'Hide Password' : 'Show Password'}
                  >
                    {revealedPasswords['pwd'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(deliveryData.password, 'pwd')}
                    className="px-3.5 py-1.5 bg-[#1C2632] border border-[#2B3745] hover:border-[#3D4D61] rounded-lg text-xs font-bold uppercase text-[#B7C2D0] hover:text-[#F3F6FA] transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === 'pwd' ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                    <span>{copiedKey === 'pwd' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            {deliveryData.code && (
              <div className="p-4 bg-[#11151C] border border-[#2B3745] rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#8996A7] uppercase tracking-wider block mb-0.5">
                    Digital Voucher / Activation Key
                  </span>
                  <span className="font-bold text-base text-[#F3F6FA] font-mono select-all truncate block text-[#2DD4BF]">
                    {deliveryData.code}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.code, 'code')}
                  className="px-3.5 py-1.5 bg-[#1C2632] border border-[#2B3745] hover:border-[#3D4D61] rounded-lg text-xs font-bold uppercase text-[#B7C2D0] hover:text-[#F3F6FA] transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedKey === 'code' ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                  <span>{copiedKey === 'code' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.email && (
              <div className="p-4 bg-[#11151C] border border-[#2B3745] rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#8996A7] uppercase tracking-wider block mb-0.5">
                    Linked First Email Access
                  </span>
                  <span className="font-bold text-sm text-[#F3F6FA] font-mono select-all truncate block">
                    {deliveryData.email}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(deliveryData.email, 'email')}
                  className="px-3.5 py-1.5 bg-[#1C2632] border border-[#2B3745] hover:border-[#3D4D61] rounded-lg text-xs font-bold uppercase text-[#B7C2D0] hover:text-[#F3F6FA] transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                  <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            {deliveryData.instructions && (
              <div className="p-4 bg-[#1C2632] border border-[#2B3745] rounded-xl text-xs space-y-1">
                <span className="font-bold uppercase tracking-wider block text-[#2DD4BF]">
                  Seller & Vault Instructions:
                </span>
                <p className="text-[#B7C2D0] font-sans leading-relaxed">
                  {deliveryData.instructions}
                </p>
              </div>
            )}
          </div>

          {/* Account Security Next Steps Checklist */}
          <div className="p-4.5 bg-[#11151C] border border-[#2B3745] rounded-xl space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase text-[#F3F6FA] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#34D399]" />
              Recommended Security Steps:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] text-[#8996A7]">
              <div className="flex items-start gap-2 bg-[#151C25] p-2.5 rounded-lg border border-[#2B3745]">
                <span className="font-bold text-[#2DD4BF]">1.</span>
                <span>Log in to official launcher & inspect inventory</span>
              </div>
              <div className="flex items-start gap-2 bg-[#151C25] p-2.5 rounded-lg border border-[#2B3745]">
                <span className="font-bold text-[#2DD4BF]">2.</span>
                <span>Change password to a fresh secret phrase</span>
              </div>
              <div className="flex items-start gap-2 bg-[#151C25] p-2.5 rounded-lg border border-[#2B3745]">
                <span className="font-bold text-[#2DD4BF]">3.</span>
                <span>Bind your personal email & 2FA authenticator</span>
              </div>
            </div>
          </div>

          {/* Acknowledgement / Delivery Confirm Action */}
          <div className="pt-4 border-t border-[#2B3745]">
            {acknowledged || order.status === 'COMPLETED' ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-1">
                <p className="font-bold text-xs uppercase text-[#34D399] flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Delivery Confirmed & Verified
                </p>
                <p className="text-[11px] text-[#8996A7]">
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

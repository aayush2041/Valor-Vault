import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { QRCodeSVG } from 'qrcode.react';
import {
  Copy,
  Check,
  Upload,
  Building,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Download
} from 'lucide-react';

export default function PaymentPage() {
  const { currentRoute, navigate, settings, showToast } = useStore();
  const orderId = currentRoute.params?.orderId;
  const orderNumber = currentRoute.params?.orderNumber;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Tabs: 'UPI' or 'BANK_TRANSFER'
  const [selectedMethod, setSelectedMethod] = useState('UPI');

  // Submit payment form state
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    async function loadOrder() {
      const ref = orderId || orderNumber;
      if (!ref) {
        setLoading(false);
        setOrder(null);
        return;
      }
      try {
        setLoading(true);
        const res = await api.getOrderByIdOrNumber(ref);
        if (res.success && res.order) {
          setOrder(res.order);
        } else {
          setOrder(null);
        }
      } catch (err) {
        console.error(err);
        setOrder(null);
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [orderId, orderNumber]);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
    showToast?.('Copied to clipboard!', 'info');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setScreenshotFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadQr = () => {
    const svg = document.getElementById('payment-qr-svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `ValorVault-QR-${order?.order_number || 'Payment'}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();

    if (!order) return;
    if (isSubmitting) return;

    if (!utrNumber || utrNumber.trim().length < 8) {
      showToast?.('Please enter a valid 12-digit UTR or Reference Number', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append('method', selectedMethod);
      formData.append('utr', utrNumber.trim());
      formData.append('amount', order.total_amount);
      if (screenshotFile) {
        formData.append('screenshot', screenshotFile);
      }

      const res = await api.submitPayment(order.id, formData);
      if (res.success) {
        showToast?.('Payment proof submitted successfully!', 'success');
        navigate('orders', { id: order.order_number });
      } else {
        showToast?.(res.error || 'Failed to submit payment proof', 'error');
      }
    } catch {
      showToast?.('Network error submitting payment proof', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#0B0F14] min-h-[70vh] flex items-center justify-center px-6 py-24 text-center">
        <div>
          <div className="w-8 h-8 border-2 border-[#F4F7FA] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-[#718096]">Loading payment gateway...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-[#0B0F14] min-h-[70vh] flex items-center justify-center px-6 py-24 text-center">
        <div className="max-w-md w-full bg-[#141A22] border border-[#27313D] rounded-2xl p-8 space-y-4 shadow-xl">
          <h2 className="text-2xl font-heading font-extrabold uppercase text-[#F4F7FA]">Order Not Found</h2>
          <p className="text-xs text-[#718096]">Unable to find active order details for this session.</p>
          <button
            onClick={() => navigate('home')}
            className="px-6 py-3 bg-[#25D3C0] hover:bg-[#32E2CE] text-[#0B0F14] font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer border border-[#25D3C0]/30"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  if (order.payment_status === 'CONFIRMED' || order.status === 'DELIVERED' || order.status === 'COMPLETED') {
    return (
      <div className="bg-[#0B0F14] min-h-[70vh] flex items-center justify-center px-6 py-24 text-center">
        <div className="max-w-md w-full bg-[#141A22] p-8 border border-[#27313D] rounded-2xl shadow-xl space-y-4">
          <div className="w-12 h-12 bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-heading font-extrabold uppercase text-[#F4F7FA]">Payment Already Confirmed</h2>
          <p className="text-xs text-[#718096]">
            Order <span className="font-mono font-bold text-[#F4F7FA]">{order.order_number}</span> has already been verified and delivered to your vault.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('orders', { id: order.order_number })}
              className="px-5 py-2.5 bg-[#25D3C0] hover:bg-[#32E2CE] text-[#0B0F14] font-bold text-xs uppercase tracking-wider rounded-xl transition border border-[#25D3C0]/30"
            >
              View Order & Credentials
            </button>
          </div>
        </div>
      </div>
    );
  }

  const upiId = settings.upi_id || 'valorvault@upi';
  const merchantName = settings.upi_merchant_name || 'VALORVAULT DIGITAL ENTERPRISES';
  const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${order.total_amount}&cu=INR&tn=Order%20${order.order_number}`;

  return (
    <div className="bg-[#0B0F14] min-h-screen py-10 lg:py-16 text-[#F4F7FA]">
      {/* Global container max-w-[1240px] px-6 */}
      <div className="max-w-[1240px] mx-auto px-6 space-y-8">
        
        {/* Step Indicator */}
        <div className="border-b border-[#27313D] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#718096] font-bold">
              Step 3 of 3 • Escrow Settlement
            </span>
            <h1 className="font-heading font-extrabold text-3xl uppercase tracking-tight text-[#F4F7FA] mt-1">
              Payment Verification
            </h1>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs uppercase font-bold tracking-wider text-[#718096] block">
              Order {order.order_number} Total
            </span>
            <span className="font-heading font-extrabold text-3xl text-[#F4F7FA]">
              ₹{Number(order.total_amount).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Payment Methods and Instructions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Dynamic UPI QR & Bank Settlement (6 cols) */}
          <div className="lg:col-span-6 bg-[#141A22] border border-[#27313D] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
            
            {/* Method Tabs */}
            <div className="flex p-1 bg-[#141A22] border border-[#27313D] rounded-xl gap-1">
              <button
                onClick={() => setSelectedMethod('UPI')}
                className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  selectedMethod === 'UPI'
                    ? 'bg-[#F4F7FA] text-[#0B0F14] font-bold shadow-xs'
                    : 'text-[#718096] hover:text-[#F4F7FA]'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>UPI / QR Code</span>
              </button>
              <button
                onClick={() => setSelectedMethod('BANK_TRANSFER')}
                className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  selectedMethod === 'BANK_TRANSFER'
                    ? 'bg-[#F4F7FA] text-[#0B0F14] font-bold shadow-xs'
                    : 'text-[#718096] hover:text-[#F4F7FA]'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>Bank Transfer</span>
              </button>
            </div>

            {selectedMethod === 'UPI' ? (
              <div className="space-y-5 text-center">
                {/* QR Code Container - Keeps white inner well for camera scanning */}
                <div className="inline-block p-4 bg-white border-4 border-slate-200 rounded-2xl shadow-xl">
                  <QRCodeSVG
                    id="payment-qr-svg"
                    value={upiString}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                  <p className="text-[11px] font-bold text-neutral-800 mt-2 uppercase tracking-wide">
                    Scan with GPay, PhonePe, Paytm, or BHIM
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-2.5">
                  <a
                    href={upiString}
                    className="sm:hidden w-full py-2.5 px-4 bg-[#F4F7FA] hover:bg-white text-[#0B0F14] border border-white/20 text-xs font-bold uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-lg"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Pay via UPI App (GPay / PhonePe)</span>
                  </a>
                  <button
                    onClick={handleDownloadQr}
                    className="w-full sm:w-auto px-4 py-2 border border-[#27313D] hover:border-[#354252] rounded-xl text-xs font-bold uppercase tracking-wider text-[#98A4B5] hover:text-white bg-[#141A22] hover:bg-[#202936] flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#98A4B5]" />
                    <span>Download QR</span>
                  </button>
                </div>

                {/* UPI ID Copy Field */}
                <div className="p-3.5 bg-[#141A22] border border-[#27313D] rounded-xl text-left space-y-1 shadow-md">
                  <span className="text-[10px] font-bold text-[#718096] uppercase tracking-wider">
                    Official Merchant UPI ID
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#F4F7FA] font-mono select-all">
                      {upiId}
                    </span>
                    <button
                      onClick={() => copyToClipboard(upiId, 'upi')}
                      className="px-3 py-1 bg-[#202936] border border-[#27313D] hover:border-[#354252] rounded-lg text-xs font-bold uppercase transition flex items-center gap-1 cursor-pointer text-[#98A4B5] hover:text-white"
                    >
                      {copiedKey === 'upi' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#98A4B5]" />}
                      <span>{copiedKey === 'upi' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <span className="text-[10px] text-[#718096] block">
                    Payee: {merchantName}
                  </span>
                </div>
              </div>
            ) : (
              /* Bank Transfer Details */
              <div className="space-y-4 text-xs font-sans">
                <div className="p-4 bg-[#141A22] border border-[#27313D] rounded-xl space-y-3 shadow-md">
                  <div className="flex justify-between items-center">
                    <span className="text-[#718096] font-semibold">Bank Name:</span>
                    <span className="font-bold text-[#F4F7FA]">{settings.bank_name || 'State Bank of India'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#718096] font-semibold">Account Holder:</span>
                    <span className="font-bold text-[#F4F7FA]">{settings.bank_account_holder || 'ValorVault Digital'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#718096] font-semibold">Account Number:</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-[#F4F7FA] font-mono">{settings.bank_account_number || '3982019482910'}</span>
                      <button
                        onClick={() => copyToClipboard(settings.bank_account_number || '3982019482910', 'acc')}
                        className="text-[#98A4B5] hover:text-[#F4F7FA] font-bold"
                      >
                        {copiedKey === 'acc' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#718096] font-semibold">IFSC Code:</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-[#F4F7FA] font-mono">{settings.bank_ifsc || 'SBIN0004821'}</span>
                      <button
                        onClick={() => copyToClipboard(settings.bank_ifsc || 'SBIN0004821', 'ifsc')}
                        className="text-[#98A4B5] hover:text-[#F4F7FA] font-bold"
                      >
                        {copiedKey === 'ifsc' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="p-4 bg-[#202936] border border-[#27313D] rounded-xl text-[11px] text-[#98A4B5] space-y-1">
              <p className="font-bold uppercase tracking-wider flex items-center gap-1.5 text-[#25D3C0]">
                <Clock className="w-3.5 h-3.5" />
                <span>Verification SLA</span>
              </p>
              <p className="text-[#718096] leading-relaxed font-sans">
                Payments are verified within 5-15 mins during 09:00 AM - 11:30 PM IST. Credentials unlock immediately upon confirmation.
              </p>
            </div>
          </div>

          {/* RIGHT: Proof Submission Form (6 cols) */}
          <div className="lg:col-span-6 bg-[#141A22] border border-[#27313D] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div>
              <h2 className="font-heading font-extrabold text-xl uppercase tracking-tight text-[#F4F7FA]">
                Submit Payment Confirmation
              </h2>
              <p className="text-xs text-[#718096] mt-1">
                Enter your transaction reference (UTR) from your banking app
              </p>
            </div>

            <form onSubmit={handleSubmitProof} className="space-y-4">
              {/* UTR Input */}
              <div>
                <label className="text-xs uppercase font-bold tracking-wider text-[#98A4B5] mb-1.5 block">
                  12-Digit UTR / Transaction Reference ID <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value.replace(/\s+/g, ''))}
                  placeholder="e.g. 429182390192"
                  className="w-full bg-[#141A22] border border-[#27313D] focus:border-[#354252] rounded-xl text-sm font-bold text-[#F4F7FA] px-4 py-3 outline-none font-mono placeholder-[#718096]"
                />
                <p className="text-[11px] text-[#718096] mt-1">
                  Found on the confirmation screen of your GPay, PhonePe, Paytm, or Net Banking receipt.
                </p>
              </div>

              {/* Screenshot Upload Dropzone */}
              <div>
                <label className="text-xs uppercase font-bold tracking-wider text-[#98A4B5] mb-1.5 block">
                  Upload Payment Screenshot <span className="text-[#718096] font-normal">(Recommended)</span>
                </label>
                <div className="border border-dashed border-[#27313D] hover:border-[#354252] rounded-xl p-4 text-center cursor-pointer transition relative bg-[#141A22] hover:bg-[#202936]">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {screenshotPreview ? (
                    <div className="space-y-2">
                      <img
                        src={screenshotPreview}
                        alt="Screenshot Preview"
                        className="max-h-40 mx-auto object-contain rounded-lg border border-[#27313D]"
                      />
                      <p className="text-[11px] font-bold text-emerald-400">
                        Screenshot attached! Click or drag to replace
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 py-3">
                      <Upload className="w-5 h-5 mx-auto text-[#718096]" />
                      <p className="text-xs font-bold text-[#F4F7FA] uppercase">
                        Click to upload or drag receipt here
                      </p>
                      <p className="text-[11px] text-[#718096]">
                        Supports PNG, JPG, or WebP up to 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit CTA Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#25D3C0] hover:bg-[#32E2CE] text-[#0B0F14] border border-[#25D3C0]/30 font-extrabold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm hover:-translate-y-[1px]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting Proof...' : 'Submit Payment Proof'}</span>
                </button>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => navigate('orders', { id: order.order_number })}
                  className="text-xs font-bold uppercase tracking-wider text-[#718096] hover:text-rose-400 transition cursor-pointer"
                >
                  View Order Tracking Status →
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

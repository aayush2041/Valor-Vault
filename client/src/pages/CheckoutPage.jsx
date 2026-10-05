import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import {
  User,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText
} from 'lucide-react';
import ProductImage from '../components/ProductImage';

export default function CheckoutPage() {
  const {
    cart,
    cartTotal,
    clearCart,
    currentUser,
    loginUser,
    requireAuth,
    navigate,
    showToast
  } = useStore();

  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Authenticated email is locked & auto-filled from current user account
  const customerEmail = currentUser?.email || '';

  useEffect(() => {
    if (!currentUser) {
      requireAuth({ page: 'checkout' });
    } else {
      if (!customerName) setCustomerName(currentUser.name || '');
      if (!customerPhone) setCustomerPhone(currentUser.phone || '');
    }
  }, [currentUser]);

  if (cart.length === 0) {
    return (
      <div className="bg-[#0B0E14] min-h-[70vh] flex items-center justify-center py-16 px-4 font-sans">
        <div className="max-w-md w-full text-center bg-[#121620] p-8 border border-[#1E2536] rounded-3xl shadow-2xl space-y-4">
          <h2 className="text-2xl font-heading font-black uppercase text-white tracking-tight">Your Cart is Empty</h2>
          <p className="text-xs text-slate-400">
            Select verified items from our marketplace collection before proceeding to checkout.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('catalog')}
              className="px-6 py-2.5 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              Explore Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!customerEmail) {
      showToast?.('Please sign in to proceed with checkout', 'error');
      requireAuth({ page: 'checkout' });
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        notes: deliveryNotes,
        total_amount: cartTotal,
        payment_method: 'UPI',
        items: cart.map(({ product, quantity }) => ({
          product_id: product.id,
          product_name: product.title || product.name,
          price: product.price,
          quantity: quantity
        }))
      };

      const res = await api.createOrder(orderPayload);
      if (res && (res.success || res.order_number || res.id)) {
        const orderNum = res.order_number || res.id;
        clearCart();
        showToast?.('Order initiated successfully! Redirecting to escrow payment...', 'success');
        navigate('payment', { orderId: orderNum, orderNumber: orderNum });
      } else {
        showToast?.(res?.error || 'We could not create your order right now. Please refresh and try again.', 'error');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      showToast?.('We could not create your order right now. Please refresh your cart and try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0B0E14] min-h-screen py-8 lg:py-14 text-slate-300 font-sans">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Title Bar */}
        <div className="pb-6 border-b border-[#1A2232]">
          <h1 className="text-3xl sm:text-4xl font-heading font-black uppercase tracking-tight text-white">
            ESCROW CHECKOUT
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-sans mt-1">
            Complete your order with guaranteed escrow hold until verified delivery
          </p>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Customer Details Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#121620] border border-[#1E2536] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div>
              <h2 className="font-heading font-black text-lg uppercase text-white tracking-tight">
                Delivery & Contact Information
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Your credentials and digital codes will be securely unlocked inside your private vault.
              </p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="text-xs uppercase font-bold tracking-wider text-slate-300 mb-1.5 block">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-[#0D1119] border border-[#1E2536] focus:border-[#7C4DFF] rounded-xl text-xs font-semibold text-white pl-10 pr-4 py-3 outline-none"
                  />
                </div>
              </div>

              {/* Email (Locked to current user) */}
              <div>
                <label className="text-xs uppercase font-bold tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Vault Account Email</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#A78BFA] bg-[#7C4DFF]/15 px-2 py-0.5 rounded-md border border-[#7C4DFF]/30">
                    Verified
                  </span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    disabled
                    value={customerEmail}
                    className="w-full bg-[#161B26] border border-[#1E2536] rounded-xl text-xs font-bold text-slate-400 pl-10 pr-4 py-3 cursor-not-allowed opacity-80"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Digital vault items will be permanently linked to this verified account.
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="text-xs uppercase font-bold tracking-wider text-slate-300 mb-1.5 block">
                  Mobile Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full bg-[#0D1119] border border-[#1E2536] focus:border-[#7C4DFF] rounded-xl text-xs font-semibold text-white pl-10 pr-4 py-3 outline-none"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Used for SMS dispatch alerts and manual UTR reconciliation inquiries.
                </p>
              </div>

              {/* Delivery Notes / Discord ID */}
              <div>
                <label className="text-xs uppercase font-bold tracking-wider text-slate-300 mb-1.5 block">
                  Delivery Notes / Discord ID <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-500 absolute left-3.5 top-3 pointer-events-none" />
                  <textarea
                    rows={2}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="e.g. Character UID or Discord handle"
                    className="w-full bg-[#0D1119] border border-[#1E2536] focus:border-[#7C4DFF] rounded-xl text-xs font-semibold text-white pl-10 pr-4 py-2.5 outline-none resize-none"
                  />
                </div>
              </div>

              {/* Escrow Protocol Notice */}
              <div className="p-4 bg-[#161B26] border border-[#232B3E] rounded-xl flex items-start space-x-3 text-xs">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold uppercase tracking-wider text-white">
                    Automated Escrow Verification Protocol
                  </p>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    On the next screen, you will be given dynamic UPI QR & bank settlement details. Submit your 12-digit UTR reference for instant verification.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-lg hover:-translate-y-0.5"
                >
                  <span>{isSubmitting ? 'Creating Order...' : `Proceed to Pay ₹${Number(cartTotal).toLocaleString('en-IN')}`}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT: Order Summary (5 cols) */}
          <div className="lg:col-span-5 bg-[#121620] border border-[#1E2536] rounded-2xl p-6 space-y-6 shadow-xl">
            <h3 className="font-heading font-black text-sm uppercase tracking-wider text-white pb-3 border-b border-[#1A2232]">
              Items in Order ({cart.length})
            </h3>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.map(({ product, quantity }) => {
                let images = [];
                try {
                  images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
                } catch {
                  images = [];
                }
                const img = product.image || images[0] || '';
                const pPrice = Number(product.price) || 0;

                return (
                  <div key={product.id} className="flex items-center justify-between text-xs py-2 border-b border-[#1A2232]">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-12 h-12 bg-[#0A0D14] rounded-lg border border-[#1E2536] overflow-hidden flex items-center justify-center shrink-0">
                        <ProductImage
                          src={img}
                          alt={product.title || product.name}
                          game={product.category || product.category_name}
                          aspectRatio="w-full h-full"
                          fit="contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate max-w-[170px]">{product.title || product.name}</p>
                        <p className="text-[11px] text-slate-400">Qty: {quantity}</p>
                      </div>
                    </div>
                    <span className="font-heading font-black text-white">
                      ₹{(pPrice * quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 text-xs text-slate-400 pt-2 border-t border-[#1A2232]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-white">₹{Number(cartTotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-semibold">
                <span>Escrow Protection Fee</span>
                <span>FREE (₹0)</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-white pt-3 border-t border-[#1A2232]">
                <span>Total to Pay</span>
                <span className="font-heading font-black text-xl text-white">₹{Number(cartTotal).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#1A2232] space-y-2 text-[11px] text-slate-400">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Encrypted Vault Delivery</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Automated UPI / Bank Escrow Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

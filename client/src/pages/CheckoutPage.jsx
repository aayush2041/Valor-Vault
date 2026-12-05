import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { getOptimizedImageUrl } from '../utils/mediaUtils';
import { normalizeWarranty, getWarrantyOption, getWarrantyFee } from '../utils/warranty';
import {
  User,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Tag,
  Lock,
  Zap,
  Check
} from 'lucide-react';

export default function CheckoutPage() {
  const {
    cart,
    cartTotal,
    clearCart,
    currentUser,
    loginUser,
    requireAuth,
    currentRoute,
    navigate,
    showToast
  } = useStore();

  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [couponCode, setCouponCode] = useState(currentRoute?.params?.coupon || '');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponInput, setCouponInput] = useState('');
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Authenticated email is locked & auto-filled from current user account
  const customerEmail = currentUser?.email || '';

  const handleApplyCoupon = async () => {
    const trimmed = couponInput.trim().toUpperCase();
    if (!trimmed) return;
    try {
      setIsValidatingCoupon(true);
      const res = await api.validateCoupon(trimmed, cartTotal);
      if (res.success && res.discount > 0) {
        setCouponCode(trimmed);
        setCouponDiscount(res.discount);
        setCouponInput('');
        showToast?.(`Coupon "${trimmed}" applied! Saved ₹${res.discount.toLocaleString('en-IN')}`, 'success');
      } else {
        showToast?.(res.error || 'Invalid or inapplicable coupon code', 'error');
      }
    } catch {
      showToast?.('Failed to validate coupon code', 'error');
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setCouponDiscount(0);
    setCouponInput('');
    showToast?.('Coupon removed', 'info');
  };

  useEffect(() => {
    if (!currentUser) {
      requireAuth({ page: 'checkout' });
    } else {
      if (!customerName) setCustomerName(currentUser.name || '');
      if (!customerPhone) setCustomerPhone(currentUser.phone || '');
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentRoute?.params?.coupon && cartTotal > 0) {
      setCouponCode(currentRoute.params.coupon);
      api.validateCoupon(currentRoute.params.coupon, cartTotal).then(res => {
        if (res.success && res.discount > 0) {
          setCouponDiscount(res.discount);
        }
      }).catch(() => {});
    }
  }, [currentRoute?.params?.coupon, cartTotal]);

  if (cart.length === 0) {
    return (
      <div className="bg-[#09090B] min-h-[70vh] flex items-center justify-center py-16 px-6">
        <div className="max-w-md w-full text-center bg-[#101013] p-8 border border-[#232326] rounded-2xl shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#17171B] text-[#9D9DA8] border border-[#232326] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-[#E3AF35]" />
          </div>
          <h2 className="text-2xl font-heading font-extrabold uppercase text-[#FAFAFA]">Your Cart is Empty</h2>
          <p className="text-xs text-[#64666A] font-sans">
            Select verified items from our gaming collection before proceeding to escrow checkout.
          </p>
          <button
            onClick={() => navigate('games')}
            className="btn-primary w-full py-3 text-xs"
          >
            Browse Catalog
          </button>
        </div>
      </div>
    );
  }

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!currentUser) {
      requireAuth({ page: 'checkout' });
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      showToast?.('Please provide your name and phone number for delivery', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      const itemsPayload = cart.map((i) => ({
        product_id: i.product.id,
        quantity: i.quantity,
        warranty: normalizeWarranty(i.warranty)
      }));

      const idemKey = `idem_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const res = await api.createOrder({
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim().toLowerCase(),
        customer_phone: customerPhone.trim(),
        items: itemsPayload,
        user_id: currentUser?.id,
        coupon_code: couponCode ? couponCode.trim().toUpperCase() : undefined,
        customer_notes: deliveryNotes.trim()
      }, idemKey);

      if (res.success && res.order) {
        if (res.user && (!currentUser?.id || currentUser.id !== res.user.id)) {
          loginUser?.(res.user);
        }
        clearCart();
        showToast?.(`Order ${res.order.order_number} created!`, 'success');
        navigate('payment', {
          orderId: res.order.id,
          orderNumber: res.order.order_number,
          total: res.order.total_amount
        });
      } else {
        showToast?.(res.error || "We couldn't create your order right now. Please refresh your cart and try again.", 'error');
      }
    } catch {
      showToast?.("We couldn't create your order right now. Please refresh your cart and try again.", 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const finalTotal = Math.max(0, cartTotal - couponDiscount);

  return (
    <div className="bg-[#09090B] min-h-screen py-10 lg:py-16 text-[#FAFAFA]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Step Indicator */}
        <div className="border-b border-[#232326] pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#E3AF35]">
                Secure Escrow Checkout
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#E3AF35]" />
            </div>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight text-[#FAFAFA]">
              Checkout & Vault Allocation
            </h1>
          </div>

          {/* Stepper Pills */}
          <div className="flex items-center gap-2 text-xs font-bold">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-[#E3AF35] border border-emerald-500/30">
              <Check className="w-3.5 h-3.5" />
              <span>1. Cart</span>
            </div>
            <span className="text-[#64666A]">→</span>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E3AF35] text-[#09090B] shadow-xs">
              <span>2. Delivery Info</span>
            </div>
            <span className="text-[#64666A]">→</span>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#101013] text-[#64666A] border border-[#232326]">
              <span>3. Payment</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Customer Details Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#101013] border border-[#232326] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div>
              <h2 className="font-heading font-bold text-lg uppercase text-[#FAFAFA] tracking-tight">
                Delivery & Contact Information
              </h2>
              <p className="text-xs text-[#64666A] mt-1 font-sans">
                Your credentials and digital codes will be securely unlocked inside your private vault.
              </p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="form-group">
                <label htmlFor="checkout-customer-name" className="text-xs uppercase font-bold tracking-wider text-[#9D9DA8]">
                  Full Name <span className="text-rose-400">*</span>
                </label>
                <div className="input-wrapper has-leading-icon">
                  <span className="input-icon-leading">
                    <User className="w-4 h-4 text-[#64666A]" />
                  </span>
                  <input
                    id="checkout-customer-name"
                    name="customerName"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="input-field input-with-icon text-xs"
                  />
                </div>
              </div>

              {/* Email (Locked to current user) */}
              <div className="form-group">
                <div className="flex items-center justify-between">
                  <label htmlFor="checkout-customer-email" className="text-xs uppercase font-bold tracking-wider text-[#9D9DA8]">
                    Vault Account Email
                  </label>
                  <span className="badge-verified">
                    Verified
                  </span>
                </div>
                <div className="input-wrapper has-leading-icon">
                  <span className="input-icon-leading">
                    <Mail className="w-4 h-4 text-[#64666A]" />
                  </span>
                  <input
                    id="checkout-customer-email"
                    name="customerEmail"
                    type="email"
                    disabled
                    value={customerEmail}
                    className="input-field input-with-icon text-xs opacity-75 cursor-not-allowed bg-[#101013]"
                  />
                </div>
                <p className="text-[11px] text-[#64666A] mt-0.5">
                  Digital vault items will be permanently linked to this verified account.
                </p>
              </div>

              {/* Phone */}
              <div className="form-group">
                <label htmlFor="checkout-customer-phone" className="text-xs uppercase font-bold tracking-wider text-[#9D9DA8]">
                  Mobile Phone Number <span className="text-rose-400">*</span>
                </label>
                <div className="input-wrapper has-leading-icon">
                  <span className="input-icon-leading">
                    <Phone className="w-4 h-4 text-[#64666A]" />
                  </span>
                  <input
                    id="checkout-customer-phone"
                    name="customerPhone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="input-field input-with-icon text-xs"
                  />
                </div>
                <p className="text-[11px] text-[#64666A] mt-0.5">
                  Used for SMS dispatch alerts and manual UTR reconciliation inquiries.
                </p>
              </div>

              {/* Delivery Notes / Discord ID */}
              <div className="form-group">
                <label htmlFor="checkout-delivery-notes" className="text-xs uppercase font-bold tracking-wider text-[#9D9DA8]">
                  Delivery Notes / Character UID <span className="text-[#64666A] font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-[#64666A] absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    id="checkout-delivery-notes"
                    name="deliveryNotes"
                    rows={2}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="e.g. My Character UID is 512938192 or Discord handle"
                    className="w-full bg-[#101013] border border-[#232326] focus:border-[#E3AF35] focus:ring-1 focus:ring-[#E3AF35]/30 rounded-xl text-xs font-semibold text-[#FAFAFA] pl-10 pr-4 py-2.5 outline-none resize-none transition placeholder-[#64666A]"
                  />
                </div>
              </div>

              {/* Escrow Protocol Notice */}
              <div className="p-4 bg-[#17171B] border border-[#232326] rounded-xl flex items-start space-x-3 text-xs">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold uppercase tracking-wider text-[#FAFAFA]">
                    Automated Escrow Verification Protocol
                  </p>
                  <p className="text-[#64666A] text-[11px] leading-relaxed font-sans">
                    On the next step, dynamic UPI QR and direct bank settlement details will be rendered. Submit your 12-digit UTR for automatic escrow lock.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full py-4 text-xs uppercase tracking-widest"
                >
                  <span>{isSubmitting ? 'Creating Order...' : `Proceed to Pay ₹${finalTotal.toLocaleString('en-IN')}`}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT: Order Summary (5 cols) */}
          <div className="lg:col-span-5 bg-[#101013] border border-[#232326] rounded-2xl p-6 space-y-6 shadow-xl">
            <h3 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#FAFAFA] pb-3 border-b border-[#232326]">
              Items in Order ({cart.length})
            </h3>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.map(({ product, quantity, warranty }) => {
                let images = [];
                try {
                  images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
                } catch {
                  images = [];
                }
                const rawImg = product.image || product.cover_image || images[0] || '/shopify_assets/hero.webp';
                const img = getOptimizedImageUrl(rawImg, { width: 100, quality: 75, format: 'webp' });
                const warrantyOpt = getWarrantyOption(warranty);
                const pPrice = (Number(product.price) || 0) + getWarrantyFee(warranty);

                return (
                  <div key={product.id} className="flex items-center justify-between text-xs py-2 border-b border-[#232326]">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img src={img} alt="" className="w-12 h-12 object-cover rounded-lg border border-[#232326] bg-[#09090B]" />
                      <div className="min-w-0">
                        <p className="font-bold text-[#FAFAFA] truncate max-w-[170px]">{product.title || product.name}</p>
                        <p className="text-[11px] text-[#64666A]">Qty: {quantity} • {warrantyOpt.shortLabel}</p>
                      </div>
                    </div>
                    <span className="font-heading font-extrabold text-[#FAFAFA]">
                      ₹{(pPrice * quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Interactive Coupon Code Application */}
            <div className="pt-3 border-t border-[#232326]">
              {couponDiscount > 0 ? (
                <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3.5 py-2.5 text-xs text-[#E3AF35]">
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-[#E3AF35] shrink-0" />
                    <div>
                      <span className="font-extrabold text-[#E3AF35] uppercase tracking-wider">{couponCode}</span>
                      <span className="text-[#E3AF35] ml-1.5 font-semibold">(-₹{couponDiscount.toLocaleString('en-IN')})</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-xs text-rose-400 hover:text-rose-300 font-bold cursor-pointer transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleApplyCoupon(); } }}
                    placeholder="Coupon code (e.g. FIRST50)"
                    className="flex-1 bg-[#101013] border border-[#232326] focus:border-[#E3AF35] focus:ring-1 focus:ring-[#E3AF35]/30 rounded-xl text-xs font-semibold text-white px-3.5 py-2.5 outline-none uppercase placeholder:normal-case placeholder-[#64666A] transition"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={isValidatingCoupon || !couponInput.trim()}
                    className="btn-secondary px-4 py-2 text-xs shrink-0 min-h-0"
                  >
                    {isValidatingCoupon ? 'Checking...' : 'Apply'}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs text-[#64666A] pt-2 border-t border-[#232326]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-[#FAFAFA]">₹{Number(cartTotal).toLocaleString('en-IN')}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#E3AF35] font-bold">
                  <span>Coupon Discount ({couponCode})</span>
                  <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-[#E3AF35] font-semibold">
                <span>Escrow Protection Fee</span>
                <span>FREE (₹0)</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#FAFAFA] pt-3 border-t border-[#232326]">
                <span>Total to Pay</span>
                <span className="font-heading text-lg text-white font-extrabold">₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#232326] space-y-2 text-[11px] text-[#64666A]">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#E3AF35]" />
                <span>Encrypted Vault Credentials Delivery</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#E3AF35]" />
                <span>Automated UPI / Bank Escrow Guarantee</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="w-3.5 h-3.5 text-[#E3AF35]" />
                <span>10-Day Free Warranty (or 1-Month Extended); no warranty after expiry</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

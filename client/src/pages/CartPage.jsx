import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { getOptimizedImageUrl } from '../utils/mediaUtils';
import { WARRANTY_OPTIONS, normalizeWarranty, getWarrantyFee } from '../utils/warranty';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Tag } from 'lucide-react';

export default function CartPage() {
  const {
    cart,
    cartTotal,
    updateQuantity,
    updateWarranty,
    removeFromCart,
    clearCart,
    navigate,
    requireAuth,
    showToast
  } = useStore();

  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setValidatingCoupon(true);
    try {
      const res = await api.validateCoupon(couponCode.trim().toUpperCase(), cartTotal);
      if (res.success && res.discount > 0) {
        setAppliedDiscount(res.discount);
        showToast?.(`Coupon "${couponCode.toUpperCase()}" applied: -₹${res.discount.toLocaleString('en-IN')}`, 'success');
      } else {
        showToast?.(res.error || 'Invalid or expired coupon code', 'error');
        setAppliedDiscount(0);
      }
    } catch {
      showToast?.('Error validating coupon', 'error');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleProceedToCheckout = () => {
    requireAuth(() => {
      navigate('checkout', { coupon: appliedDiscount > 0 ? couponCode.trim().toUpperCase() : '' });
    });
  };

  if (cart.length === 0) {
    return (
      <div className="bg-[#09090B] min-h-[50vh] sm:min-h-[70vh] flex items-center justify-center py-10 sm:py-16 px-4 sm:px-6 w-full">
        <div className="max-w-md w-full text-center bg-[#101013] p-6 sm:p-10 border border-[#232326] rounded-2xl shadow-xl space-y-4 sm:space-y-5">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#17171B] text-[#9D9DA8] border border-[#232326] rounded-2xl flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1.5} />
          </div>
          <h1 className="text-xl sm:text-2xl font-heading font-extrabold uppercase text-[#FAFAFA]">
            Your Cart is Empty
          </h1>
          <p className="text-xs sm:text-sm text-[#64666A] leading-relaxed font-sans max-w-sm mx-auto">
            Looks like you haven't added any digital products yet. Browse verified accounts, currencies, or creator channels.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('catalog')}
              className="px-6 sm:px-8 py-3 bg-[#E3AF35] hover:bg-[#D19D28] text-[#09090B] text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const finalTotal = Math.max(0, cartTotal - appliedDiscount);

  return (
    <div className="bg-[#09090B] min-h-[calc(100vh-140px)] py-4 sm:py-8 lg:py-12 text-[#9D9DA8] w-full">
      <div className="max-w-[1240px] mx-auto px-3 sm:px-6 space-y-4 sm:space-y-6 lg:space-y-8 w-full min-w-0">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-5 border-b border-[#232326] w-full min-w-0 gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-extrabold uppercase tracking-tight text-[#FAFAFA] truncate">
              Your Cart
            </h1>
            <p className="text-xs text-[#64666A] font-sans mt-0.5 truncate">
              Review your selected digital assets before proceeding to checkout
            </p>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-bold text-[#FF6467] hover:text-[#FF6467]/80 hover:underline uppercase tracking-wider cursor-pointer shrink-0 py-1"
          >
            Clear Cart
          </button>
        </div>

        {/* Responsive Layout Grid - Compact mobile spacing eliminates large empty void */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start w-full min-w-0">
          
          {/* LEFT: Items List (8 cols) */}
          <div className="lg:col-span-8 space-y-3 sm:space-y-4 w-full min-w-0">
            {cart.map(({ product, quantity, warranty }) => {
              let images = [];
              try {
                images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
              } catch {
                images = [];
              }
              const rawImg = product.image || product.cover_image || images[0] || '/shopify_assets/hero.webp';
              const img = getOptimizedImageUrl(rawImg, { width: 160, quality: 75, format: 'webp' });
              const wKey = normalizeWarranty(warranty);
              const wFee = getWarrantyFee(wKey);
              const pPrice = (Number(product.price) || 0) + wFee;

              return (
                <div
                  key={product.id}
                  className="p-3 sm:p-5 bg-[#101013] border border-[#232326] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 shadow-sm w-full min-w-0"
                >
                  {/* Item Image and Details: wraps and fits narrow 320px-430px viewports */}
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <img
                      src={img}
                      alt={product.title || product.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover shrink-0 rounded-xl border border-[#232326] bg-[#09090B]"
                      onError={(e) => {
                        e.currentTarget.src = '/shopify_assets/hero.webp';
                      }}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#17171B] text-[#9D9DA8] border border-[#232326] rounded-md inline-block">
                        {product.category || product.category_name || 'Item'}
                      </span>
                      <h3 className="font-heading font-bold text-sm text-[#FAFAFA] line-clamp-2 sm:truncate break-words leading-snug">
                        {product.title || product.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#64666A] font-sans">
                        ₹{Number(product.price).toLocaleString('en-IN')} <span className="text-[11px] text-[#64666A]/80">each</span>
                        {wFee > 0 && <span className="text-[#E3AF35] ml-1.5">+ ₹{wFee} (1m warranty)</span>}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {WARRANTY_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateWarranty?.(product.id, opt.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition cursor-pointer ${
                              wKey === opt.id
                                ? 'bg-[#E3AF35]/15 text-[#E3AF35] border-[#E3AF35]/50'
                                : 'bg-[#17171B] text-[#9D9DA8] border-[#232326] hover:border-[#2E2E33]'
                            }`}
                          >
                            {opt.label} ({opt.isFree ? 'Free' : `+₹${opt.price}`})
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Selector, Price, and Remove Button: Responsive flex row with no overflow */}
                  <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-4 border-t sm:border-t-0 pt-2.5 sm:pt-0 border-[#232326] w-full sm:w-auto shrink-0 min-w-0">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-[#232326] rounded-xl bg-[#17171B] overflow-hidden shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${product.title || product.name}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#273242] text-[#FAFAFA] transition cursor-pointer active:scale-95"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-[#FAFAFA] font-mono select-none">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label={`Increase quantity of ${product.title || product.name}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#273242] text-[#FAFAFA] transition cursor-pointer active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Total for Item */}
                    <div className="text-right sm:min-w-[80px] shrink-0">
                      <p className="text-sm font-heading font-extrabold text-[#FAFAFA] whitespace-nowrap">
                        ₹{(pPrice * quantity).toLocaleString('en-IN')}
                      </p>
                    </div>

                    {/* Remove Item Button */}
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="text-[#64666A] hover:text-[#FF6467] p-2 cursor-pointer rounded-xl hover:bg-[#17171B] transition border border-transparent hover:border-[#232326] shrink-0"
                      aria-label="Remove item"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT: Order Summary (4 cols) - Sits closely beneath cart items on mobile */}
          <div className="lg:col-span-4 w-full min-w-0 bg-[#101013] border border-[#232326] rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-md">
            <h2 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#FAFAFA] pb-3 border-b border-[#232326]">
              Order Summary
            </h2>

            {/* Price Calculations: Aligned labels and values */}
            <div className="space-y-2.5 text-xs text-[#9D9DA8] font-sans">
              <div className="flex justify-between items-center">
                <span>Subtotal</span>
                <span className="font-heading font-bold text-[#FAFAFA] text-sm">
                  ₹{Number(cartTotal).toLocaleString('en-IN')}
                </span>
              </div>

              {appliedDiscount > 0 && (
                <div className="flex justify-between items-center text-[#E3AF35] font-bold">
                  <span>Coupon Discount</span>
                  <span>-₹{appliedDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span>Escrow Verification</span>
                <span className="font-bold text-[#E3AF35]">FREE (₹0)</span>
              </div>

              <div className="pt-3 border-t border-[#232326] flex justify-between items-baseline">
                <span className="font-heading font-bold text-xs uppercase text-[#FAFAFA]">Total Amount</span>
                <span className="font-heading font-extrabold text-xl sm:text-2xl text-[#FAFAFA]">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Coupon Box: Zero overflow with responsive flex */}
            <form onSubmit={handleApplyCoupon} className="pt-2 border-t border-[#232326]">
              <label className="text-xs font-bold uppercase tracking-wider text-[#FAFAFA] mb-1.5 block">
                Have a coupon code?
              </label>
              <div className="flex gap-2 w-full min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Tag className="w-3.5 h-3.5 text-[#64666A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="e.g. VALOR10"
                    className="w-full bg-[#09090B] border border-[#232326] focus:border-[#E3AF35] rounded-xl uppercase text-xs font-bold pl-9 pr-3 py-2.5 outline-none font-sans text-[#FAFAFA] placeholder-[#64666A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="px-4 py-2.5 bg-[#17171B] hover:bg-[#273242] text-[#FAFAFA] text-xs border border-[#232326] font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shrink-0 disabled:opacity-50"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
              <p className="text-[10px] text-[#64666A] mt-1.5">
                Try codes: <span className="font-bold text-[#E3AF35] font-mono">VALOR10</span> (10% off) or <span className="font-bold text-[#E3AF35] font-mono">FIRST50</span>
              </p>
            </form>

            {/* Checkout CTA */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 sm:py-4 bg-[#E3AF35] hover:bg-[#D19D28] text-[#09090B] font-extrabold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:-translate-y-[1px]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#64666A] pt-1 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E3AF35] shrink-0" />
                <span>Protected by automated UPI / Bank escrow verification</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

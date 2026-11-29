import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { getOptimizedImageUrl } from '../utils/mediaUtils';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Tag } from 'lucide-react';

export default function CartPage() {
  const {
    cart,
    cartTotal,
    updateQuantity,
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
      <div className="bg-[#10141D] min-h-[50vh] sm:min-h-[70vh] flex items-center justify-center py-10 sm:py-16 px-4 sm:px-6 w-full">
        <div className="max-w-md w-full text-center bg-[#171D2A] p-6 sm:p-10 border border-[#263143] rounded-2xl shadow-xl space-y-4 sm:space-y-5">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F2737] text-[#94A3B8] border border-[#263143] rounded-2xl flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1.5} />
          </div>
          <h1 className="text-xl sm:text-2xl font-heading font-extrabold uppercase text-[#F7FAFC]">
            Your Cart is Empty
          </h1>
          <p className="text-xs sm:text-sm text-[#718096] leading-relaxed font-sans max-w-sm mx-auto">
            Looks like you haven't added any digital products yet. Browse verified accounts, currencies, or creator channels.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('catalog')}
              className="px-6 sm:px-8 py-3 bg-[#FFB800] hover:bg-[#FFA000] text-[#10141D] text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm"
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
    <div className="bg-[#10141D] min-h-[calc(100vh-140px)] py-4 sm:py-8 lg:py-12 text-[#94A3B8] w-full">
      <div className="max-w-[1240px] mx-auto px-3 sm:px-6 space-y-4 sm:space-y-6 lg:space-y-8 w-full min-w-0">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-5 border-b border-[#263143] w-full min-w-0 gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-extrabold uppercase tracking-tight text-[#F7FAFC] truncate">
              Your Cart
            </h1>
            <p className="text-xs text-[#718096] font-sans mt-0.5 truncate">
              Review your selected digital assets before proceeding to checkout
            </p>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-bold text-[#EF4444] hover:text-[#EF4444]/80 hover:underline uppercase tracking-wider cursor-pointer shrink-0 py-1"
          >
            Clear Cart
          </button>
        </div>

        {/* Responsive Layout Grid - Compact mobile spacing eliminates large empty void */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start w-full min-w-0">
          
          {/* LEFT: Items List (8 cols) */}
          <div className="lg:col-span-8 space-y-3 sm:space-y-4 w-full min-w-0">
            {cart.map(({ product, quantity }) => {
              let images = [];
              try {
                images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
              } catch {
                images = [];
              }
              const rawImg = product.image || product.cover_image || images[0] || '/shopify_assets/hero.webp';
              const img = getOptimizedImageUrl(rawImg, { width: 160, quality: 75, format: 'webp' });
              const pPrice = Number(product.price) || 0;

              return (
                <div
                  key={product.id}
                  className="p-3 sm:p-5 bg-[#171D2A] border border-[#263143] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 shadow-sm w-full min-w-0"
                >
                  {/* Item Image and Details: wraps and fits narrow 320px-430px viewports */}
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <img
                      src={img}
                      alt={product.title || product.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover shrink-0 rounded-xl border border-[#263143] bg-[#10141D]"
                      onError={(e) => {
                        e.currentTarget.src = '/shopify_assets/hero.webp';
                      }}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#1F2737] text-[#94A3B8] border border-[#263143] rounded-md inline-block">
                        {product.category || product.category_name || 'Item'}
                      </span>
                      <h3 className="font-heading font-bold text-sm text-[#F7FAFC] line-clamp-2 sm:truncate break-words leading-snug">
                        {product.title || product.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#718096] font-sans">
                        ₹{pPrice.toLocaleString('en-IN')} <span className="text-[11px] text-[#718096]/80">each</span>
                      </p>
                    </div>
                  </div>

                  {/* Quantity Selector, Price, and Remove Button: Responsive flex row with no overflow */}
                  <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-4 border-t sm:border-t-0 pt-2.5 sm:pt-0 border-[#263143] w-full sm:w-auto shrink-0 min-w-0">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-[#263143] rounded-xl bg-[#1F2737] overflow-hidden shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${product.title || product.name}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#273242] text-[#F7FAFC] transition cursor-pointer active:scale-95"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-[#F7FAFC] font-mono select-none">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label={`Increase quantity of ${product.title || product.name}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#273242] text-[#F7FAFC] transition cursor-pointer active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Total for Item */}
                    <div className="text-right sm:min-w-[80px] shrink-0">
                      <p className="text-sm font-heading font-extrabold text-[#F7FAFC] whitespace-nowrap">
                        ₹{(pPrice * quantity).toLocaleString('en-IN')}
                      </p>
                    </div>

                    {/* Remove Item Button */}
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="text-[#718096] hover:text-[#EF4444] p-2 cursor-pointer rounded-xl hover:bg-[#1F2737] transition border border-transparent hover:border-[#263143] shrink-0"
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
          <div className="lg:col-span-4 w-full min-w-0 bg-[#171D2A] border border-[#263143] rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-md">
            <h2 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#F7FAFC] pb-3 border-b border-[#263143]">
              Order Summary
            </h2>

            {/* Price Calculations: Aligned labels and values */}
            <div className="space-y-2.5 text-xs text-[#94A3B8] font-sans">
              <div className="flex justify-between items-center">
                <span>Subtotal</span>
                <span className="font-heading font-bold text-[#F7FAFC] text-sm">
                  ₹{Number(cartTotal).toLocaleString('en-IN')}
                </span>
              </div>

              {appliedDiscount > 0 && (
                <div className="flex justify-between items-center text-[#FFB800] font-bold">
                  <span>Coupon Discount</span>
                  <span>-₹{appliedDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span>Escrow Verification</span>
                <span className="font-bold text-[#FFB800]">FREE (₹0)</span>
              </div>

              <div className="pt-3 border-t border-[#263143] flex justify-between items-baseline">
                <span className="font-heading font-bold text-xs uppercase text-[#F7FAFC]">Total Amount</span>
                <span className="font-heading font-extrabold text-xl sm:text-2xl text-[#F7FAFC]">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Coupon Box: Zero overflow with responsive flex */}
            <form onSubmit={handleApplyCoupon} className="pt-2 border-t border-[#263143]">
              <label className="text-xs font-bold uppercase tracking-wider text-[#F7FAFC] mb-1.5 block">
                Have a coupon code?
              </label>
              <div className="flex gap-2 w-full min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Tag className="w-3.5 h-3.5 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="e.g. VALOR10"
                    className="w-full bg-[#10141D] border border-[#263143] focus:border-[#FFB800] rounded-xl uppercase text-xs font-bold pl-9 pr-3 py-2.5 outline-none font-sans text-[#F7FAFC] placeholder-[#718096]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="px-4 py-2.5 bg-[#1F2737] hover:bg-[#273242] text-[#F7FAFC] text-xs border border-[#263143] font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shrink-0 disabled:opacity-50"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
              <p className="text-[10px] text-[#718096] mt-1.5">
                Try codes: <span className="font-bold text-[#FFB800] font-mono">VALOR10</span> (10% off) or <span className="font-bold text-[#FFB800] font-mono">FIRST50</span>
              </p>
            </form>

            {/* Checkout CTA */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 sm:py-4 bg-[#FFB800] hover:bg-[#FFA000] text-[#10141D] font-extrabold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:-translate-y-[1px]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#718096] pt-1 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FFB800] shrink-0" />
                <span>Protected by automated UPI / Bank escrow verification</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

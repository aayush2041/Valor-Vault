import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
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
      <div className="bg-[#0B0D12] min-h-[70vh] flex items-center justify-center py-16 px-6">
        <div className="max-w-md w-full text-center bg-[#11151D] p-8 sm:p-12 border border-[#283142] rounded-2xl shadow-xl space-y-5">
          <div className="w-16 h-16 bg-[#171C26] text-[#B0BAC9] border border-[#283142] rounded-2xl flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-heading font-extrabold uppercase text-[#F3F5F8]">Your Cart is Empty</h1>
          <p className="text-xs sm:text-sm text-[#8793A6] leading-relaxed font-sans">
            Looks like you haven't added any digital products yet. Browse verified accounts, currencies, or creator channels.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('catalog')}
              className="px-8 py-3.5 bg-[#171C26] hover:bg-[#202736] text-[#F3F5F8] text-xs border border-[#283142] font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-xs"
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
    <div className="bg-[#0B0D12] min-h-screen py-10 lg:py-16 text-[#B0BAC9]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-[#1A1E2E]">
          <div>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold uppercase tracking-tight text-[#F3F5F8]">
              Your Cart
            </h1>
            <p className="text-xs text-[#8793A6] font-sans mt-1">
              Review your selected digital assets before proceeding to checkout
            </p>
          </div>
          <button
            onClick={clearCart}
            className="text-xs font-bold text-red-400 hover:text-red-300 hover:underline uppercase tracking-wider cursor-pointer"
          >
            Clear Cart
          </button>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Items List (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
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
                  className="p-4 sm:p-5 bg-[#11151D] border border-[#283142] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <img
                      src={img}
                      alt={product.title || product.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover shrink-0 rounded-xl border border-[#283142] bg-[#0B0D12]"
                    />
                    <div className="min-w-0 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#171C26] text-[#B0BAC9] border border-[#283142] rounded-md inline-block">
                        {product.category || product.category_name || 'Item'}
                      </span>
                      <h3 className="font-heading font-bold text-sm text-[#F3F5F8] truncate">
                        {product.title || product.name}
                      </h3>
                      <p className="text-xs font-bold text-[#F3F5F8] font-sans">
                        ₹{pPrice.toLocaleString('en-IN')} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end space-x-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#1E2533]">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-[#282E42] rounded-xl bg-[#171C26] overflow-hidden">
                      <button
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${product.title || product.name}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#202638] text-[#F3F5F8] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-[#F3F5F8] font-mono">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label={`Increase quantity of ${product.title || product.name}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#202638] text-[#F3F5F8] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Total for item */}
                    <div className="text-right min-w-[90px]">
                      <p className="text-sm font-heading font-extrabold text-[#F3F5F8]">
                        ₹{(pPrice * quantity).toLocaleString('en-IN')}
                      </p>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(product.id)}
                      className="text-[#8793A6] hover:text-red-400 transition p-1.5 cursor-pointer rounded-lg hover:bg-[#1A1E2E]"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT: Order Summary (4 cols) */}
          <div className="lg:col-span-4 bg-[#11151D] border border-[#283142] rounded-2xl p-6 space-y-6 shadow-md">
            <h2 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#F3F5F8] pb-3 border-b border-[#1E2533]">
              Order Summary
            </h2>

            {/* Price Calculations */}
            <div className="space-y-3 text-xs text-[#B0BAC9] font-sans">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-heading font-bold text-[#F3F5F8] text-sm">
                  ₹{Number(cartTotal).toLocaleString('en-IN')}
                </span>
              </div>

              {appliedDiscount > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Coupon Discount</span>
                  <span>-₹{appliedDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Escrow Verification</span>
                <span className="font-bold text-emerald-400">FREE (₹0)</span>
              </div>

              <div className="pt-3 border-t border-[#1E2533] flex justify-between items-baseline text-sm">
                <span className="font-heading font-bold text-[#F3F5F8] uppercase">Total Amount</span>
                <span className="font-heading font-extrabold text-2xl text-[#F3F5F8]">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Coupon Box */}
            <form onSubmit={handleApplyCoupon} className="pt-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#F3F5F8] mb-1.5 block">
                Have a coupon code?
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="e.g. VALOR10"
                    className="w-full bg-[#0E1017] border border-[#262C3F] focus:border-[#3B475E] rounded-xl uppercase text-xs font-bold pl-9 pr-3 py-2.5 outline-none font-sans text-[#F3F5F8]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="px-4 py-2.5 bg-[#171C26] hover:bg-[#202736] text-[#F3F5F8] text-xs border border-[#283142] font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
              <p className="text-[10px] text-[#8793A6] mt-1.5">
                Try codes: <span className="font-bold text-[#A78BFA] font-mono">VALOR10</span> (10% off) or <span className="font-bold text-[#A78BFA] font-mono">FIRST50</span>
              </p>
            </form>

            {/* Checkout CTA */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-4 bg-[#F3F5F8] hover:bg-white text-[#0B0D12] font-bold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xs hover:-translate-y-[1px]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center space-x-1.5 text-[11px] text-[#64748B] pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Protected by automated UPI / Bank escrow verification</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

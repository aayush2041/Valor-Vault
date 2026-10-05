import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Tag } from 'lucide-react';
import ProductImage from '../components/ProductImage';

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
      navigate('checkout');
    });
  };

  if (cart.length === 0) {
    return (
      <div className="bg-[#0B0E14] min-h-[70vh] flex items-center justify-center py-16 px-4 font-sans">
        <div className="max-w-md w-full text-center bg-[#121620] p-8 sm:p-12 border border-[#1E2536] rounded-3xl shadow-2xl space-y-5">
          <div className="w-16 h-16 bg-[#7C4DFF]/15 text-[#A78BFA] rounded-2xl flex items-center justify-center mx-auto border border-[#7C4DFF]/30">
            <ShoppingBag className="w-8 h-8" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-heading font-black uppercase text-white tracking-tight">Your Cart is Empty</h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
            Looks like you haven't added any digital products yet. Browse verified game accounts, currency vouchers, or creator assets.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('catalog')}
              className="px-8 py-3.5 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-extrabold uppercase tracking-widest rounded-xl transition cursor-pointer shadow-lg hover:-translate-y-0.5"
            >
              Explore Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  const finalTotal = Math.max(0, cartTotal - appliedDiscount);

  return (
    <div className="bg-[#0B0E14] min-h-screen py-8 lg:py-14 text-slate-300 font-sans">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-[#1A2232]">
          <div>
            <h1 className="text-3xl sm:text-4xl font-heading font-black uppercase tracking-tight text-white">
              YOUR VAULT CART
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-sans mt-1">
              Review your selected digital assets before proceeding to escrow checkout
            </p>
          </div>
          <button
            onClick={clearCart}
            className="text-xs font-bold text-rose-400 hover:text-rose-300 uppercase tracking-wider cursor-pointer"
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
              const img = product.image || images[0] || '';
              const pPrice = Number(product.price) || 0;

              return (
                <div
                  key={product.id}
                  className="p-4 sm:p-5 bg-[#121620] border border-[#1E2536] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl"
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-18 bg-[#0A0D14] rounded-xl border border-[#1E2536] overflow-hidden flex items-center justify-center shrink-0">
                      <ProductImage
                        src={img}
                        alt={product.title || product.name}
                        game={product.category || product.category_name}
                        aspectRatio="w-full h-full"
                        fit="contain"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-[#7C4DFF]/15 text-[#A78BFA] border border-[#7C4DFF]/30 rounded-md inline-block">
                        {product.category || product.category_name || 'Item'}
                      </span>
                      <h3 className="font-heading font-extrabold text-sm sm:text-base text-white truncate">
                        {product.title || product.name}
                      </h3>
                      <p className="text-xs font-bold text-slate-400 font-sans">
                        ₹{pPrice.toLocaleString('en-IN')} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end space-x-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#1A2232]">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-[#232B3E] rounded-xl bg-[#161B26] overflow-hidden">
                      <button
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#1E2536] text-white cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-white font-mono">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#1E2536] text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Total for item */}
                    <div className="text-right min-w-[90px]">
                      <p className="text-base font-heading font-black text-white">
                        ₹{(pPrice * quantity).toLocaleString('en-IN')}
                      </p>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(product.id)}
                      className="text-slate-400 hover:text-rose-400 transition p-1.5 cursor-pointer rounded-lg hover:bg-[#1A2232]"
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
          <div className="lg:col-span-4 bg-[#121620] border border-[#1E2536] rounded-2xl p-6 space-y-6 shadow-xl">
            <h2 className="font-heading font-black text-sm uppercase tracking-wider text-white pb-3 border-b border-[#1A2232]">
              Order Summary
            </h2>

            {/* Price Breakdown */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal ({cart.reduce((a, c) => a + c.quantity, 0)} items)</span>
                <span className="font-bold text-white">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>

              {appliedDiscount > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Coupon Discount</span>
                  <span>-₹{appliedDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-400">
                <span>Escrow Buyer Protection</span>
                <span className="text-emerald-400 font-bold uppercase tracking-wider text-[11px]">Included (Free)</span>
              </div>

              <div className="flex justify-between text-slate-400">
                <span>Digital Delivery</span>
                <span className="text-slate-200 font-bold">Instant Vault</span>
              </div>

              <div className="pt-3 border-t border-[#1A2232] flex justify-between items-baseline">
                <span className="text-sm font-bold text-white">Total Amount</span>
                <span className="text-2xl font-heading font-black text-white">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Coupon Code Input */}
            <form onSubmit={handleApplyCoupon} className="space-y-2 pt-2 border-t border-[#1A2232]">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Tag className="w-3 h-3 text-[#A78BFA]" />
                <span>Promo Code</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="ENTER CODE"
                  className="flex-1 bg-[#161B26] border border-[#232B3E] focus:border-[#7C4DFF] px-3.5 py-2.5 rounded-xl text-xs font-bold text-white uppercase outline-none"
                />
                <button
                  type="submit"
                  disabled={validatingCoupon || !couponCode.trim()}
                  className="px-4 py-2.5 bg-[#1E2536] hover:bg-[#283248] disabled:opacity-40 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
            </form>

            {/* Checkout CTA */}
            <button
              onClick={handleProceedToCheckout}
              className="w-full py-4 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-extrabold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:-translate-y-0.5"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Trust Micro-badge */}
            <div className="pt-2 flex items-center justify-center gap-2 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>100% Guaranteed Escrow Protected</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

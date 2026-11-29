import React from 'react';
import { getOptimizedImageUrl } from '../utils/mediaUtils';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, X, Trash2, ArrowRight, ShieldCheck, Plus, Minus } from 'lucide-react';

export default function CartDrawer() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    requireAuth,
    navigate,
    setAuthModalOpen,
    setAuthModalMode,
    currentUser
  } = useStore();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    requireAuth(() => {
      navigate('checkout');
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />

      {/* Slide-over Drawer Wrapper: pl-0 on mobile eliminates the 40px right-edge cutoff */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10 pointer-events-none">
        <div className="pointer-events-auto w-full sm:w-screen max-w-md bg-[#10141D] border-l border-[#263143] shadow-2xl flex flex-col text-[#F7FAFC] animate-in slide-in-from-right duration-200 h-full overflow-hidden">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#263143] flex items-center justify-between bg-[#10141D] shrink-0">
            <div className="min-w-0 flex-1 pr-2">
              <h2 className="font-heading font-extrabold text-base sm:text-lg uppercase tracking-tight text-[#F7FAFC] truncate">
                {cart.length === 0 ? 'Your Cart Is Empty' : 'Your Cart'}
              </h2>
              {cart.length > 0 && (
                <span className="text-xs text-[#718096] font-medium block">
                  {cart.length} {cart.length === 1 ? 'item' : 'items'} in vault
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="text-[#718096] hover:text-[#F7FAFC] p-2 rounded-xl hover:bg-[#1F2737] cursor-pointer transition-colors shrink-0"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content: scrollable without horizontal overflow */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 min-w-0">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 sm:p-6 space-y-4">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#1F2737] text-[#94A3B8] border border-[#263143] flex items-center justify-center">
                  <ShoppingBag className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-base text-[#F7FAFC]">
                    Your cart is empty
                  </h3>
                  {!currentUser && (
                    <p className="text-xs text-[#718096] mt-2">
                      Have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthModalMode('login');
                          setAuthModalOpen(true);
                        }}
                        className="text-[#FFB800] font-bold underline hover:no-underline cursor-pointer"
                      >
                        Log in
                      </button>{' '}
                      to check out faster.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('catalog');
                  }}
                  className="w-full py-3 bg-[#FFB800] hover:bg-[#FFA000] text-[#10141D] text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-3.5 min-w-0">
                {cart.map(({ product, quantity }) => {
                  let images = [];
                  try {
                    images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
                  } catch {
                    images = [];
                  }
                  const rawImg = product.image || product.cover_image || images[0] || '/shopify_assets/hero.webp';
                  const img = getOptimizedImageUrl(rawImg, { width: 120, quality: 75, format: 'webp' });
                  const itemPrice = Number(product.price) || 0;

                  return (
                    <div
                      key={product.id}
                      className="p-3 bg-[#171D2A] border border-[#263143] rounded-xl flex gap-3 items-center text-xs min-w-0"
                    >
                      <img
                        src={img}
                        alt={product.name || product.title}
                        className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-lg border border-[#263143] bg-[#10141D] shrink-0"
                        onError={(e) => {
                          e.currentTarget.src = '/shopify_assets/hero.webp';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#FFB800] block truncate">
                          {product.category || product.category_name}
                        </span>
                        <h4 className="font-bold text-[#F7FAFC] truncate" title={product.name || product.title}>
                          {product.name || product.title}
                        </h4>
                        <div className="font-heading font-extrabold text-[#F7FAFC] text-xs mt-1">
                          ₹{itemPrice.toLocaleString('en-IN')}
                        </div>
                      </div>

                      {/* Quantity Controls & Remove */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name || product.title} from cart`}
                          className="text-[#718096] hover:text-[#EF4444] p-1 cursor-pointer transition rounded-lg hover:bg-[#1F2737]"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center border border-[#263143] rounded-lg bg-[#1F2737] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name || product.title}`}
                            className="w-6 h-6 flex items-center justify-center hover:bg-[#273242] text-[#F7FAFC] transition cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-[#F7FAFC] font-mono select-none">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label={`Increase quantity of ${product.name || product.title}`}
                            className="w-6 h-6 flex items-center justify-center hover:bg-[#273242] text-[#F7FAFC] transition cursor-pointer"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer with Subtotal, Checkout, and View Cart & Coupons */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-[#263143] bg-[#10141D] space-y-3 sm:space-y-3.5 shrink-0 min-w-0">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-[#718096]">
                  <span>Subtotal</span>
                  <span className="font-heading font-bold text-[#F7FAFC] text-sm">
                    ₹{Number(cartTotal).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[#FFB800] font-semibold text-[11px]">
                  <span>Instant Escrow Protection</span>
                  <span>Included</span>
                </div>
                <div className="flex justify-between items-baseline text-sm font-extrabold text-[#F7FAFC] pt-1.5 border-t border-[#263143]">
                  <span className="uppercase text-xs font-bold text-[#F7FAFC]">Estimated Total</span>
                  <span className="font-heading text-lg sm:text-xl text-[#F7FAFC]">
                    ₹{Number(cartTotal).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-4 bg-[#FFB800] hover:bg-[#FFA000] text-[#10141D] font-extrabold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:-translate-y-[1px]"
                >
                  <span>Check Out</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('cart');
                  }}
                  className="w-full py-2.5 px-4 bg-[#1F2737] hover:bg-[#273242] text-[#F7FAFC] border border-[#263143] hover:border-[#38465E] font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  View Cart & Coupons
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#718096] pt-0.5 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FFB800] shrink-0" />
                <span className="leading-tight">Protected by automated UPI / Bank Escrow Verification</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

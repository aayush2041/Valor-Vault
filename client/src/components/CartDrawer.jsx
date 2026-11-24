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
        <div className="pointer-events-auto w-full sm:w-screen max-w-md bg-[#0B0F14] border-l border-[#27313D] shadow-2xl flex flex-col text-[#F4F7FA] animate-in slide-in-from-right duration-200 h-full overflow-hidden">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#27313D] flex items-center justify-between bg-[#0B0F14] shrink-0">
            <div className="min-w-0 flex-1 pr-2">
              <h2 className="font-heading font-extrabold text-base sm:text-lg uppercase tracking-tight text-[#F4F7FA] truncate">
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
              className="text-[#718096] hover:text-[#F4F7FA] p-2 rounded-xl hover:bg-[#202936] cursor-pointer transition-colors shrink-0"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content: scrollable without horizontal overflow */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 min-w-0">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 sm:p-6 space-y-4">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#202936] text-[#98A4B5] border border-[#27313D] flex items-center justify-center">
                  <ShoppingBag className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-base text-[#F4F7FA]">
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
                        className="text-[#25D3C0] font-bold underline hover:no-underline cursor-pointer"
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
                  className="w-full py-3 bg-[#25D3C0] hover:bg-[#32E2CE] text-[#0B0F14] text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm"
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
                      className="p-3 bg-[#141A22] border border-[#27313D] rounded-xl flex gap-3 items-center text-xs min-w-0"
                    >
                      <img
                        src={img}
                        alt={product.name || product.title}
                        className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-lg border border-[#27313D] bg-[#0B0F14] shrink-0"
                        onError={(e) => {
                          e.currentTarget.src = '/shopify_assets/hero.webp';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#25D3C0] block truncate">
                          {product.category || product.category_name}
                        </span>
                        <h4 className="font-bold text-[#F4F7FA] truncate" title={product.name || product.title}>
                          {product.name || product.title}
                        </h4>
                        <div className="font-heading font-extrabold text-[#F4F7FA] text-xs mt-1">
                          ₹{itemPrice.toLocaleString('en-IN')}
                        </div>
                      </div>

                      {/* Quantity Controls & Remove */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name || product.title} from cart`}
                          className="text-[#718096] hover:text-[#F05B67] p-1 cursor-pointer transition rounded-lg hover:bg-[#202936]"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center border border-[#27313D] rounded-lg bg-[#202936] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name || product.title}`}
                            className="w-6 h-6 flex items-center justify-center hover:bg-[#273242] text-[#F4F7FA] transition cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-[#F4F7FA] font-mono select-none">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label={`Increase quantity of ${product.name || product.title}`}
                            className="w-6 h-6 flex items-center justify-center hover:bg-[#273242] text-[#F4F7FA] transition cursor-pointer"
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
            <div className="p-4 sm:p-5 border-t border-[#27313D] bg-[#0B0F14] space-y-3 sm:space-y-3.5 shrink-0 min-w-0">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-[#718096]">
                  <span>Subtotal</span>
                  <span className="font-heading font-bold text-[#F4F7FA] text-sm">
                    ₹{Number(cartTotal).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[#25D3C0] font-semibold text-[11px]">
                  <span>Instant Escrow Protection</span>
                  <span>Included</span>
                </div>
                <div className="flex justify-between items-baseline text-sm font-extrabold text-[#F4F7FA] pt-1.5 border-t border-[#27313D]">
                  <span className="uppercase text-xs font-bold text-[#F4F7FA]">Estimated Total</span>
                  <span className="font-heading text-lg sm:text-xl text-[#F4F7FA]">
                    ₹{Number(cartTotal).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-4 bg-[#25D3C0] hover:bg-[#32E2CE] text-[#0B0F14] font-extrabold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:-translate-y-[1px]"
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
                  className="w-full py-2.5 px-4 bg-[#202936] hover:bg-[#273242] text-[#F4F7FA] border border-[#27313D] hover:border-[#354252] font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  View Cart & Coupons
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#718096] pt-0.5 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-[#25D3C0] shrink-0" />
                <span className="leading-tight">Protected by automated UPI / Bank Escrow Verification</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

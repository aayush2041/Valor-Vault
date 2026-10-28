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

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#11151C] border-l border-[#2B3745] shadow-2xl flex flex-col text-[#F3F6FA] animate-in slide-in-from-right duration-200">
          
          {/* Header */}
          <div className="p-5 border-b border-[#2B3745] flex items-center justify-between bg-[#11151C]">
            <div>
              <h2 className="font-heading font-extrabold text-lg uppercase tracking-tight text-[#F3F6FA]">
                {cart.length === 0 ? 'Your Cart Is Empty' : 'Your Cart'}
              </h2>
              {cart.length > 0 && (
                <span className="text-xs text-[#8996A7] font-medium">
                  {cart.length} {cart.length === 1 ? 'item' : 'items'} in vault
                </span>
              )}
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-[#8996A7] hover:text-[#F3F6FA] p-2 rounded-lg hover:bg-[#1A1E2E] cursor-pointer transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-5">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[#1C2632] text-[#B7C2D0] border border-[#2B3745] flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-base text-[#F3F6FA]">
                    Your cart is empty
                  </h3>
                  {!currentUser && (
                    <p className="text-xs text-[#8996A7] mt-2">
                      Have an account?{' '}
                      <button
                        onClick={() => {
                          setAuthModalMode('login');
                          setAuthModalOpen(true);
                        }}
                        className="text-[#2DD4BF] font-bold underline hover:no-underline cursor-pointer"
                      >
                        Log in
                      </button>{' '}
                      to check out faster.
                    </p>
                  )}
                </div>

                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('catalog');
                  }}
                  className="w-full py-3 bg-[#F3F6FA] hover:bg-white text-[#0B0F14] text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-xs"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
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
                      className="p-3 bg-[#151C25] border border-[#2B3745] rounded-xl flex gap-3 items-center text-xs"
                    >
                      <img
                        src={img}
                        alt={product.name || product.title}
                        className="w-16 h-16 object-cover rounded-lg border border-[#2B3745] bg-[#0B0F14] shrink-0"
                        onError={(e) => {
                          e.currentTarget.src = '/shopify_assets/hero.webp';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#2DD4BF]">
                          {product.category || product.category_name}
                        </span>
                        <h4 className="font-bold text-[#F3F6FA] truncate" title={product.name || product.title}>
                          {product.name || product.title}
                        </h4>
                        <div className="font-heading font-extrabold text-[#F3F6FA] text-xs mt-1">
                          ₹{itemPrice.toLocaleString('en-IN')}
                        </div>
                      </div>

                      {/* Quantity Controls & Remove */}
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <button
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name || product.title} from cart`}
                          className="text-[#8996A7] hover:text-red-400 p-1 cursor-pointer transition"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center border border-[#282E42] rounded-lg bg-[#1C2632] overflow-hidden">
                          <button
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name || product.title}`}
                            className="w-6 h-6 flex items-center justify-center hover:bg-[#202638] text-[#F3F6FA] cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-[#F3F6FA]">
                            {quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label={`Increase quantity of ${product.name || product.title}`}
                            className="w-6 h-6 flex items-center justify-center hover:bg-[#202638] text-[#F3F6FA] cursor-pointer"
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

          {/* Footer with Subtotal and Checkout Button */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-[#2B3745] bg-[#0A0C12] space-y-4">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-[#8996A7]">
                  <span>Subtotal</span>
                  <span className="font-heading font-bold text-[#F3F6FA] text-sm">
                    ₹{Number(cartTotal).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-400 font-semibold text-[11px]">
                  <span>Instant Escrow Protection</span>
                  <span>Included</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#F3F6FA] pt-2 border-t border-[#1E2836]">
                  <span>Estimated Total</span>
                  <span className="font-heading text-base">₹{Number(cartTotal).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-4 bg-[#2DD4BF] hover:bg-[#14B8A6] text-[#0B0F14] font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:-translate-y-[1px]"
                >
                  <span>Check Out</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('cart');
                  }}
                  className="w-full py-2.5 px-4 bg-[#1C2632] hover:bg-[#202736] text-[#F3F6FA] border border-[#2B3745] hover:border-[#3D4D61] font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  View Cart & Coupons
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#8996A7] pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Protected by automated UPI / Bank Escrow Verification</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

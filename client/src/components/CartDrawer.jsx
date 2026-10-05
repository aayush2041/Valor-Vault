import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, X, Trash2, ArrowRight, ShieldCheck, Plus, Minus } from 'lucide-react';
import ProductImage from './ProductImage';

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
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#121620] border-l border-[#1E2536] shadow-2xl flex flex-col text-slate-300 animate-in slide-in-from-right duration-200">
          
          {/* Header */}
          <div className="p-5 border-b border-[#1E2536] flex items-center justify-between bg-[#0E121A]">
            <div>
              <h2 className="font-heading font-black text-lg uppercase tracking-tight text-white">
                {cart.length === 0 ? 'Your Cart Is Empty' : 'Your Vault Cart'}
              </h2>
              {cart.length > 0 && (
                <span className="text-xs text-slate-400 font-medium">
                  {cart.length} {cart.length === 1 ? 'item' : 'items'} ready for escrow checkout
                </span>
              )}
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-[#1A2232] cursor-pointer transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-5">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[#7C4DFF]/15 text-[#A78BFA] flex items-center justify-center border border-[#7C4DFF]/30">
                  <ShoppingBag className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base text-white">
                    Your cart is empty
                  </h3>
                  {!currentUser && (
                    <p className="text-xs text-slate-400 mt-2">
                      Have an account?{' '}
                      <button
                        onClick={() => {
                          setAuthModalMode('login');
                          setAuthModalOpen(true);
                        }}
                        className="text-[#A78BFA] font-bold underline hover:no-underline cursor-pointer"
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
                  className="w-full py-3 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm"
                >
                  Explore Marketplace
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
                  const img = product.image || images[0] || '';
                  const itemPrice = Number(product.price) || 0;

                  return (
                    <div
                      key={product.id}
                      className="p-3.5 bg-[#161B26] border border-[#232B3E] rounded-xl flex gap-3.5 items-center text-xs"
                    >
                      <div className="w-16 h-14 bg-[#0A0D14] rounded-lg border border-[#1E2536] overflow-hidden flex items-center justify-center shrink-0">
                        <ProductImage
                          src={img}
                          alt={product.name || product.title}
                          game={product.category || product.category_name}
                          aspectRatio="w-full h-full"
                          fit="contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#A78BFA]">
                          {product.category || product.category_name}
                        </span>
                        <h4 className="font-bold text-white truncate" title={product.name || product.title}>
                          {product.name || product.title}
                        </h4>
                        <div className="font-heading font-black text-white text-xs mt-1">
                          ₹{itemPrice.toLocaleString('en-IN')}
                        </div>
                      </div>

                      {/* Quantity Controls & Remove */}
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <button
                          onClick={() => removeFromCart(product.id)}
                          className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer transition"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center border border-[#232B3E] rounded-lg bg-[#121620] overflow-hidden">
                          <button
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            className="w-6 h-6 flex items-center justify-center hover:bg-[#1A2232] text-white cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-white">
                            {quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            className="w-6 h-6 flex items-center justify-center hover:bg-[#1A2232] text-white cursor-pointer"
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
            <div className="p-5 border-t border-[#1E2536] bg-[#0E121A] space-y-4">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-heading font-black text-white text-base">
                    ₹{Number(cartTotal).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>Escrow Protection Fee</span>
                  <span className="text-emerald-400 font-bold">FREE (0%)</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-3.5 bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white font-extrabold text-xs uppercase tracking-widest rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-lg hover:-translate-y-[1px]"
              >
                <span>Proceed to Escrow Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Protected by ValorVault Escrow Protocol</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

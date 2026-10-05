import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Check, ShieldCheck, Star, Zap, Play } from 'lucide-react';
import ProductImage from './ProductImage';

export default function ProductCard({
  product,
  onWishlistToggle,
  isWishlisted = false
}) {
  const { navigate, addToCart, setIsCartOpen } = useStore();
  const [added, setAdded] = useState(false);

  let images = [];
  try {
    images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
  } catch {
    images = [];
  }
  const coverImage = product.image || images[0] || '';

  const priceNum = Number(product.price) || 0;
  const originalPriceNum = Number(product.original_price || product.compareAtPrice) || 0;
  const isSale = originalPriceNum > priceNum;

  const isOutOfStock = Number(product.stock) <= 0 || product.status === 'out_of_stock';

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1, false);
    setAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const categoryLabel = product.category_name || product.category || 'GAMING';
  const rating = product.rating || 4.9;
  const deliveryType = product.delivery_type || 'account';

  return (
    <div
      onClick={() => navigate('product', { id: product.id })}
      className="group relative bg-[#121620] border border-[#1E2536] hover:border-[#7C4DFF]/50 rounded-2xl transition-all duration-200 ease-out hover:-translate-y-[3px] hover:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.6),0_0_24px_-4px_rgba(124,77,255,0.18)] flex flex-col cursor-pointer select-none overflow-hidden"
    >
      {/* 45-55% Card Image Container with Uncropped Display & Game Badge */}
      <div className="relative w-full aspect-[16/11] bg-[#0A0D14] overflow-hidden flex items-center justify-center border-b border-[#1A2130]">
        <ProductImage
          src={coverImage}
          alt={product.name || product.title}
          game={categoryLabel}
          aspectRatio="h-full w-full"
          fit="contain"
          showAmbientGlow={true}
          imgClassName="group-hover:scale-105 transition-transform duration-300"
        />

        {/* Top Floating Badges */}
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
          <span className="bg-[#0B0E14]/90 backdrop-blur-md text-[#A78BFA] border border-[#7C4DFF]/30 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs">
            {categoryLabel}
          </span>
          {isOutOfStock ? (
            <span className="bg-rose-500/90 text-white text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md">
              Sold Out
            </span>
          ) : isSale ? (
            <span className="bg-emerald-500/90 text-white text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md">
              SALE
            </span>
          ) : null}
        </div>

        {/* Video / Gallery indicators */}
        <div className="absolute bottom-2 left-2.5 right-2.5 z-10 flex items-center justify-between pointer-events-none">
          {product.video_url ? (
            <span className="bg-black/80 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-white/10 flex items-center gap-1 shadow-xs">
              <Play className="w-2.5 h-2.5 fill-white text-white" />
              <span>VIDEO</span>
            </span>
          ) : <span />}

          {images.length > 1 && (
            <span className="bg-black/80 backdrop-blur-xs text-slate-300 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md border border-white/10 shadow-xs">
              +{images.length}
            </span>
          )}
        </div>
      </div>

      {/* Product Information Body */}
      <div className="p-4 flex-1 flex flex-col justify-between bg-[#121620]">
        <div>
          {/* Title */}
          <h3 className="font-heading font-extrabold text-[15px] text-[#F4F4F6] group-hover:text-[#A78BFA] transition-colors line-clamp-1 leading-snug">
            {product.name || product.title}
          </h3>

          {/* Subtitle / Key Specs */}
          <p className="text-[12px] text-slate-400 mt-1 line-clamp-1 font-sans">
            {product.short_desc || product.sub_label || 'Verified digital delivery with escrow release'}
          </p>

          {/* Trust Row: Star Rating + Verified Seller */}
          <div className="flex items-center gap-2.5 mt-2.5 text-[11px] font-semibold">
            <span className="flex items-center gap-1 text-amber-400 font-bold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{rating}</span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Seller</span>
            </span>
          </div>
        </div>

        {/* Price & Action Button Footer */}
        <div className="mt-4 pt-3 border-t border-[#1E2536] flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading font-black text-[17px] text-white tracking-tight">
                ₹{priceNum.toLocaleString('en-IN')}
              </span>
              {isSale && (
                <span className="text-[11px] text-slate-500 line-through font-medium">
                  ₹{originalPriceNum.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              {deliveryType === 'code' ? 'Instant Key' : deliveryType === 'currency' ? 'Direct Topup' : 'Account Delivery'}
            </span>
          </div>

          {/* Add to Cart button */}
          {isOutOfStock ? (
            <button
              disabled
              onClick={(e) => e.stopPropagation()}
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-[#1A202E] text-slate-500 cursor-not-allowed border border-[#232B3E]"
            >
              Sold Out
            </button>
          ) : (
            <button
              onClick={handleQuickAdd}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 ease-out flex items-center gap-1.5 cursor-pointer hover:-translate-y-[1px] ${
                added
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#1E2436] hover:bg-[#7C4DFF] text-white border border-[#2B354D] hover:border-[#7C4DFF]'
              }`}
              title="Add to Cart"
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

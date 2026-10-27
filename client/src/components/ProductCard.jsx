import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Check, ShieldCheck, Play, Heart, Star } from 'lucide-react';
import { getOptimizedImageUrl } from '../utils/mediaUtils';

export default function ProductCard({
  product,
  onWishlistToggle,
  isWishlisted: propIsWishlisted
}) {
  const { navigate, addToCart, setIsCartOpen, toggleWishlist, isWishlisted: contextIsWishlisted } = useStore();
  const [added, setAdded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  if (!product) return null;

  const isFavorited = propIsWishlisted !== undefined 
    ? propIsWishlisted 
    : (contextIsWishlisted ? contextIsWishlisted(product.id) : false);

  let images = [];
  try {
    images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images || [];
  } catch {
    images = [];
  }
  const rawCoverImage = product.cover_image || product.image || images[0] || '/shopify_assets/hero.webp';
  const optimizedCoverImage = getOptimizedImageUrl(rawCoverImage, { width: 640, quality: 80, format: 'webp' });

  const priceNum = Number(product.price) || 0;
  const originalPriceNum = Number(product.original_price || product.compareAtPrice) || 0;
  const isSale = originalPriceNum > priceNum;
  const discountPercent = isSale 
    ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100) 
    : (product.discount_percent || 0);

  const stockNum = Number(product.stock ?? 1);
  const isOutOfStock = stockNum <= 0 || product.status === 'out_of_stock';
  const isLowStock = !isOutOfStock && stockNum <= 3;

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1, false);
    setAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleHeartClick = (e) => {
    e.stopPropagation();
    if (onWishlistToggle) {
      onWishlistToggle(product);
    } else if (toggleWishlist) {
      toggleWishlist(product);
    }
  };

  const categoryLabel = product.category_name || product.category || 'GAMING';

  return (
    <div
      onClick={() => navigate('product', { id: product.id })}
      className="group relative bg-[#12151F] border border-[#222738] hover:border-[#7C4DFF]/60 rounded-2xl transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_12px_30px_-8px_rgba(0,0,0,0.5)] flex flex-col cursor-pointer select-none overflow-hidden"
    >
      {/* Product Image Container with Enforced 16:10 Ratio & Skeleton Loader to prevent CLS */}
      <div className="relative w-full aspect-[16/10] bg-[#090A0F] overflow-hidden flex items-center justify-center">
        {/* Shimmer skeleton before image resolves */}
        {!imgLoaded && (
          <div className="absolute inset-0 bg-[#161B29] animate-pulse flex items-center justify-center">
            <span className="w-8 h-8 rounded-full border-2 border-[#7C4DFF]/30 border-t-[#7C4DFF] animate-spin" />
          </div>
        )}

        <img
          src={optimizedCoverImage}
          alt={product.name || product.title}
          width={640}
          height={400}
          className={`w-full h-full object-cover transition-all duration-300 ease-out group-hover:scale-105 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          } ${isOutOfStock ? 'opacity-50 grayscale' : ''}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          onError={(e) => {
            setImgLoaded(true);
            e.currentTarget.src = '/shopify_assets/hero.webp';
          }}
        />

        {/* Top Left Badges: SALE, DISCOUNT, OUT OF STOCK */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap items-center gap-1.5 pointer-events-none">
          {isOutOfStock ? (
            <span className="bg-rose-600/90 text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs border border-rose-500/50">
              Sold Out
            </span>
          ) : isSale ? (
            <span className="bg-[#090A0F]/90 backdrop-blur-xs text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs border border-[#262C3F] flex items-center gap-1">
              <span>SALE</span>
              {discountPercent > 0 && <span className="text-[#A78BFA]">-{discountPercent}%</span>}
            </span>
          ) : isLowStock ? (
            <span className="bg-amber-500/90 text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs border border-amber-400/50">
              Only {stockNum} Left
            </span>
          ) : (
            <span className="bg-[#090A0F]/85 backdrop-blur-xs text-[#F8FAFC] text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border border-[#262C3F]">
              VERIFIED
            </span>
          )}
        </div>

        {/* Top Right: Wishlist Heart Button */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <button
            onClick={handleHeartClick}
            aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-150 cursor-pointer shadow-xs ${
              isFavorited
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                : 'bg-[#090A0F]/80 hover:bg-[#090A0F] text-slate-400 hover:text-rose-400 border border-[#262C3F]'
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-transform ${
                isFavorited ? 'fill-rose-500 scale-110' : ''
              }`}
            />
          </button>
        </div>

        {/* Bottom Left / Right Indicators */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between pointer-events-none">
          {product.video_url ? (
            <span className="bg-[#090A0F]/85 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-md border border-white/20 flex items-center gap-1 shadow-xs">
              <Play className="w-2.5 h-2.5 fill-white text-white" />
              <span>VIDEO</span>
            </span>
          ) : (
            <span className="bg-[#090A0F]/85 backdrop-blur-xs text-emerald-400 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border border-emerald-500/30 flex items-center gap-1 shadow-2xs">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>Escrow Audited</span>
            </span>
          )}

          {images.length > 1 && (
            <span className="bg-[#090A0F]/85 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-[#262C3F] shadow-xs">
              +{images.length}
            </span>
          )}
        </div>
      </div>

      {/* Product Details Section */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Rating Row */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#A78BFA] truncate">
              {categoryLabel}
            </span>
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400 shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>4.9</span>
            </div>
          </div>

          {/* Product Name */}
          <h3 className="font-heading font-bold text-[14px] sm:text-[15px] text-[#F8FAFC] group-hover:text-[#A78BFA] transition-colors line-clamp-2 leading-snug">
            {product.name || product.title}
          </h3>

          {/* Metadata subtitle */}
          <p className="text-[12px] text-[#94A3B8] mt-1.5 line-clamp-1">
            {product.short_desc || product.rank || 'Instant escrow-verified digital asset'}
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-3.5 pt-3 border-t border-[#1E2335] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading font-extrabold text-[16px] sm:text-[17px] text-[#F8FAFC]">
              ₹{priceNum.toLocaleString('en-IN')}
            </span>
            {isSale && (
              <span className="text-[12px] text-[#64748B] line-through font-medium">
                ₹{originalPriceNum.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          {isOutOfStock ? (
            <button
              disabled
              onClick={(e) => e.stopPropagation()}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#181C2A] text-slate-500 cursor-not-allowed border border-[#222738]"
              title="Sold Out"
              aria-label={`${product.name || product.title} is currently sold out`}
            >
              Sold Out
            </button>
          ) : (
            <button
              onClick={handleQuickAdd}
              aria-label={added ? `Added ${product.name || product.title} to cart` : `Add ${product.name || product.title} to cart`}
              className={`px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all duration-150 ease-out flex items-center gap-1.5 cursor-pointer hover:-translate-y-[1px] min-h-[36px] ${
                added
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-[#7C4DFF]/15 hover:bg-[#7C4DFF] text-[#A78BFA] hover:text-white border border-[#7C4DFF]/30'
              }`}
              title="Add to Cart"
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Added</span>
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

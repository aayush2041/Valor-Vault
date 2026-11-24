import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Check, ShieldCheck, Play, Heart, Star, Zap } from 'lucide-react';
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
      className="group relative bg-[#141A22] border border-[#27313D] hover:border-[#25D3C0]/40 rounded-2xl transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_12px_30px_-6px_rgba(0,0,0,0.5)] flex flex-col cursor-pointer select-none overflow-hidden"
    >
      {/* Product Image Container with Enforced 16:10 Ratio & Skeleton Loader */}
      <div className="relative w-full aspect-[16/10] bg-[#0B0F14] overflow-hidden flex items-center justify-center">
        {/* Shimmer skeleton before image resolves */}
        {!imgLoaded && (
          <div className="absolute inset-0 bg-[#141A22] animate-pulse flex items-center justify-center">
            <span className="w-8 h-8 rounded-full border-2 border-[#27313D] border-t-[#25D3C0] animate-spin" />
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

        {/* Top Left: Instant Delivery Badge */}
        <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-[#0B0F14]/90 text-[#25D3C0] border border-[#25D3C0]/35 backdrop-blur-md shadow-xs">
            <Zap className="w-3 h-3 fill-[#25D3C0]" />
            <span>Instant Vault</span>
          </span>
        </div>

        {/* Top Right: Wishlist Heart Button */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <button
            onClick={handleHeartClick}
            aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-150 cursor-pointer shadow-xs ${
              isFavorited
                ? 'bg-[#F05B67]/20 text-[#F05B67] border border-[#F05B67]/40'
                : 'bg-[#0B0F14]/85 hover:bg-[#0B0F14] text-[#718096] hover:text-[#F05B67] border border-[#27313D]'
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-transform ${
                isFavorited ? 'fill-[#F05B67] scale-110' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Product Details Section */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Status & Rating Row */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#718096] truncate">
                {categoryLabel}
              </span>
              {isOutOfStock ? (
                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#F05B67]/10 text-[#F05B67] border border-[#F05B67]/20">
                  Sold Out
                </span>
              ) : isSale && discountPercent > 0 ? (
                <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#25D3C0]/10 text-[#25D3C0] border border-[#25D3C0]/20">
                  -{discountPercent}%
                </span>
              ) : isLowStock ? (
                <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {stockNum} Left
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400 shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>4.9</span>
            </div>
          </div>

          {/* Product Name */}
          <h3 className="font-heading font-bold text-[14px] sm:text-[15px] text-[#F4F7FA] group-hover:text-[#25D3C0] transition-colors line-clamp-2 leading-snug">
            {product.name || product.title}
          </h3>

          {/* Metadata subtitle */}
          <p className="text-[12px] text-[#718096] mt-1.5 line-clamp-1">
            {product.short_desc || product.rank || 'Instant escrow-verified digital asset'}
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-3.5 pt-3 border-t border-[#27313D] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading font-extrabold text-[16px] sm:text-[17px] text-[#F4F7FA]">
              ₹{priceNum.toLocaleString('en-IN')}
            </span>
            {isSale && (
              <span className="text-[12px] text-[#718096] line-through font-medium">
                ₹{originalPriceNum.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          {isOutOfStock ? (
            <button
              disabled
              onClick={(e) => e.stopPropagation()}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#202936] text-[#718096] cursor-not-allowed border border-[#27313D]"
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
                  ? 'bg-[#25D3C0] text-[#0B0F14] font-extrabold shadow-xs'
                  : 'bg-[#202936] hover:bg-[#273242] text-[#F4F7FA] hover:text-white border border-[#27313D] hover:border-[#354252]'
              }`}
              title="Add to Cart"
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0B0F14]" />
                  <span className="hidden sm:inline text-[#0B0F14]">Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5 text-[#25D3C0]" />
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

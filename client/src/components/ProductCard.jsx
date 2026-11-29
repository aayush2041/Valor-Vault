import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Check, ShieldCheck, Heart, Star, Zap } from 'lucide-react';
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
      className="group relative bg-[#171D2A] border border-[#263143] hover:border-[#FFB800] rounded-xl transition-colors duration-150 flex flex-col cursor-pointer select-none overflow-hidden"
    >
      {/* Product Image Container with Enforced 16:10 Ratio & Skeleton Loader */}
      <div className="relative w-full aspect-[16/10] bg-[#10141D] overflow-hidden flex items-center justify-center">
        {/* Shimmer skeleton before image resolves */}
        {!imgLoaded && (
          <div className="absolute inset-0 bg-[#1F2737] animate-pulse flex items-center justify-center">
            <span className="w-8 h-8 rounded-full border-2 border-[#263143] border-t-[#FFB800] animate-spin" />
          </div>
        )}

        <img
          src={optimizedCoverImage}
          alt={product.name || product.title}
          width={640}
          height={400}
          className={`w-full h-full object-cover transition-opacity duration-200 ${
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

        {/* Top Left: Eldorado Instant Delivery Tag */}
        <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#10141D]/90 text-[#10B981] border border-[#263143] shadow-xs">
            <Zap className="w-3 h-3 text-[#10B981] fill-[#10B981]" />
            <span>Instant</span>
          </span>
        </div>

        {/* Top Right: Wishlist Heart Button */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <button
            onClick={handleHeartClick}
            aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors duration-150 cursor-pointer shadow-xs ${
              isFavorited
                ? 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40'
                : 'bg-[#10141D]/85 hover:bg-[#10141D] text-[#64748B] hover:text-[#EF4444] border border-[#263143]'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                isFavorited ? 'fill-[#EF4444]' : ''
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
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] truncate">
                {categoryLabel}
              </span>
              {isOutOfStock ? (
                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20">
                  Sold Out
                </span>
              ) : isSale && discountPercent > 0 ? (
                <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#FFB800]/10 text-[#FFB800] border border-[#FFB800]/20">
                  -{discountPercent}%
                </span>
              ) : isLowStock ? (
                <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {stockNum} Left
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#FFB800] shrink-0">
              <Star className="w-3 h-3 fill-[#FFB800] text-[#FFB800]" />
              <span>4.9</span>
            </div>
          </div>

          {/* Product Name */}
          <h3 className="font-heading font-bold text-[14px] sm:text-[15px] text-[#F7FAFC] group-hover:text-[#FFB800] transition-colors line-clamp-2 leading-snug">
            {product.name || product.title}
          </h3>

          {/* TradeShield protection guarantee tag */}
          <div className="flex items-center gap-1 text-[11px] text-[#10B981] mt-1.5 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            <span className="truncate">TradeShield™ Escrow Protected</span>
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-3.5 pt-3 border-t border-[#263143] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading font-extrabold text-[17px] text-[#FFB800] font-mono tabular-nums">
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
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1F2737] text-[#64748B] cursor-not-allowed border border-[#263143]"
              title="Sold Out"
              aria-label={`${product.name || product.title} is currently sold out`}
            >
              Sold Out
            </button>
          ) : (
            <button
              onClick={handleQuickAdd}
              aria-label={added ? `Added ${product.name || product.title} to cart` : `Add ${product.name || product.title} to cart`}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors duration-150 flex items-center gap-1.5 cursor-pointer min-h-[34px] ${
                added
                  ? 'bg-[#10B981] text-[#10141D]'
                  : 'bg-[#1F2737] hover:bg-[#FFB800] text-[#F7FAFC] hover:text-[#10141D] border border-[#263143] hover:border-[#FFB800]'
              }`}
              title="Add to Cart"
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#10141D]" />
                  <span className="text-[#10141D]">Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5 text-[#FFB800] group-hover:text-[#10141D]" />
                  <span>Buy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

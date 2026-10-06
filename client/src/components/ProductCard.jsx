import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Check, ShieldCheck, Play, Heart, Star } from 'lucide-react';

export default function ProductCard({
  product,
  onWishlistToggle,
  isWishlisted: propIsWishlisted
}) {
  const { navigate, addToCart, setIsCartOpen, toggleWishlist, isWishlisted: contextIsWishlisted } = useStore();
  const [added, setAdded] = useState(false);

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
  const coverImage = product.cover_image || product.image || images[0] || '/shopify_assets/hero.png';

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
      className="group relative bg-white border border-[#E4E4E7] hover:border-[#7C4DFF]/50 rounded-2xl transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.06)] flex flex-col cursor-pointer select-none overflow-hidden"
    >
      {/* Product Image Container */}
      <div className="relative w-full aspect-[16/10] bg-neutral-100 overflow-hidden flex items-center justify-center">
        <img
          src={coverImage}
          alt={product.name || product.title}
          className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 ${
            isOutOfStock ? 'opacity-65 grayscale-[30%]' : ''
          }`}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = '/shopify_assets/hero.png';
          }}
        />

        {/* Top Left Badges: SALE, DISCOUNT, OUT OF STOCK */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap items-center gap-1.5">
          {isOutOfStock ? (
            <span className="bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs">
              Sold Out
            </span>
          ) : isSale ? (
            <span className="bg-[#09090B] text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
              <span>SALE</span>
              {discountPercent > 0 && <span className="text-[#8B5CF6]">-{discountPercent}%</span>}
            </span>
          ) : isLowStock ? (
            <span className="bg-amber-500 text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs">
              Only {stockNum} Left
            </span>
          ) : (
            <span className="bg-white/95 backdrop-blur-xs text-[#09090B] text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border border-[#E4E4E7]">
              HOT
            </span>
          )}
        </div>

        {/* Top Right: Wishlist Heart Button */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <button
            onClick={handleHeartClick}
            aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-150 cursor-pointer shadow-xs ${
              isFavorited
                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                : 'bg-white/90 hover:bg-white text-zinc-500 hover:text-rose-600 border border-[#E4E4E7]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 transition-transform ${
                isFavorited ? 'fill-rose-600 scale-110' : ''
              }`}
            />
          </button>
        </div>

        {/* Bottom Left / Right Indicators */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between pointer-events-none">
          {product.video_url ? (
            <span className="bg-black/75 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-md border border-white/20 flex items-center gap-1 shadow-xs">
              <Play className="w-2.5 h-2.5 fill-white text-white" />
              <span>VIDEO</span>
            </span>
          ) : (
            <span className="bg-white/95 backdrop-blur-xs text-emerald-700 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border border-emerald-200/80 flex items-center gap-1 shadow-2xs">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>Verified</span>
            </span>
          )}

          {images.length > 1 && (
            <span className="bg-black/75 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-white/20 shadow-xs">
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
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#7C4DFF] truncate">
              {categoryLabel}
            </span>
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600 shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>4.9</span>
            </div>
          </div>

          {/* Product Name */}
          <h3 className="font-heading font-bold text-[15px] text-[#09090B] group-hover:text-[#7C4DFF] transition-colors line-clamp-1 leading-snug">
            {product.name || product.title}
          </h3>

          {/* Metadata subtitle */}
          <p className="text-[12px] text-[#71717A] mt-1 line-clamp-1">
            {product.short_desc || product.rank || 'Instant escrow-verified digital asset'}
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-3.5 pt-3 border-t border-[#F4F4F5] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading font-extrabold text-[17px] text-[#09090B]">
              ₹{priceNum.toLocaleString('en-IN')}
            </span>
            {isSale && (
              <span className="text-[12px] text-[#A1A1AA] line-through font-medium">
                ₹{originalPriceNum.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          {isOutOfStock ? (
            <button
              disabled
              onClick={(e) => e.stopPropagation()}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-100 text-neutral-400 cursor-not-allowed border border-neutral-200"
              title="Sold Out"
              aria-label={`${product.name || product.title} is currently sold out`}
            >
              Sold Out
            </button>
          ) : (
            <button
              onClick={handleQuickAdd}
              aria-label={added ? `Added ${product.name || product.title} to cart` : `Add ${product.name || product.title} to cart`}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 ease-out flex items-center gap-1.5 cursor-pointer hover:-translate-y-[1px] ${
                added
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-[#F1ECFF] hover:bg-[#7C4DFF] text-[#7C4DFF] hover:text-white'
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

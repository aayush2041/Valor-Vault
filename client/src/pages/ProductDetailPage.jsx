import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import {
  ShieldCheck,
  Zap,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  XCircle,
  AlertTriangle,
  Play,
  Video,
  Film,
  Image as ImageIcon,
  X,
  ZoomIn,
  ZoomOut,
  ExternalLink,
  Heart,
  Check,
  Star,
  Sparkles,
  BadgeCheck,
  HelpCircle,
  Gift,
  Headphones
} from 'lucide-react';
import { getYouTubeEmbedUrl, isDirectVideoUrl, parseProductImages, getYouTubeThumbnailUrl, getOptimizedImageUrl } from '../utils/mediaUtils';
import { WARRANTY_OPTIONS, getWarrantyFee } from '../utils/warranty';
import ProductDescriptionRenderer from '../components/ProductDescriptionRenderer';
import ProductImageGallery from '../components/ProductImageGallery';

/**
 * Intelligent presentation helper to format raw product descriptions / uppercase text
 * into clean, readable feature highlights without hardcoding values.
 */
function cleanFeatureText(str) {
  if (!str || typeof str !== 'string') return '';
  let s = str
    .replace(/^#+\s*/, '') // Remove markdown heading hashes
    .replace(/^[-•*+–—\s]+/, '') // Remove bullet symbols
    .replace(/\*\*(.*?)\*\*/g, '$1') // Strip bold asterisks
    .replace(/\*(.*?)\*/g, '$1') // Strip italic asterisks
    .replace(/__(.*?)__/g, '$1') // Strip bold underscores
    .replace(/_(.*?)_/g, '$1') // Strip italic underscores
    .trim();
  s = s.replace(/\s*[-–—]\s*/g, ' — ');
  
  // If the string is primarily UPPERCASE, convert to neat Title Case while preserving key acronyms
  if (s === s.toUpperCase() && s.length > 3 && /[A-Z]/.test(s)) {
    s = s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
    s = s.replace(/\bXsuit\b/g, 'XSuit')
         .replace(/\bMax\b/g, 'MAX')
         .replace(/\bMmr\b/g, 'MMR')
         .replace(/\bVp\b/g, 'VP')
         .replace(/\bUc\b/g, 'UC')
         .replace(/\bM416\b/gi, 'M416')
         .replace(/\bAkm\b/gi, 'AKM')
         .replace(/\bMsg\b/gi, 'Message')
         .replace(/\bUpi\b/gi, 'UPI')
         .replace(/\bId\b/gi, 'ID');
  }
  return s;
}

function extractHighlights(description, shortDesc, specs) {
  const items = [];
  const descText = (description || '').trim();

  // 1. If description has line breaks
  if (descText) {
    const rawLines = descText
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l && !l.match(/^#+\s/)) // Filter out heading lines like "### Account Highlights"
      .map(cleanFeatureText)
      .filter(Boolean);

    if (rawLines.length >= 2) {
      return rawLines.slice(0, 8);
    }
  }

  // 2. If pipe separated
  if (descText.includes('|')) {
    const parts = descText.split('|').map(p => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return parts.map(cleanFeatureText).slice(0, 8);
    }
  }

  // 3. If short_desc has multiple points
  if (shortDesc && (shortDesc.includes('|') || shortDesc.includes('•'))) {
    const parts = shortDesc.split(/\||•/).map(p => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return parts.map(cleanFeatureText).slice(0, 8);
    }
  }

  // 4. If description has multiple sentences
  if (descText) {
    const cleanSentences = descText
      .replace(/^#+.*$/gm, '')
      .match(/[^.!?]+[.!?]+/g);
    if (cleanSentences && cleanSentences.length >= 2) {
      return cleanSentences.map(s => cleanFeatureText(s.trim())).filter(Boolean).slice(0, 6);
    }
  }

  // 5. Fallback: combine short_desc and specs items
  if (shortDesc) items.push(cleanFeatureText(shortDesc));
  if (specs && typeof specs === 'object') {
    Object.entries(specs).slice(0, 4).forEach(([k, v]) => {
      if (v) items.push(`${k}: ${v}`);
    });
  }

  if (items.length === 0 && descText) {
    items.push(cleanFeatureText(descText));
  }

  return items.slice(0, 6);
}

export default function ProductDetailPage() {
  const { currentRoute, navigate, addToCart, setIsCartOpen, requireAuth, toggleWishlist, isWishlisted, currentUser } = useStore();
  const productIdOrSlug = currentRoute.params?.id || '1';

  // Core Product State
  const [product, setProduct] = useState(null);
  const [productError, setProductError] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Gallery & Media State
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeMediaType, setActiveMediaType] = useState('image'); // 'image' | 'video'
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  // Shopping & Tabs State
  const [quantity, setQuantity] = useState(1);
  const [selectedWarranty, setSelectedWarranty] = useState('10_days');
  const [showWarrantyInfo, setShowWarrantyInfo] = useState(false);
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'specs' | 'reviews'

  // Reviews State
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewName, setNewReviewName] = useState(currentUser?.name || '');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Mobile Sticky Bar Trigger Ref
  const mainCtaRef = useRef(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Safe image array derivation
  const rawImages = product ? parseProductImages(product.images) : [];
  let orderedImages = [...rawImages];
  if (product?.cover_image) {
    if (orderedImages.includes(product.cover_image)) {
      orderedImages = [product.cover_image, ...orderedImages.filter(img => img !== product.cover_image)];
    } else {
      orderedImages = [product.cover_image, ...orderedImages];
    }
  }
  const images = orderedImages.length > 0
    ? orderedImages
    : (product
        ? [product.cover_image || product.image || '/shopify_assets/hero.webp']
        : ['/shopify_assets/hero.webp']);
  const imagesCount = images.length;

  // 1. Authoritative Backend Data loading
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setProductError(null);
        const res = await api.getProductByIdOrSlug(productIdOrSlug);
        if (res && res.success && res.product) {
          setProduct(res.product);
          setSelectedImage(0);
          setActiveMediaType('image');
          setQuantity(1);
          setSelectedWarranty('10_days');
          setShowWarrantyInfo(false);

          // Related products
          if (res.product.related && Array.isArray(res.product.related) && res.product.related.length > 0) {
            setRelatedProducts(res.product.related.slice(0, 4));
          } else {
            const allRes = await api.getProducts();
            const items = allRes?.products || (Array.isArray(allRes) ? allRes : []);
            setRelatedProducts(items.filter(p => String(p.id) !== String(res.product.id)).slice(0, 4));
          }
        } else {
          setProduct(null);
          setProductError(res?.error || 'Product listing not found or is currently inactive.');
        }
      } catch (err) {
        console.error('Failed to load product:', err);
        setProduct(null);
        setProductError('Unable to load product listing. Please check your connection and try again.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [productIdOrSlug]);

  // 2. Load Reviews for current product
  useEffect(() => {
    if (!product?.id) return;
    async function loadReviews() {
      try {
        setReviewsLoading(true);
        const res = await api.getReviews(product.id);
        if (res && res.success && Array.isArray(res.reviews)) {
          setReviews(res.reviews);
        } else {
          setReviews([]);
        }
      } catch {
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    }
    loadReviews();
  }, [product?.id]);

  // 3. Dynamic Product SEO & Schema.org JSON-LD
  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} — Buy Verified Account | ValorVault`;

    const scriptId = 'product-jsonld-schema';
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const schema = {
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: product.name,
      description: product.description || product.short_desc || `Buy verified ${product.name} on ValorVault with instant digital delivery.`,
      sku: product.sku || `VV-PROD-${product.id}`,
      brand: {
        '@type': 'Brand',
        name: 'ValorVault'
      },
      offers: {
        '@type': 'Offer',
        url: window.location.href,
        priceCurrency: 'INR',
        price: Number(product.price) || 0,
        priceValidUntil: '2028-12-31',
        availability: (Number(product.stock) > 0 && product.status !== 'out_of_stock')
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        seller: {
          '@type': 'Organization',
          name: 'ValorVault'
        }
      }
    };

    if (reviews.length > 0) {
      const avgRating = (reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1);
      schema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: avgRating,
        reviewCount: reviews.length
      };
    }

    script.textContent = JSON.stringify(schema);
    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [product, reviews]);

  // 4. Intersection Observer for Mobile Sticky Purchase Bar
  useEffect(() => {
    const el = mainCtaRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar only when user has scrolled past the main purchase buttons
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [product]);

// Review Submission
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newReviewComment.trim() || !product?.id) return;
    try {
      setSubmittingReview(true);
      const res = await api.createReview({
        product_id: product.id,
        user_id: currentUser?.id || null,
        customer_name: newReviewName.trim() || currentUser?.name || 'Verified Buyer',
        rating: newReviewRating,
        comment: newReviewComment.trim()
      });
      if (res && res.success) {
        setReviewSubmitted(true);
        setNewReviewComment('');
        const updated = await api.getReviews(product.id);
        if (updated && updated.success && Array.isArray(updated.reviews)) {
          setReviews(updated.reviews);
        }
      }
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  // --- CONDITIONAL EARLY RETURNS ---
  if (loading) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="w-9 h-9 border-2 border-[#FAFAFA] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs font-semibold text-[#64666A]">Loading verified account details...</p>
      </div>
    );
  }

  if (!product || productError) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="max-w-md mx-auto bg-[#101013] border border-[#232326] rounded-2xl p-8 sm:p-12 shadow-xs space-y-4">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="font-heading font-extrabold text-xl uppercase tracking-tight text-[#FAFAFA]">
            Listing Unavailable
          </h2>
          <p className="text-xs text-[#9D9DA8] leading-relaxed">
            {productError || 'This gaming product listing could not be found, has been unlisted, or is temporarily undergoing maintenance.'}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate('catalog')}
              className="w-full sm:w-auto px-6 py-3 bg-[#FAFAFA] hover:bg-white text-[#09090B] font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              Browse Catalog
            </button>
            <button
              onClick={() => navigate('home')}
              className="w-full sm:w-auto px-6 py-3 bg-[#17171B] hover:bg-[#17171B] text-[#FAFAFA] border border-[#232326] font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Derived properties
  const hasVideo = Boolean(product.video_url?.trim());
  const ytEmbedUrl = hasVideo ? getYouTubeEmbedUrl(product.video_url) : null;
  const isDirectVideo = hasVideo ? isDirectVideoUrl(product.video_url) : false;
  const ytThumb = hasVideo ? getYouTubeThumbnailUrl(product.video_url) : null;

  const priceNum = Number(product.price) || 0;
  const originalPriceNum = Number(product.original_price || product.compareAtPrice) || 0;
  const isSale = originalPriceNum > priceNum;
  const discountPercent = isSale
    ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100)
    : (product.discount_percent || 0);

  const stockNum = Number(product.stock ?? 1);
  const isOutOfStock = stockNum <= 0 || product.status === 'out_of_stock';
  const isLowStock = !isOutOfStock && stockNum <= 3;

  let parsedSpecs = {};
  try {
    parsedSpecs = typeof product.specs === 'string' ? JSON.parse(product.specs) : (product.specs || {});
  } catch {
    parsedSpecs = {};
  }

  let parsedWhatsIncluded = [];
  try {
    parsedWhatsIncluded = typeof product.whats_included === 'string' ? JSON.parse(product.whats_included) : (product.whats_included || []);
  } catch {
    parsedWhatsIncluded = [];
  }

  const isFavorited = isWishlisted ? isWishlisted(product.id) : false;
  
  let directHighlights = [];
  if (Array.isArray(product.highlights) && product.highlights.length > 0) {
    directHighlights = product.highlights;
  } else if (Array.isArray(product.features) && product.features.length > 0) {
    directHighlights = product.features;
  } else if (typeof product.features === 'string' && product.features.startsWith('[')) {
    try { directHighlights = JSON.parse(product.features); } catch { directHighlights = []; }
  }
  const highlights = directHighlights && directHighlights.length > 0
    ? directHighlights
    : extractHighlights(product.description, product.short_desc, parsedSpecs);

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
    : '4.9';

  const categoryLabel = product.category_name || product.category || 'GAMING';
  const warrantyFee = getWarrantyFee(selectedWarranty);
  const unitPriceWithWarranty = priceNum + warrantyFee;

  // Purchase Handlers
  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, false, selectedWarranty);
    setIsCartOpen(true);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, false, selectedWarranty);
    requireAuth(() => {
      navigate('checkout');
    });
  };

  return (
    <div className="w-full bg-[#09090B] text-[#9D9DA8] min-h-screen">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 lg:py-10 pb-28 sm:pb-16">
        
        {/* ========================================================= */}
        {/* 1. BREADCRUMB NAVIGATION                                 */}
        {/* ========================================================= */}
        <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8">
          <ol className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#64666A] uppercase tracking-wider font-semibold">
            <li>
              <button
                onClick={() => navigate('home')}
                className="hover:text-[#FAFAFA] transition-colors cursor-pointer"
              >
                Home
              </button>
            </li>
            <li aria-hidden="true" className="text-[#64666A]">/</li>
            <li>
              <button
                onClick={() => navigate('games')}
                className="hover:text-[#FAFAFA] transition-colors cursor-pointer"
              >
                Games
              </button>
            </li>
            <li aria-hidden="true" className="text-[#64666A]">/</li>
            <li>
              <button
                onClick={() => navigate('games', { category: product.category_id || 'all' })}
                className="hover:text-[#FAFAFA] transition-colors cursor-pointer font-bold text-[#9D9DA8]"
              >
                {categoryLabel}
              </button>
            </li>
            <li aria-hidden="true" className="text-[#64666A]">/</li>
            <li className="font-bold text-[#FAFAFA] truncate max-w-[200px] sm:max-w-md" aria-current="page">
              {product.title || product.name}
            </li>
          </ol>
        </nav>

        {/* ========================================================= */}
        {/* 2. BALANCED TWO-COLUMN PRODUCT HERO (50% / 50%)           */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          {/* ------------------------------------------------------- */}
          {/* LEFT COLUMN: PRODUCT GALLERY & ESCROW GUARANTEE (Cols 6) */}
          {/* ------------------------------------------------------- */}
          <div className="lg:col-span-6">
            <ProductImageGallery
              product={product}
              images={images}
              hasVideo={hasVideo}
              ytEmbedUrl={ytEmbedUrl}
              isDirectVideo={isDirectVideo}
              ytThumb={ytThumb}
              selectedImage={selectedImage}
              setSelectedImage={setSelectedImage}
              activeMediaType={activeMediaType}
              setActiveMediaType={setActiveMediaType}
            />
          </div>

          {/* ------------------------------------------------------- */}
          {/* RIGHT COLUMN: PRODUCT INFORMATION & PURCHASE (Cols 6)   */}
          {/* ------------------------------------------------------- */}
          <div className="lg:col-span-6 flex flex-col justify-start space-y-4">
            
            {/* Category Badge & Status Indicator */}
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#9D9DA8] bg-[#17171B] px-2.5 py-1 rounded-md border border-[#232326]">
                {categoryLabel}
              </span>
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-500/25 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                Verified Escrow
              </span>
              {isOutOfStock ? (
                <span className="text-[11px] font-bold text-rose-400 bg-rose-950/40 px-2.5 py-1 rounded-md border border-rose-500/30 flex items-center gap-1">
                  <XCircle className="w-3 h-3" />
                  Sold Out
                </span>
              ) : isLowStock ? (
                <span className="text-[11px] font-bold text-amber-400 bg-amber-950/40 px-2.5 py-1 rounded-md border border-amber-500/30 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Only {stockNum} Left
                </span>
              ) : (
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-500/30 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  In Stock
                </span>
              )}
            </div>

            {/* Product Title - Refined typography and comfortable line-height */}
            <div>
              <h1 className="font-heading font-bold text-lg sm:text-xl lg:text-[22px] text-[#FAFAFA] leading-snug tracking-normal">
                {product.title || product.name}
              </h1>
              
              {/* Star Rating & Reviews Summary */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-xs text-[#FAFAFA]">{averageRating}</span>
                <span className="text-xs text-[#64666A]">•</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="text-xs font-semibold text-[#9D9DA8] hover:text-[#FAFAFA] hover:underline cursor-pointer"
                >
                  {reviews.length > 0 ? `${reviews.length} Verified Reviews` : 'Verified Buyer Protection'}
                </button>
              </div>
            </div>

            {/* Price Block - Clean, prominent, restrained */}
            <div className="flex items-baseline flex-wrap gap-2.5 py-2.5 border-y border-[#232326]">
              <span className="font-heading font-extrabold text-2xl sm:text-3xl text-[#FAFAFA] tracking-tight">
                ₹{priceNum.toLocaleString('en-IN')}
              </span>
              {isSale && (
                <span className="text-sm sm:text-base text-[#64666A] line-through font-normal">
                  ₹{originalPriceNum.toLocaleString('en-IN')}
                </span>
              )}
              {isSale && discountPercent > 0 && (
                <span className="text-xs font-bold uppercase tracking-wider bg-emerald-500/10 text-[#E3AF35] border border-emerald-500/20 px-2 py-0.5 rounded-md">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            {/* Clean Feature Highlights (Top 3-4 bullet points) */}
            {highlights.length > 0 && (
              <div className="bg-[#101013] border border-[#232326] rounded-xl p-3 sm:p-3.5 space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64666A] flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#9D9DA8]" />
                  Key Account Highlights
                </span>
                <ul className="space-y-1 text-xs text-[#9D9DA8]">
                  {highlights.slice(0, 4).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E3AF35] mt-1.5 shrink-0" />
                      <span className="font-medium text-[#9D9DA8] leading-relaxed">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Purchase Controls & Quantity Selector - Unified & Cohesive */}
            <div ref={mainCtaRef} className="space-y-3 pt-1">
              {isOutOfStock ? (
                <button
                  disabled
                  className="w-full py-3.5 bg-[#17171B] text-slate-500 border border-[#232326] font-bold text-xs uppercase tracking-widest rounded-xl cursor-not-allowed flex items-center justify-center gap-2 select-none"
                >
                  <XCircle className="w-4 h-4 text-slate-500" />
                  <span>Item Currently Out of Stock</span>
                </button>
              ) : (
                <>
                  {/* Row 1: Quantity Stepper + Add to Cart + Wishlist */}
                  <div className="flex items-center gap-2.5">
                    {/* Quantity Stepper */}
                    <div className="inline-flex items-center border border-[#232326] rounded-xl bg-[#101013] overflow-hidden shrink-0 h-11">
                      <button
                        type="button"
                        disabled={quantity <= 1}
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        aria-label="Decrease quantity"
                        className="w-9 h-full flex items-center justify-center hover:bg-[#17171B] text-[#FAFAFA] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-[#FAFAFA]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= stockNum}
                        onClick={() => setQuantity(quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-full flex items-center justify-center hover:bg-[#17171B] text-[#FAFAFA] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="flex-1 h-11 px-4 bg-[#17171B] hover:bg-[#17171B] text-[#FAFAFA] border border-[#232326] hover:border-[#2E2E33] font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-xs hover:-translate-y-0.5"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      <span>Add to Cart</span>
                    </button>

                    {/* Wishlist Heart Button */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={isFavorited ? "Remove from wishlist" : "Add to wishlist"}
                      className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all duration-150 cursor-pointer shrink-0 shadow-xs ${
                        isFavorited
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 ring-1 ring-rose-500/30'
                          : 'bg-[#17171B] hover:bg-[#17171B] text-slate-400 hover:text-rose-400 border-[#232326]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </div>

                  {/* Row 2: Prominent Primary Buy Now Button */}
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full btn-primary py-3.5 px-6 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>
                      {warrantyFee > 0 || quantity > 1
                        ? `Buy Now • ₹${(unitPriceWithWarranty * quantity).toLocaleString('en-IN')}`
                        : 'Buy Now'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  {/* Row 3: Extend Your Warranty Card (10 Days Free / 1 Month ₹99 Only) */}
                  <div className="bg-[#101013] border border-[#232326] rounded-xl overflow-hidden shadow-xs">
                    <div className="p-4 border-b border-[#232326]">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#E3AF35] shrink-0" />
                        <h3 className="text-sm font-bold text-[#FAFAFA]">
                          Extend your warranty
                        </h3>
                      </div>
                      <p className="text-xs text-[#9D9DA8] mt-1">
                        Get your money back if you're banned or lose access.
                      </p>
                    </div>

                    <div role="radiogroup" aria-label="Warranty options" className="p-2.5 space-y-1">
                      {WARRANTY_OPTIONS.map((opt) => {
                        const isSelected = selectedWarranty === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setSelectedWarranty(opt.id)}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#17171B] border border-[#E3AF35]/60 text-[#FAFAFA]'
                                : 'bg-transparent border border-transparent hover:bg-[#17171B]/60 text-[#9D9DA8]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected ? 'border-[#E3AF35]' : 'border-[#64666A]'
                                }`}
                              >
                                {isSelected && <span className="w-2 h-2 rounded-full bg-[#E3AF35]" />}
                              </span>
                              <span className={`font-bold ${isSelected ? 'text-[#FAFAFA]' : 'text-[#9D9DA8]'}`}>
                                {opt.label}
                              </span>
                            </div>

                            {opt.isFree ? (
                              <span className="inline-flex items-center gap-1.5 font-bold text-[#FAFAFA]">
                                <Gift className="w-3.5 h-3.5 text-[#E3AF35]" />
                                <span>Free</span>
                              </span>
                            ) : (
                              <span className="font-mono font-bold text-[#E3AF35] tabular-nums">
                                + ₹{opt.price.toLocaleString('en-IN')}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="px-4 py-2.5 border-t border-[#232326] bg-[#09090B]/40 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowWarrantyInfo(!showWarrantyInfo)}
                        className="text-xs font-semibold text-[#E3AF35] hover:underline cursor-pointer"
                      >
                        {showWarrantyInfo ? 'Hide coverage details' : "What's covered?"}
                      </button>
                      <span className="text-[11px] text-[#64666A] font-medium">
                        No warranty after expiry
                      </span>
                    </div>

                    {showWarrantyInfo && (
                      <div className="px-4 py-3 border-t border-[#232326] bg-[#09090B]/70 text-[11px] text-[#9D9DA8] space-y-1.5 leading-relaxed">
                        <p>
                          <strong className="text-[#FAFAFA]">10 days (Free):</strong> Included free on every purchase. Protects against prior-history bans or loss of account access for 10 days.
                        </p>
                        <p>
                          <strong className="text-[#FAFAFA]">1 month (+ ₹99):</strong> Extends full protection to 1 full month (30 days) from delivery.
                        </p>
                        <p className="text-[#FF6467] font-semibold">
                          Important: Only 10-day or 1-month coverage is offered. After the selected period ends, no warranty applies.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Escrow & Support Assurances (Matching Reference Stack) */}
                  <div className="pt-1 space-y-2.5 text-xs px-1">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#E3AF35] shrink-0" />
                      <span className="font-bold text-[#FAFAFA]">Money-back guarantee</span>
                      <span className="text-[#9D9DA8]">Protected by Escrow Protection</span>
                    </div>
                    <div className="flex items-center flex-wrap gap-2">
                      <Zap className="w-4 h-4 text-[#E3AF35] shrink-0" />
                      <span className="font-bold text-[#FAFAFA]">Fast checkout options</span>
                      <span className="px-2 py-0.5 rounded bg-[#17171B] border border-[#232326] text-[10px] font-bold text-[#FAFAFA]">
                        UPI QR
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#17171B] border border-[#232326] text-[10px] font-bold text-[#FAFAFA]">
                        Bank Transfer
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Headphones className="w-4 h-4 text-[#E3AF35] shrink-0" />
                      <span className="font-bold text-[#FAFAFA]">24/7 live support</span>
                      <span className="text-[#9D9DA8]">We're always here to help</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick Account Specifications Grid (4-6 Compact Cards) */}
            {Object.keys(parsedSpecs).length > 0 && (
              <div className="pt-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64666A] block mb-2">
                  Account Specifications
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(parsedSpecs).slice(0, 6).map(([key, value]) => (
                    <div key={key} className="bg-[#101013] p-2.5 rounded-xl border border-[#232326]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#64666A] block truncate">
                        {key}
                      </span>
                      <span className="font-bold text-[#FAFAFA] text-xs truncate block mt-0.5">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

        {/* ========================================================= */}
        {/* 3. DETAILED PRODUCT INFORMATION (TABBED SECTION)         */}
        {/* ========================================================= */}
        <section className="mt-14 sm:mt-18 pt-8 border-t border-[#232326]">
          
          {/* Tab Navigation Headers */}
          <div className="flex items-center gap-4 sm:gap-8 border-b border-[#232326] overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              className={`pb-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider cursor-pointer transition-all border-b-2 whitespace-nowrap ${
                activeTab === 'description'
                  ? 'border-[#E3AF35] text-[#E3AF35]'
                  : 'border-transparent text-[#64666A] hover:text-[#FAFAFA]'
              }`}
            >
              Description
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className={`pb-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider cursor-pointer transition-all border-b-2 whitespace-nowrap ${
                activeTab === 'specs'
                  ? 'border-[#E3AF35] text-[#E3AF35]'
                  : 'border-transparent text-[#64666A] hover:text-[#FAFAFA]'
              }`}
            >
              Specifications & Info
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`pb-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider cursor-pointer transition-all border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'reviews'
                  ? 'border-[#E3AF35] text-[#E3AF35]'
                  : 'border-transparent text-[#64666A] hover:text-[#FAFAFA]'
              }`}
            >
              <span>Reviews</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                activeTab === 'reviews' ? 'bg-[#232326] text-[#FAFAFA]' : 'bg-[#17171B] text-[#64666A]'
              }`}>
                {reviews.length}
              </span>
            </button>
          </div>

          {/* Tab Content Panels */}
          <div className="pt-6 sm:pt-8">
            
            {/* Panel 1: Complete Description */}
            {activeTab === 'description' && (
              <div className="max-w-4xl space-y-6 text-[#9D9DA8] leading-relaxed text-sm">
                <div className="space-y-3 font-sans">
                  <h3 className="font-heading font-extrabold text-lg text-[#FAFAFA] uppercase tracking-tight">
                    Product Overview
                  </h3>
                  <ProductDescriptionRenderer
                    content={product.description || product.short_desc}
                  />
                </div>

                {/* What's Included */}
                {parsedWhatsIncluded.length > 0 && (
                  <div className="pt-4 border-t border-[#232326] space-y-3">
                    <h4 className="font-heading font-bold text-sm text-[#FAFAFA] uppercase tracking-wider">
                      What's Included in this Purchase
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#9D9DA8]">
                      {parsedWhatsIncluded.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2 bg-[#101013] p-2.5 rounded-xl border border-[#232326]">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Digital Delivery Protocol */}
                <div className="bg-[#101013] border border-[#232326] rounded-2xl p-5 space-y-3">
                  <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-[#FAFAFA] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#9D9DA8]" />
                    Escrow Delivery & Inspection Guarantee
                  </h4>
                  <p className="text-xs text-[#9D9DA8] leading-relaxed">
                    Credentials and ownership access are transmitted directly into your secure Customer Vault upon payment confirmation. 
                    Your order includes a free 10-day warranty (or 1-month extended warranty if selected). If login access fails or credentials do not match this listing, 
                    our 24/7 resolution desk handles instantaneous replacement or full escrow refund. No warranty applies after the selected warranty period expires.
                  </p>
                </div>
              </div>
            )}

            {/* Panel 2: Structured Specifications */}
            {activeTab === 'specs' && (
              <div className="max-w-3xl space-y-6">
                <h3 className="font-heading font-extrabold text-lg text-[#FAFAFA] uppercase tracking-tight">
                  Account Specifications & Technical Metadata
                </h3>

                {Object.keys(parsedSpecs).length > 0 ? (
                  <div className="bg-[#101013] border border-[#232326] rounded-2xl overflow-hidden divide-y divide-[#232326]">
                    {Object.entries(parsedSpecs).map(([key, value], idx) => (
                      <div
                        key={key}
                        className={`flex items-center justify-between p-3.5 sm:px-5 text-xs sm:text-sm ${
                          idx % 2 === 0 ? 'bg-[#101013]' : 'bg-[#101013]'
                        }`}
                      >
                        <span className="font-bold text-[#64666A] uppercase tracking-wider text-xs">
                          {key}
                        </span>
                        <span className="font-extrabold text-[#FAFAFA] text-right">
                          {String(value)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between p-3.5 sm:px-5 text-xs sm:text-sm bg-[#101013]">
                      <span className="font-bold text-[#64666A] uppercase tracking-wider text-xs">Delivery Type</span>
                      <span className="font-extrabold text-[#E3AF35]">{product.delivery_type === 'code' ? 'Instant Voucher Code' : 'Full Account Credentials'}</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 sm:px-5 text-xs sm:text-sm bg-[#101013]">
                      <span className="font-bold text-[#64666A] uppercase tracking-wider text-xs">Listing SKU</span>
                      <span className="font-mono font-bold text-[#FAFAFA]">{product.sku || `VV-${product.id}`}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#101013] border border-[#232326] rounded-2xl p-6 text-center text-xs text-[#64666A]">
                    Standard verified gaming specifications apply. Full credentials supplied upon checkout.
                  </div>
                )}
              </div>
            )}

            {/* Panel 3: Real Reviews & Verification Feedback */}
            {activeTab === 'reviews' && (
              <div className="max-w-4xl space-y-8">
                
                {/* Rating Overview */}
                <div className="bg-[#101013] border border-[#232326] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="text-center sm:text-left">
                      <div className="text-4xl font-extrabold font-heading text-[#FAFAFA]">
                        {averageRating}
                      </div>
                      <div className="flex items-center text-amber-400 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="text-xs text-[#64666A] mt-1 block">
                        Based on {reviews.length} verified order{reviews.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-[#9D9DA8] max-w-sm space-y-1 text-center sm:text-left">
                    <div className="flex items-center gap-1.5 font-bold text-[#E3AF35]">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Verified Buyer Feedback Only</span>
                    </div>
                    <p className="text-[11px] text-[#64666A]">
                      Every review is timestamped and authenticated against completed transactions in the ValorVault vault ledger.
                    </p>
                  </div>
                </div>

                {/* Reviews List */}
                <div className="space-y-4">
                  {reviewsLoading ? (
                    <div className="py-8 text-center text-xs text-[#64666A]">
                      Loading verified reviews...
                    </div>
                  ) : reviews.length > 0 ? (
                    reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-[#101013] border border-[#232326] rounded-2xl p-4 sm:p-5 space-y-2 shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs sm:text-sm text-[#FAFAFA]">
                              {rev.customer_name || 'Verified Customer'}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E3AF35] bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                              <BadgeCheck className="w-3 h-3 text-emerald-600" />
                              Verified Buyer
                            </span>
                          </div>
                          <span className="text-[11px] text-[#64666A]">
                            {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : 'Recent'}
                          </span>
                        </div>

                        <div className="flex items-center text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < (Number(rev.rating) || 5)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-[#232326]'
                              }`}
                            />
                          ))}
                        </div>

                        <p className="text-xs sm:text-sm text-[#9D9DA8] leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="bg-[#101013] border border-[#232326] rounded-2xl p-8 text-center space-y-2">
                      <p className="text-xs font-bold text-[#FAFAFA]">No reviews yet for this listing.</p>
                      <p className="text-xs text-[#64666A]">Be the first verified customer to leave feedback after purchasing.</p>
                    </div>
                  )}
                </div>

                {/* Write a Review Form */}
                <div className="bg-[#101013] border border-[#232326] rounded-2xl p-5 sm:p-6 space-y-4">
                  <h4 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#FAFAFA]">
                    Leave a Verified Customer Review
                  </h4>

                  {reviewSubmitted ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-xs font-bold text-[#E3AF35] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Thank you! Your verified review has been submitted successfully.
                    </div>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#64666A] mb-1">
                          Rating
                        </label>
                        <div className="flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setNewReviewRating(star)}
                              className="p-1 cursor-pointer transition-transform hover:scale-110"
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  star <= newReviewRating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-[#232326]'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-[#64666A] mb-1">
                            Your Name / Handle
                          </label>
                          <input
                            type="text"
                            required
                            value={newReviewName}
                            onChange={(e) => setNewReviewName(e.target.value)}
                            placeholder="e.g. Rahul S."
                            className="w-full bg-[#101013] border border-[#232326] focus:border-[#2E2E33] focus:ring-1 focus:ring-[#2E2E33] rounded-xl text-xs font-semibold px-3 py-2.5 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#64666A] mb-1">
                          Review Comments
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={newReviewComment}
                          onChange={(e) => setNewReviewComment(e.target.value)}
                          placeholder="Describe the speed of delivery, account accuracy, and verification experience..."
                          className="w-full bg-[#101013] border border-[#232326] focus:border-[#2E2E33] focus:ring-1 focus:ring-[#2E2E33] rounded-xl text-xs font-medium px-3 py-2.5 outline-none resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingReview || !newReviewComment.trim()}
                        className="px-5 py-2.5 bg-[#E3AF35] hover:bg-[#D19D28] text-[#09090B] font-extrabold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm disabled:opacity-40"
                      >
                        {submittingReview ? 'Submitting...' : 'Post Review'}
                      </button>
                    </form>
                  )}
                </div>

              </div>
            )}

          </div>

        </section>

        {/* ========================================================= */}
        {/* 4. RELATED PRODUCTS SECTION (4 CARDS ON DESKTOP)          */}
        {/* ========================================================= */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 sm:mt-20 pt-10 border-t border-[#232326]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-[#64666A] block mb-1">
                  Explore More
                </span>
                <h2 className="font-heading font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[#FAFAFA]">
                  Related Accounts & Digital Listings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('games', { category: product.category_id || 'all' })}
                className="text-xs font-extrabold uppercase tracking-wider text-[#9D9DA8] hover:text-[#FAFAFA] hover:underline cursor-pointer hidden sm:block"
              >
                View Category →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {relatedProducts.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* 5. VALORVAULT TRUST & SERVICE PILLARS                     */}
        {/* ========================================================= */}
        <section className="mt-16 sm:mt-20 pt-10 border-t border-[#232326]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#101013] border border-[#232326] rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#17171B] text-[#9D9DA8] border border-[#232326] flex items-center justify-center">
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <h4 className="font-heading font-extrabold text-sm uppercase text-[#FAFAFA]">
                Instant Vault Delivery
              </h4>
              <p className="text-xs text-[#64666A] leading-relaxed">
                Automated credential unsealing directly in your customer vault upon verification.
              </p>
            </div>

            <div className="bg-[#101013] border border-[#232326] rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-extrabold text-sm uppercase text-[#FAFAFA]">
                Escrow Protection
              </h4>
              <p className="text-xs text-[#64666A] leading-relaxed">
                Funds remain locked in escrow until you inspect and verify full login access.
              </p>
            </div>

            <div className="bg-[#101013] border border-[#232326] rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#17171B] text-[#9D9DA8] border border-[#232326] flex items-center justify-center">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-extrabold text-sm uppercase text-[#FAFAFA]">
                100% Authentic Listings
              </h4>
              <p className="text-xs text-[#64666A] leading-relaxed">
                Hand-inspected for ban safety, original recovery emails, and tier authenticity.
              </p>
            </div>

            <div className="bg-[#101013] border border-[#232326] rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-extrabold text-sm uppercase text-[#FAFAFA]">
                24/7 Live Support
              </h4>
              <p className="text-xs text-[#64666A] leading-relaxed">
                Direct Indian gaming resolution desk available daily via ticket and live assistance.
              </p>
            </div>
          </div>
        </section>

      </div>

      {/* ========================================================= */}
      {/* 6. MOBILE FIXED / STICKY PURCHASE BAR                     */}
      {/* ========================================================= */}
      {showStickyBar && !isOutOfStock && (
        <aside
          aria-label="Sticky Purchase Actions"
          className="sm:hidden fixed bottom-[52px] left-0 right-0 z-30 bg-[#101013]/95 backdrop-blur-md border-t border-[#232326] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] animate-in slide-in-from-bottom duration-200"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={getOptimizedImageUrl(images[0] || product.image || '/shopify_assets/hero.webp', { width: 80, quality: 75, format: 'webp' })}
              alt=""
              width={40}
              height={40}
              className="w-10 h-10 rounded-lg object-cover border border-[#232326] shrink-0"
              onError={(e) => {
                e.currentTarget.src = '/shopify_assets/hero.webp';
              }}
            />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#FAFAFA] truncate">
                {product.title || product.name}
              </p>
              <p className="font-heading font-extrabold text-sm text-[#FAFAFA] leading-none">
                ₹{priceNum.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAddToCart}
              aria-label="Add to cart"
              className="p-2.5 bg-[#17171B] hover:bg-neutral-200 text-[#FAFAFA] rounded-xl transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="px-5 py-2.5 bg-[#E3AF35] hover:bg-[#D19D28] text-[#09090B] font-extrabold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm flex items-center gap-1.5"
            >
              Buy Now
            </button>
          </div>
        </aside>
      )}

      {/* ========================================================= */}
      
    </div>
  );
}

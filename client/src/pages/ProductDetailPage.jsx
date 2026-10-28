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
  HelpCircle
} from 'lucide-react';
import { getYouTubeEmbedUrl, isDirectVideoUrl, parseProductImages, getYouTubeThumbnailUrl, getOptimizedImageUrl } from '../utils/mediaUtils';
import ProductDescriptionRenderer from '../components/ProductDescriptionRenderer';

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

  // Mobile Touch Swipe Refs for Gallery and Lightbox
  const touchStartXRef = useRef(0);
  const touchStartYRef = useRef(0);
  const touchEndXRef = useRef(0);
  const touchEndYRef = useRef(0);

  const lightboxTouchStartXRef = useRef(0);
  const lightboxTouchStartYRef = useRef(0);
  const lightboxTouchEndXRef = useRef(0);
  const lightboxTouchEndYRef = useRef(0);

  // Thumbnail Auto-scroll Ref
  const thumbnailContainerRef = useRef(null);
  const thumbnailRefs = useRef([]);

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

  // 4. Lock body scroll for lightbox
  useEffect(() => {
    if (lightboxOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightboxOpen]);

  // 5. Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % imagesCount);
        setIsZoomed(false);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + imagesCount) % imagesCount);
        setIsZoomed(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, imagesCount]);

  // 5b. Keep active thumbnail visible via smooth auto-scroll
  useEffect(() => {
    if (thumbnailRefs.current[selectedImage]) {
      thumbnailRefs.current[selectedImage].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [selectedImage]);

  // Touch Swipe Handlers for Main Gallery Viewport
  const handleMainTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchEndXRef.current = e.touches[0].clientX;
    touchEndYRef.current = e.touches[0].clientY;
  };

  const handleMainTouchMove = (e) => {
    touchEndXRef.current = e.touches[0].clientX;
    touchEndYRef.current = e.touches[0].clientY;
  };

  const handleMainTouchEnd = () => {
    const diffX = touchEndXRef.current - touchStartXRef.current;
    const diffY = touchEndYRef.current - touchStartYRef.current;
    // Check horizontal swipe dominates vertical scrolling and exceeds threshold
    if (Math.abs(diffX) > Math.abs(diffY) * 1.2 && Math.abs(diffX) > 35) {
      if (diffX < 0) {
        // Swipe Left -> Next Image
        if (imagesCount > 1) {
          setSelectedImage((prev) => (prev + 1) % imagesCount);
          setActiveMediaType('image');
        }
      } else {
        // Swipe Right -> Previous Image
        if (imagesCount > 1) {
          setSelectedImage((prev) => (prev - 1 + imagesCount) % imagesCount);
          setActiveMediaType('image');
        }
      }
    }
  };

  // Touch Swipe Handlers for Full-Screen Lightbox
  const handleLightboxTouchStart = (e) => {
    lightboxTouchStartXRef.current = e.touches[0].clientX;
    lightboxTouchStartYRef.current = e.touches[0].clientY;
    lightboxTouchEndXRef.current = e.touches[0].clientX;
    lightboxTouchEndYRef.current = e.touches[0].clientY;
  };

  const handleLightboxTouchMove = (e) => {
    lightboxTouchEndXRef.current = e.touches[0].clientX;
    lightboxTouchEndYRef.current = e.touches[0].clientY;
  };

  const handleLightboxTouchEnd = () => {
    if (isZoomed) return; // Do not swipe while zoomed
    const diffX = lightboxTouchEndXRef.current - lightboxTouchStartXRef.current;
    const diffY = lightboxTouchEndYRef.current - lightboxTouchStartYRef.current;
    if (Math.abs(diffX) > Math.abs(diffY) * 1.2 && Math.abs(diffX) > 35) {
      if (diffX < 0) {
        // Swipe Left -> Next
        handleNextImage();
      } else {
        // Swipe Right -> Prev
        handlePrevImage();
      }
    }
  };

  // 6. Intersection Observer for Mobile Sticky Purchase Bar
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

  // Lightbox Handlers
  const openLightboxAt = (index) => {
    setLightboxIndex(index);
    setIsZoomed(false);
    setLightboxOpen(true);
  };

  const handlePrevImage = (e) => {
    if (e) e.stopPropagation();
    setIsZoomed(false);
    setLightboxIndex((prev) => (prev - 1 + imagesCount) % imagesCount);
  };

  const handleNextImage = (e) => {
    if (e) e.stopPropagation();
    setIsZoomed(false);
    setLightboxIndex((prev) => (prev + 1) % imagesCount);
  };

  const handleMainPrev = (e) => {
    e.stopPropagation();
    setSelectedImage((prev) => (prev - 1 + imagesCount) % imagesCount);
  };

  const handleMainNext = (e) => {
    e.stopPropagation();
    setSelectedImage((prev) => (prev + 1) % imagesCount);
  };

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
        <div className="w-9 h-9 border-2 border-[#F3F6FA] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs font-semibold text-[#8996A7]">Loading verified account details...</p>
      </div>
    );
  }

  if (!product || productError) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="max-w-md mx-auto bg-[#151C25] border border-[#2B3745] rounded-2xl p-8 sm:p-12 shadow-xs space-y-4">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="font-heading font-extrabold text-xl uppercase tracking-tight text-[#F3F6FA]">
            Listing Unavailable
          </h2>
          <p className="text-xs text-[#B7C2D0] leading-relaxed">
            {productError || 'This gaming product listing could not be found, has been unlisted, or is temporarily undergoing maintenance.'}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate('catalog')}
              className="w-full sm:w-auto px-6 py-3 bg-[#F3F6FA] hover:bg-white text-[#0B0F14] font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              Browse Catalog
            </button>
            <button
              onClick={() => navigate('home')}
              className="w-full sm:w-auto px-6 py-3 bg-[#1C2632] hover:bg-[#202638] text-[#F3F6FA] border border-[#2B3745] font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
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

  // Purchase Handlers
  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, false);
    setIsCartOpen(true);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, false);
    requireAuth(() => {
      navigate('checkout');
    });
  };

  return (
    <div className="w-full bg-[#0B0F14] text-[#B7C2D0] min-h-screen">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 lg:py-10 pb-28 sm:pb-16">
        
        {/* ========================================================= */}
        {/* 1. BREADCRUMB NAVIGATION                                 */}
        {/* ========================================================= */}
        <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8">
          <ol className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#8996A7] uppercase tracking-wider font-semibold">
            <li>
              <button
                onClick={() => navigate('home')}
                className="hover:text-[#F3F6FA] transition-colors cursor-pointer"
              >
                Home
              </button>
            </li>
            <li aria-hidden="true" className="text-[#A1A1AA]">/</li>
            <li>
              <button
                onClick={() => navigate('games')}
                className="hover:text-[#F3F6FA] transition-colors cursor-pointer"
              >
                Games
              </button>
            </li>
            <li aria-hidden="true" className="text-[#A1A1AA]">/</li>
            <li>
              <button
                onClick={() => navigate('games', { category: product.category_id || 'all' })}
                className="hover:text-[#F3F6FA] transition-colors cursor-pointer font-bold text-[#B7C2D0]"
              >
                {categoryLabel}
              </button>
            </li>
            <li aria-hidden="true" className="text-[#A1A1AA]">/</li>
            <li className="font-bold text-[#F3F6FA] truncate max-w-[200px] sm:max-w-md" aria-current="page">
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
          <div className="lg:col-span-6 space-y-3.5">
            
            {/* Main Media Viewport with Controlled, Balanced Height & Zero CLS */}
            {activeMediaType === 'video' && hasVideo ? (
              <div className="relative w-full h-[300px] sm:h-[360px] lg:h-[390px] xl:h-[410px] max-h-[420px] bg-black border border-[#2B3745] rounded-2xl overflow-hidden shadow-md">
                {ytEmbedUrl ? (
                  <iframe
                    src={`${ytEmbedUrl}&autoplay=1`}
                    title={product.title || product.name || 'Product Video Showcase'}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : isDirectVideo ? (
                  <video
                    src={product.video_url}
                    controls
                    autoPlay
                    className="w-full h-full object-contain"
                  >
                    Your browser does not support HTML video.
                  </video>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white">
                    <Video className="w-10 h-10 text-white/50 mb-2" />
                    <p className="text-sm font-bold">External Video Source</p>
                    <a
                      href={product.video_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 px-4 py-2 rounded-xl bg-[#F3F6FA] text-[#0B0F14] text-xs font-bold hover:bg-white transition"
                    >
                      Watch Video in New Tab
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => openLightboxAt(selectedImage)}
                onTouchStart={handleMainTouchStart}
                onTouchMove={handleMainTouchMove}
                onTouchEnd={handleMainTouchEnd}
                className="relative w-full h-[300px] sm:h-[360px] lg:h-[390px] xl:h-[410px] max-h-[420px] bg-[#11151C] border border-[#2B3745] rounded-2xl overflow-hidden flex items-center justify-center shadow-md group cursor-zoom-in select-none touch-pan-y"
              >
                {/* Subtle Ambient Backdrop to prevent harsh black letterboxing on transparent or banner images */}
                <img
                  src={getOptimizedImageUrl(images[selectedImage] || product.image || '/shopify_assets/hero.webp', { width: 160, quality: 50, format: 'webp' })}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-15 scale-105 pointer-events-none"
                />

                {/* Main sharp image with object-contain so NO account specs/tiers/skins are cropped or distorted */}
                <img
                  src={getOptimizedImageUrl(images[selectedImage] || product.image || '/shopify_assets/hero.webp', { width: 1280, quality: 85, format: 'webp' })}
                  alt={product.title || product.name}
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="relative z-1 max-w-full max-h-full object-contain p-2 sm:p-3 transition-transform duration-300 group-hover:scale-[1.01]"
                  onError={(e) => {
                    e.currentTarget.src = '/shopify_assets/hero.webp';
                  }}
                />

                {/* Top-Right: Click to Zoom Glass Badge */}
                <div className="absolute top-3 right-3 z-10 bg-black/75 hover:bg-black/90 text-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition shadow-md border border-white/15">
                  <ZoomIn className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  <span>Zoom</span>
                </div>

                {/* Top-Left: Image Counter (Only for Multi-Image Products) */}
                {images.length > 1 && (
                  <div className="absolute top-3 left-3 z-10 bg-black/75 text-white px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold backdrop-blur-md border border-white/15">
                    {selectedImage + 1} / {images.length}
                  </div>
                )}

                {/* Prev / Next Navigation Arrows (Only for Multi-Image Products) */}
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={handleMainPrev}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center backdrop-blur-md transition shadow-md border border-white/20 hover:scale-105 cursor-pointer opacity-90 sm:opacity-0 group-hover:opacity-100"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={handleMainNext}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center backdrop-blur-md transition shadow-md border border-white/20 hover:scale-105 cursor-pointer opacity-90 sm:opacity-0 group-hover:opacity-100"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Floating "Watch Video" quick pill if video is attached */}
                {hasVideo && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMediaType('video');
                    }}
                    className="absolute bottom-3 right-3 z-10 bg-black/80 hover:bg-black text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 backdrop-blur-xs transition shadow-md border border-white/20 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-white text-white" />
                    <span>Watch Video</span>
                  </button>
                )}
              </div>
            )}

            {/* Horizontal Thumbnail Gallery - Directly below main image with larger, recognizable dimensions */}
            {(images.length > 1 || hasVideo) && (
              <div
                ref={thumbnailContainerRef}
                className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-1 pt-1 no-scrollbar scroll-smooth"
              >
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    ref={(el) => (thumbnailRefs.current[idx] = el)}
                    type="button"
                    onClick={() => {
                      setSelectedImage(idx);
                      setActiveMediaType('image');
                    }}
                    aria-label={`View screenshot ${idx + 1}`}
                    className={`relative w-20 h-16 sm:w-24 sm:h-18 lg:w-24 lg:h-18 rounded-xl border shrink-0 overflow-hidden cursor-pointer transition-all ${
                      activeMediaType === 'image' && selectedImage === idx
                        ? 'border-2 border-[#2DD4BF] ring-2 ring-[#2DD4BF]/30 shadow-md'
                        : 'border-[#2B3745] opacity-75 hover:opacity-100 hover:border-[#3D4D61]'
                    }`}
                  >
                    <img
                      src={getOptimizedImageUrl(img, { width: 160, quality: 75, format: 'webp' })}
                      alt={`Thumbnail ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = '/shopify_assets/hero.webp';
                      }}
                    />
                  </button>
                ))}

                {/* Video Thumbnail Tile */}
                {hasVideo && (
                  <button
                    type="button"
                    onClick={() => setActiveMediaType('video')}
                    aria-label="Play video showcase"
                    className={`relative w-20 h-16 sm:w-24 sm:h-18 lg:w-24 lg:h-18 rounded-xl border shrink-0 overflow-hidden cursor-pointer transition-all bg-neutral-900 flex items-center justify-center ${
                      activeMediaType === 'video'
                        ? 'border-2 border-[#2DD4BF] ring-2 ring-[#2DD4BF]/30 shadow-md'
                        : 'border-[#2B3745] opacity-75 hover:opacity-100 hover:border-[#3D4D61]'
                    }`}
                  >
                    {ytThumb ? (
                      <img src={ytThumb} alt="Video thumbnail" className="w-full h-full object-cover opacity-60" />
                    ) : images[0] ? (
                      <img src={images[0]} alt="Video thumbnail" className="w-full h-full object-cover opacity-50" />
                    ) : (
                      <div className="w-full h-full bg-neutral-800" />
                    )}
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
                      <div className="w-6 h-6 rounded-full bg-[#2B3745] text-white flex items-center justify-center shadow-xs">
                        <Play className="w-3 h-3 fill-white translate-x-0.2" />
                      </div>
                      <span className="text-[8px] font-black text-white uppercase tracking-wider mt-0.5">
                        VIDEO
                      </span>
                    </div>
                  </button>
                )}
              </div>
            )}

            {/* Escrow Guarantee & Trust Signals - Placed under gallery to eliminate empty vertical void */}
            <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-4 sm:p-4.5 space-y-3 mt-3">
              <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#F3F6FA] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>ValorVault Escrow & Buyer Protection</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#B7C2D0]">
                <div className="flex items-start gap-2 bg-[#11151C] p-2.5 rounded-xl border border-[#1E2836]">
                  <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#F3F6FA] text-[11px]">Instant Vault Release</p>
                    <p className="text-[10px] text-[#8996A7] leading-tight">Automated credentials released upon payment.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-[#11151C] p-2.5 rounded-xl border border-[#1E2836]">
                  <Lock className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#F3F6FA] text-[11px]">48h Inspection Period</p>
                    <p className="text-[10px] text-[#8996A7] leading-tight">Funds held in escrow until verified by you.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-[#11151C] p-2.5 rounded-xl border border-[#1E2836]">
                  <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#F3F6FA] text-[11px]">100% Ban-Free ID</p>
                    <p className="text-[10px] text-[#8996A7] leading-tight">Full first email access handover guaranteed.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-[#11151C] p-2.5 rounded-xl border border-[#1E2836]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#F3F6FA] text-[11px]">24/7 Priority Support</p>
                    <p className="text-[10px] text-[#8996A7] leading-tight">Direct Indian resolution desk assistance.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ------------------------------------------------------- */}
          {/* RIGHT COLUMN: PRODUCT INFORMATION & PURCHASE (Cols 6)   */}
          {/* ------------------------------------------------------- */}
          <div className="lg:col-span-6 flex flex-col justify-start space-y-4">
            
            {/* Category Badge & Status Indicator */}
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#B7C2D0] bg-[#1C2632] px-2.5 py-1 rounded-md border border-[#2B3745]">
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
              <h1 className="font-heading font-bold text-lg sm:text-xl lg:text-[22px] text-[#F3F6FA] leading-snug tracking-normal">
                {product.title || product.name}
              </h1>
              
              {/* Star Rating & Reviews Summary */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-xs text-[#F3F6FA]">{averageRating}</span>
                <span className="text-xs text-[#64748B]">•</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="text-xs font-semibold text-[#B7C2D0] hover:text-[#F3F6FA] hover:underline cursor-pointer"
                >
                  {reviews.length > 0 ? `${reviews.length} Verified Reviews` : 'Verified Buyer Protection'}
                </button>
              </div>
            </div>

            {/* Price Block - Clean, prominent, restrained */}
            <div className="flex items-baseline flex-wrap gap-2.5 py-2.5 border-y border-[#1E2836]">
              <span className="font-heading font-extrabold text-2xl sm:text-3xl text-[#F3F6FA] tracking-tight">
                ₹{priceNum.toLocaleString('en-IN')}
              </span>
              {isSale && (
                <span className="text-sm sm:text-base text-[#64748B] line-through font-normal">
                  ₹{originalPriceNum.toLocaleString('en-IN')}
                </span>
              )}
              {isSale && discountPercent > 0 && (
                <span className="text-xs font-bold uppercase tracking-wider bg-emerald-500/10 text-[#34D399] border border-emerald-500/20 px-2 py-0.5 rounded-md">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            {/* Clean Feature Highlights (Top 3-4 bullet points) */}
            {highlights.length > 0 && (
              <div className="bg-[#151C25] border border-[#2B3745] rounded-xl p-3 sm:p-3.5 space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8996A7] flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#B7C2D0]" />
                  Key Account Highlights
                </span>
                <ul className="space-y-1 text-xs text-[#B7C2D0]">
                  {highlights.slice(0, 4).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] mt-1.5 shrink-0" />
                      <span className="font-medium text-[#B7C2D0] leading-relaxed">{feat}</span>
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
                  className="w-full py-3.5 bg-[#1C2632] text-slate-500 border border-[#282E42] font-bold text-xs uppercase tracking-widest rounded-xl cursor-not-allowed flex items-center justify-center gap-2 select-none"
                >
                  <XCircle className="w-4 h-4 text-slate-500" />
                  <span>Item Currently Out of Stock</span>
                </button>
              ) : (
                <>
                  {/* Row 1: Quantity Stepper + Add to Cart + Wishlist */}
                  <div className="flex items-center gap-2.5">
                    {/* Quantity Stepper */}
                    <div className="inline-flex items-center border border-[#2B3745] rounded-xl bg-[#151C25] overflow-hidden shrink-0 h-11">
                      <button
                        type="button"
                        disabled={quantity <= 1}
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        aria-label="Decrease quantity"
                        className="w-9 h-full flex items-center justify-center hover:bg-[#1C2632] text-[#F3F6FA] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-[#F3F6FA]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= stockNum}
                        onClick={() => setQuantity(quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-full flex items-center justify-center hover:bg-[#1C2632] text-[#F3F6FA] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="flex-1 h-11 px-4 bg-[#1C2632] hover:bg-[#202736] text-[#F3F6FA] border border-[#2B3745] hover:border-[#3D4D61] font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-xs hover:-translate-y-0.5"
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
                          : 'bg-[#1C2632] hover:bg-[#202638] text-slate-400 hover:text-rose-400 border-[#2B3745]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </div>

                  {/* Row 2: Prominent Primary Buy Now Button */}
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full py-3.5 px-6 bg-[#2DD4BF] hover:bg-[#14B8A6] text-[#0B0F14] font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>Buy Now</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </>
              )}
            </div>

            {/* Quick Account Specifications Grid (4-6 Compact Cards) */}
            {Object.keys(parsedSpecs).length > 0 && (
              <div className="pt-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8996A7] block mb-2">
                  Account Specifications
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(parsedSpecs).slice(0, 6).map(([key, value]) => (
                    <div key={key} className="bg-[#151C25] p-2.5 rounded-xl border border-[#2B3745]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8996A7] block truncate">
                        {key}
                      </span>
                      <span className="font-bold text-[#F3F6FA] text-xs truncate block mt-0.5">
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
        <section className="mt-14 sm:mt-18 pt-8 border-t border-[#2B3745]">
          
          {/* Tab Navigation Headers */}
          <div className="flex items-center gap-4 sm:gap-8 border-b border-[#2B3745] overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              className={`pb-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider cursor-pointer transition-all border-b-2 whitespace-nowrap ${
                activeTab === 'description'
                  ? 'border-[#2DD4BF] text-[#2DD4BF]'
                  : 'border-transparent text-[#8996A7] hover:text-[#F3F6FA]'
              }`}
            >
              Description
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className={`pb-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider cursor-pointer transition-all border-b-2 whitespace-nowrap ${
                activeTab === 'specs'
                  ? 'border-[#2DD4BF] text-[#2DD4BF]'
                  : 'border-transparent text-[#8996A7] hover:text-[#F3F6FA]'
              }`}
            >
              Specifications & Info
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`pb-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider cursor-pointer transition-all border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'reviews'
                  ? 'border-[#2DD4BF] text-[#2DD4BF]'
                  : 'border-transparent text-[#8996A7] hover:text-[#F3F6FA]'
              }`}
            >
              <span>Reviews</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                activeTab === 'reviews' ? 'bg-[#2B3745] text-[#F3F6FA]' : 'bg-[#1C2632] text-[#8996A7]'
              }`}>
                {reviews.length}
              </span>
            </button>
          </div>

          {/* Tab Content Panels */}
          <div className="pt-6 sm:pt-8">
            
            {/* Panel 1: Complete Description */}
            {activeTab === 'description' && (
              <div className="max-w-4xl space-y-6 text-[#B7C2D0] leading-relaxed text-sm">
                <div className="space-y-3 font-sans">
                  <h3 className="font-heading font-extrabold text-lg text-[#F3F6FA] uppercase tracking-tight">
                    Product Overview
                  </h3>
                  <ProductDescriptionRenderer
                    content={product.description || product.short_desc}
                  />
                </div>

                {/* What's Included */}
                {parsedWhatsIncluded.length > 0 && (
                  <div className="pt-4 border-t border-[#1E2836] space-y-3">
                    <h4 className="font-heading font-bold text-sm text-[#F3F6FA] uppercase tracking-wider">
                      What's Included in this Purchase
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#B7C2D0]">
                      {parsedWhatsIncluded.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2 bg-[#151C25] p-2.5 rounded-xl border border-[#2B3745]">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Digital Delivery Protocol */}
                <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-5 space-y-3">
                  <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-[#F3F6FA] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#B7C2D0]" />
                    Escrow Delivery & Inspection Guarantee
                  </h4>
                  <p className="text-xs text-[#B7C2D0] leading-relaxed">
                    Credentials and ownership access are transmitted directly into your secure Customer Vault upon payment confirmation. 
                    Your order is backed by a 48-hour inspection warranty. If login access fails or credentials do not match this listing, 
                    our 24/7 resolution desk handles instantaneous replacement or full escrow refund.
                  </p>
                </div>
              </div>
            )}

            {/* Panel 2: Structured Specifications */}
            {activeTab === 'specs' && (
              <div className="max-w-3xl space-y-6">
                <h3 className="font-heading font-extrabold text-lg text-[#F3F6FA] uppercase tracking-tight">
                  Account Specifications & Technical Metadata
                </h3>

                {Object.keys(parsedSpecs).length > 0 ? (
                  <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl overflow-hidden divide-y divide-[#2B3745]">
                    {Object.entries(parsedSpecs).map(([key, value], idx) => (
                      <div
                        key={key}
                        className={`flex items-center justify-between p-3.5 sm:px-5 text-xs sm:text-sm ${
                          idx % 2 === 0 ? 'bg-[#151C25]' : 'bg-[#151C25]'
                        }`}
                      >
                        <span className="font-bold text-[#8996A7] uppercase tracking-wider text-xs">
                          {key}
                        </span>
                        <span className="font-extrabold text-[#F3F6FA] text-right">
                          {String(value)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between p-3.5 sm:px-5 text-xs sm:text-sm bg-[#151C25]">
                      <span className="font-bold text-[#8996A7] uppercase tracking-wider text-xs">Delivery Type</span>
                      <span className="font-extrabold text-[#34D399]">{product.delivery_type === 'code' ? 'Instant Voucher Code' : 'Full Account Credentials'}</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 sm:px-5 text-xs sm:text-sm bg-[#151C25]">
                      <span className="font-bold text-[#8996A7] uppercase tracking-wider text-xs">Listing SKU</span>
                      <span className="font-mono font-bold text-[#F3F6FA]">{product.sku || `VV-${product.id}`}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-6 text-center text-xs text-[#8996A7]">
                    Standard verified gaming specifications apply. Full credentials supplied upon checkout.
                  </div>
                )}
              </div>
            )}

            {/* Panel 3: Real Reviews & Verification Feedback */}
            {activeTab === 'reviews' && (
              <div className="max-w-4xl space-y-8">
                
                {/* Rating Overview */}
                <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="text-center sm:text-left">
                      <div className="text-4xl font-extrabold font-heading text-[#F3F6FA]">
                        {averageRating}
                      </div>
                      <div className="flex items-center text-amber-400 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="text-xs text-[#8996A7] mt-1 block">
                        Based on {reviews.length} verified order{reviews.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-[#B7C2D0] max-w-sm space-y-1 text-center sm:text-left">
                    <div className="flex items-center gap-1.5 font-bold text-[#34D399]">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Verified Buyer Feedback Only</span>
                    </div>
                    <p className="text-[11px] text-[#8996A7]">
                      Every review is timestamped and authenticated against completed transactions in the ValorVault vault ledger.
                    </p>
                  </div>
                </div>

                {/* Reviews List */}
                <div className="space-y-4">
                  {reviewsLoading ? (
                    <div className="py-8 text-center text-xs text-[#8996A7]">
                      Loading verified reviews...
                    </div>
                  ) : reviews.length > 0 ? (
                    reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-4 sm:p-5 space-y-2 shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs sm:text-sm text-[#F3F6FA]">
                              {rev.customer_name || 'Verified Customer'}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#34D399] bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                              <BadgeCheck className="w-3 h-3 text-emerald-600" />
                              Verified Buyer
                            </span>
                          </div>
                          <span className="text-[11px] text-[#8996A7]">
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
                                  : 'text-[#2B3745]'
                              }`}
                            />
                          ))}
                        </div>

                        <p className="text-xs sm:text-sm text-[#B7C2D0] leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-8 text-center space-y-2">
                      <p className="text-xs font-bold text-[#F3F6FA]">No reviews yet for this listing.</p>
                      <p className="text-xs text-[#8996A7]">Be the first verified customer to leave feedback after purchasing.</p>
                    </div>
                  )}
                </div>

                {/* Write a Review Form */}
                <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-5 sm:p-6 space-y-4">
                  <h4 className="font-heading font-extrabold text-sm uppercase tracking-wider text-[#F3F6FA]">
                    Leave a Verified Customer Review
                  </h4>

                  {reviewSubmitted ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-xs font-bold text-[#34D399] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Thank you! Your verified review has been submitted successfully.
                    </div>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#8996A7] mb-1">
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
                                    : 'text-[#2B3745]'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-[#8996A7] mb-1">
                            Your Name / Handle
                          </label>
                          <input
                            type="text"
                            required
                            value={newReviewName}
                            onChange={(e) => setNewReviewName(e.target.value)}
                            placeholder="e.g. Rahul S."
                            className="w-full bg-[#151C25] border border-[#2B3745] focus:border-[#3D4D61] focus:ring-1 focus:ring-[#3D4D61] rounded-xl text-xs font-semibold px-3 py-2.5 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#8996A7] mb-1">
                          Review Comments
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={newReviewComment}
                          onChange={(e) => setNewReviewComment(e.target.value)}
                          placeholder="Describe the speed of delivery, account accuracy, and verification experience..."
                          className="w-full bg-[#151C25] border border-[#2B3745] focus:border-[#3D4D61] focus:ring-1 focus:ring-[#3D4D61] rounded-xl text-xs font-medium px-3 py-2.5 outline-none resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingReview || !newReviewComment.trim()}
                        className="px-5 py-2.5 bg-[#2DD4BF] hover:bg-[#14B8A6] text-[#0B0F14] font-extrabold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm disabled:opacity-40"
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
          <section className="mt-16 sm:mt-20 pt-10 border-t border-[#2B3745]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-[#8996A7] block mb-1">
                  Explore More
                </span>
                <h2 className="font-heading font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[#F3F6FA]">
                  Related Accounts & Digital Listings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('games', { category: product.category_id || 'all' })}
                className="text-xs font-extrabold uppercase tracking-wider text-[#B7C2D0] hover:text-[#F3F6FA] hover:underline cursor-pointer hidden sm:block"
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
        <section className="mt-16 sm:mt-20 pt-10 border-t border-[#2B3745]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#1C2632] text-[#B7C2D0] border border-[#2B3745] flex items-center justify-center">
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <h4 className="font-heading font-extrabold text-sm uppercase text-[#F3F6FA]">
                Instant Vault Delivery
              </h4>
              <p className="text-xs text-[#8996A7] leading-relaxed">
                Automated credential unsealing directly in your customer vault upon verification.
              </p>
            </div>

            <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-extrabold text-sm uppercase text-[#F3F6FA]">
                Escrow Protection
              </h4>
              <p className="text-xs text-[#8996A7] leading-relaxed">
                Funds remain locked in escrow until you inspect and verify full login access.
              </p>
            </div>

            <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#1C2632] text-[#B7C2D0] border border-[#2B3745] flex items-center justify-center">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-extrabold text-sm uppercase text-[#F3F6FA]">
                100% Authentic Listings
              </h4>
              <p className="text-xs text-[#8996A7] leading-relaxed">
                Hand-inspected for ban safety, original recovery emails, and tier authenticity.
              </p>
            </div>

            <div className="bg-[#151C25] border border-[#2B3745] rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-extrabold text-sm uppercase text-[#F3F6FA]">
                24/7 Live Support
              </h4>
              <p className="text-xs text-[#8996A7] leading-relaxed">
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
          className="sm:hidden fixed bottom-[52px] left-0 right-0 z-30 bg-[#151C25]/95 backdrop-blur-md border-t border-[#2B3745] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] animate-in slide-in-from-bottom duration-200"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={getOptimizedImageUrl(images[0] || product.image || '/shopify_assets/hero.webp', { width: 80, quality: 75, format: 'webp' })}
              alt=""
              width={40}
              height={40}
              className="w-10 h-10 rounded-lg object-cover border border-[#2B3745] shrink-0"
              onError={(e) => {
                e.currentTarget.src = '/shopify_assets/hero.webp';
              }}
            />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#F3F6FA] truncate">
                {product.title || product.name}
              </p>
              <p className="font-heading font-extrabold text-sm text-[#F3F6FA] leading-none">
                ₹{priceNum.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAddToCart}
              aria-label="Add to cart"
              className="p-2.5 bg-[#1C2632] hover:bg-neutral-200 text-[#F3F6FA] rounded-xl transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="px-5 py-2.5 bg-[#2DD4BF] hover:bg-[#14B8A6] text-[#0B0F14] font-extrabold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm flex items-center gap-1.5"
            >
              Buy Now
            </button>
          </div>
        </aside>
      )}

      {/* ========================================================= */}
      {/* 7. FULLSCREEN ZOOM LIGHTBOX MODAL                         */}
      {/* ========================================================= */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-md flex flex-col justify-between select-none animate-fadeIn"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between p-3.5 sm:px-8 border-b border-white/10 bg-black/50 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 sm:gap-3 text-white">
              <span className="font-heading font-extrabold text-sm sm:text-base text-white tracking-wide truncate max-w-[180px] sm:max-w-md">
                {product.title || product.name}
              </span>
              {images.length > 1 && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#151C25]/15 text-white/90 font-mono font-bold">
                  {lightboxIndex + 1} / {images.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Zoom toggle button */}
              <button
                type="button"
                onClick={() => setIsZoomed(!isZoomed)}
                title={isZoomed ? "Zoom Out" : "Zoom In (2x)"}
                className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-[#151C25]/10 hover:bg-[#151C25]/20 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                {isZoomed ? <ZoomOut className="w-4 h-4 text-[#2DD4BF]" /> : <ZoomIn className="w-4 h-4" />}
                <span className="hidden sm:inline">{isZoomed ? 'Zoom Out' : '2x Zoom'}</span>
              </button>

              {/* Open in new tab button */}
              <a
                href={images[lightboxIndex]}
                target="_blank"
                rel="noreferrer"
                title="Open original high-res image in new tab"
                className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-[#151C25]/10 hover:bg-[#151C25]/20 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">Original</span>
              </a>

              {/* Close button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                title="Close (Esc)"
                className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 hover:text-white font-bold text-xs flex items-center gap-1 transition cursor-pointer ml-1"
              >
                <X className="w-5 h-5" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </div>

          {/* Central Image Viewport with Arrows & Touch Gestures */}
          <div
            className="relative flex-1 flex items-center justify-center p-2 sm:p-6 overflow-auto touch-pan-y"
            onClick={() => setLightboxOpen(false)}
            onTouchStart={handleLightboxTouchStart}
            onTouchMove={handleLightboxTouchMove}
            onTouchEnd={handleLightboxTouchEnd}
          >
            {/* Prev Arrow */}
            {images.length > 1 && (
              <button
                type="button"
                aria-label="Previous image"
                onClick={handlePrevImage}
                className="absolute left-2.5 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md transition border border-white/20 hover:scale-110 cursor-pointer shadow-xl"
              >
                <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}

            {/* Next Arrow */}
            {images.length > 1 && (
              <button
                type="button"
                aria-label="Next image"
                onClick={handleNextImage}
                className="absolute right-2.5 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md transition border border-white/20 hover:scale-110 cursor-pointer shadow-xl"
              >
                <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}

            {/* Displayed Image */}
            <div
              className="max-w-full max-h-full flex items-center justify-center transition-all duration-200"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed(!isZoomed);
              }}
            >
              <img
                src={getOptimizedImageUrl(images[lightboxIndex], { width: 1920, quality: 90, format: 'webp' })}
                alt={`Screenshot ${lightboxIndex + 1}`}
                className={`transition-transform duration-200 rounded-lg shadow-2xl select-none ${
                  isZoomed
                    ? 'cursor-zoom-out scale-[1.75] sm:scale-[2.2] my-auto'
                    : 'cursor-zoom-in max-h-[72vh] sm:max-h-[82vh] max-w-[95vw] object-contain'
                }`}
                onError={(e) => {
                  e.currentTarget.src = '/shopify_assets/hero.webp';
                }}
              />
            </div>
          </div>

          {/* Bottom Thumbnails Strip (only for multi-image listings) */}
          {images.length > 1 && (
            <div
              className="p-2.5 sm:p-4 border-t border-white/10 bg-black/50 z-20 flex flex-col items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex gap-2 overflow-x-auto max-w-full py-1 px-2 no-scrollbar">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setLightboxIndex(idx);
                    setIsZoomed(false);
                  }}
                  className={`relative w-14 h-10 sm:w-20 sm:h-13 rounded-lg overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                    lightboxIndex === idx
                      ? 'border-2 border-[#2DD4BF] scale-105'
                      : 'border-white/20 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={getOptimizedImageUrl(img, { width: 160, quality: 70, format: 'webp' })}
                    alt={`Thumb ${idx + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/shopify_assets/hero.webp';
                    }}
                  />
                </button>
              ))}
            </div>
            <p className="text-[11px] text-white/50 text-center">
              Tap image to {isZoomed ? 'zoom out' : 'zoom in'} • Swipe or use arrows to navigate • Tap Close to exit
            </p>
          </div>
        )}
      </div>
    )}

    </div>
  );
}

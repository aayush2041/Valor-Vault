import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Play,
  Video,
  ShieldCheck,
  Zap,
  Lock,
  BadgeCheck,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { getImageVariants, preloadImage } from '../utils/mediaUtils';
import FullscreenImageViewer from './FullscreenImageViewer';

export default function ProductImageGallery({
  product,
  images = [],
  hasVideo = false,
  ytEmbedUrl = null,
  isDirectVideo = false,
  ytThumb = null,
  selectedImage = 0,
  setSelectedImage,
  activeMediaType = 'image',
  setActiveMediaType
}) {
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [initialZoom, setInitialZoom] = useState(1.0);
  const [initialFocalPoint, setInitialFocalPoint] = useState(null);
  const [thumbLoaded, setThumbLoaded] = useState(false);
  const [galleryLoaded, setGalleryLoaded] = useState(false);

  const previewImgRef = useRef(null);
  const galleryImgRef = useRef(null);

  const imagesList = Array.isArray(images) && images.length > 0
    ? images
    : ['/shopify_assets/hero.webp'];
  const imagesCount = imagesList.length;

  // Touch Swipe Refs for inline gallery on mobile
  const touchStartXRef = useRef(0);
  const touchStartYRef = useRef(0);
  const touchEndXRef = useRef(0);
  const touchEndYRef = useRef(0);

  // Thumbnail Auto-scroll Ref
  const thumbnailContainerRef = useRef(null);
  const thumbnailRefs = useRef([]);

  const currentImageSrc = imagesList[selectedImage] || '/shopify_assets/hero.webp';
  const currentVariants = getImageVariants(currentImageSrc);

  // Auto-scroll active thumbnail into view
  useEffect(() => {
    if (thumbnailRefs.current[selectedImage]) {
      thumbnailRefs.current[selectedImage].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [selectedImage]);

  // Preload ONLY adjacent next image thumbnail + gallery variant (avoids downloading entire high-res gallery on initial load)
  useEffect(() => {
    if (imagesCount <= 1) return;
    const nextIdx = (selectedImage + 1) % imagesCount;
    const nextVariants = getImageVariants(imagesList[nextIdx]);
    preloadImage(nextVariants.thumb);
    preloadImage(nextVariants.gallery);
  }, [selectedImage, imagesCount, imagesList]);

  // Synchronize progressive loading flags when selected image changes (including instant cache hits)
  useEffect(() => {
    const thumbDone = !!(previewImgRef.current?.complete && previewImgRef.current.naturalWidth > 0);
    const galleryDone = !!(galleryImgRef.current?.complete && galleryImgRef.current.naturalWidth > 0);
    setThumbLoaded(thumbDone);
    setGalleryLoaded(galleryDone);
  }, [currentVariants.thumb, currentVariants.gallery]);

  const handlePrev = useCallback((e) => {
    if (e) e.stopPropagation();
    setSelectedImage((prev) => (prev - 1 + imagesCount) % imagesCount);
    setActiveMediaType('image');
  }, [imagesCount, setSelectedImage, setActiveMediaType]);

  const handleNext = useCallback((e) => {
    if (e) e.stopPropagation();
    setSelectedImage((prev) => (prev + 1) % imagesCount);
    setActiveMediaType('image');
  }, [imagesCount, setSelectedImage, setActiveMediaType]);

  const openFullscreen = useCallback((zoom = 1.0, focalPoint = null) => {
    setInitialZoom(zoom);
    setInitialFocalPoint(focalPoint);
    setFullscreenOpen(true);
  }, []);

  // Mobile Touch Swipe & Tap Handlers for inline viewport
  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchEndXRef.current = e.touches[0].clientX;
    touchEndYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e) => {
    touchEndXRef.current = e.touches[0].clientX;
    touchEndYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    const diffX = touchEndXRef.current - touchStartXRef.current;
    const diffY = touchEndYRef.current - touchStartYRef.current;
    // Check if swipe exceeded threshold
    if (Math.abs(diffX) > Math.abs(diffY) * 1.2 && Math.abs(diffX) > 40) {
      if (diffX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    } else if (Math.abs(diffX) < 10 && Math.abs(diffY) < 10) {
      // Tap on touch device opens fullscreen viewer
      openFullscreen(1.0);
    }
  };

  // Desktop double-click to open directly zoomed to 2.5x centered on point
  const handleDoubleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const focalX = e.clientX - rect.left - rect.width / 2;
    const focalY = e.clientY - rect.top - rect.height / 2;
    // Offset for 2.5x zoom
    const posX = -focalX * 1.5;
    const posY = -focalY * 1.5;
    openFullscreen(2.5, { x: posX, y: posY });
  };

  const hasAnyPreview = thumbLoaded || galleryLoaded;

  return (
    <div className="space-y-3.5">
      {/* ========================================================= */}
      {/* 1. MAIN MEDIA VIEWPORT                                   */}
      {/* ========================================================= */}
      {activeMediaType === 'video' && hasVideo ? (
        <div className="relative w-full h-[300px] sm:h-[360px] lg:h-[390px] xl:h-[410px] max-h-[420px] bg-black border border-[#232326] rounded-2xl overflow-hidden shadow-md">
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
                className="mt-3 px-4 py-2 rounded-xl bg-[#FAFAFA] text-[#09090B] text-xs font-bold hover:bg-white transition"
              >
                Watch Video in New Tab
              </a>
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={() => openFullscreen(1.0)}
          onDoubleClick={handleDoubleClick}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          role="button"
          tabIndex={0}
          aria-label="Click to open fullscreen interactive zoom inspector"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFullscreen(1.0);
            }
          }}
          className="relative w-full h-[300px] sm:h-[360px] lg:h-[390px] xl:h-[410px] max-h-[420px] bg-[#101013] border border-[#232326] hover:border-[#2E2E33] rounded-2xl overflow-hidden flex items-center justify-center shadow-md group cursor-zoom-in select-none touch-pan-y transition-colors"
        >
          {/* Skeleton Shimmer Loading State (only when neither Stage-1 nor Stage-2 has rendered yet) */}
          {!hasAnyPreview && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#101013] z-5 pointer-events-none">
              <Loader2 className="w-7 h-7 text-[#E3AF35] animate-spin" />
              <span className="text-[11px] text-[#64666A]">Loading preview...</span>
            </div>
          )}

          {/* Ambient Backdrop Blur (reuses Stage-1 thumbnail URL for zero extra network request) */}
          <img
            src={currentVariants.thumb}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-15 scale-105 pointer-events-none"
          />

          {/* Stage 1 + Stage 2 Progressive Image Pair inside matching grid box */}
          <div className="relative z-1 grid place-items-center w-full h-full p-2 sm:p-3">
            {/* Stage 1: Lightweight WebP Thumbnail (Instant display from card/strip cache) */}
            <img
              ref={previewImgRef}
              src={currentVariants.thumb}
              alt=""
              aria-hidden="true"
              width={520}
              height={325}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className={`col-start-1 row-start-1 max-w-full max-h-full w-auto h-auto object-contain transition-opacity duration-150 ${
                thumbLoaded && !galleryLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setThumbLoaded(true)}
              onError={(e) => {
                if (e.currentTarget.src !== currentVariants.original && !e.currentTarget.dataset.fallbackTried) {
                  e.currentTarget.dataset.fallbackTried = '1';
                  e.currentTarget.src = currentVariants.original;
                  return;
                }
                setThumbLoaded(true);
              }}
            />

            {/* Stage 2: High-Res Gallery WebP (Replaces Stage 1 seamlessly once ready) */}
            <img
              ref={galleryImgRef}
              src={currentVariants.gallery}
              srcSet={currentVariants.srcSet}
              sizes="(max-width: 1024px) 94vw, 680px"
              alt={product.title || product.name}
              width={1440}
              height={900}
              fetchPriority={selectedImage === 0 ? 'high' : 'auto'}
              loading="eager"
              decoding="async"
              className={`col-start-1 row-start-1 max-w-full max-h-full w-auto h-auto object-contain transition-all duration-200 group-hover:scale-[1.015] ${
                galleryLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setGalleryLoaded(true)}
              onError={(e) => {
                if (e.currentTarget.src !== currentVariants.original && !e.currentTarget.dataset.fallbackTried) {
                  e.currentTarget.dataset.fallbackTried = '1';
                  e.currentTarget.srcset = '';
                  e.currentTarget.src = currentVariants.original;
                  return;
                }
                setGalleryLoaded(true);
                e.currentTarget.srcset = '';
                e.currentTarget.src = '/shopify_assets/hero.webp';
              }}
            />
          </div>

          {/* Top-Right: Click to Zoom Glass Badge */}
          <div className="absolute top-3 right-3 z-10 bg-black/75 hover:bg-black/90 text-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition shadow-md border border-white/15 group-hover:border-[#E3AF35]/50">
            <ZoomIn className="w-3.5 h-3.5 text-[#E3AF35]" />
            <span>Inspect & Zoom</span>
          </div>

          {/* Top-Left: Image Counter (Only for Multi-Image Products) */}
          {imagesCount > 1 && (
            <div className="absolute top-3 left-3 z-10 bg-black/75 text-white px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold backdrop-blur-md border border-white/15">
              {selectedImage + 1} / {imagesCount}
            </div>
          )}

          {/* Prev / Next Navigation Arrows (Only for Multi-Image Products) */}
          {imagesCount > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={handlePrev}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/70 hover:bg-black text-white hover:text-[#E3AF35] flex items-center justify-center backdrop-blur-md transition shadow-md border border-white/20 hover:scale-105 cursor-pointer opacity-90 sm:opacity-0 group-hover:opacity-100"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={handleNext}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/70 hover:bg-black text-white hover:text-[#E3AF35] flex items-center justify-center backdrop-blur-md transition shadow-md border border-white/20 hover:scale-105 cursor-pointer opacity-90 sm:opacity-0 group-hover:opacity-100"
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

      {/* ========================================================= */}
      {/* 2. HORIZONTAL THUMBNAIL GALLERY                          */}
      {/* ========================================================= */}
      {(imagesCount > 1 || hasVideo) && (
        <div
          ref={thumbnailContainerRef}
          className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-1 pt-1 no-scrollbar scroll-smooth"
        >
          {imagesList.map((img, idx) => {
            const thumbUrl = getImageVariants(img).thumb;
            return (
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
                    ? 'border-2 border-[#E3AF35] ring-2 ring-[#E3AF35]/30 shadow-md scale-102'
                    : 'border-[#232326] opacity-75 hover:opacity-100 hover:border-[#2E2E33]'
                }`}
              >
                <img
                  src={thumbUrl}
                  alt={`Thumbnail ${idx + 1}`}
                  width={96}
                  height={72}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    if (e.currentTarget.src !== img && !e.currentTarget.dataset.fallbackTried) {
                      e.currentTarget.dataset.fallbackTried = '1';
                      e.currentTarget.src = img;
                      return;
                    }
                    e.currentTarget.src = '/shopify_assets/hero.webp';
                  }}
                />
              </button>
            );
          })}

          {/* Video Thumbnail Tile */}
          {hasVideo && (
            <button
              type="button"
              onClick={() => setActiveMediaType('video')}
              aria-label="Play video showcase"
              className={`relative w-20 h-16 sm:w-24 sm:h-18 lg:w-24 lg:h-18 rounded-xl border shrink-0 overflow-hidden cursor-pointer transition-all bg-neutral-900 flex items-center justify-center ${
                activeMediaType === 'video'
                  ? 'border-2 border-[#E3AF35] ring-2 ring-[#E3AF35]/30 shadow-md scale-102'
                  : 'border-[#232326] opacity-75 hover:opacity-100 hover:border-[#2E2E33]'
              }`}
            >
              {ytThumb ? (
                <img src={ytThumb} alt="Video thumbnail" className="w-full h-full object-cover opacity-60" />
              ) : imagesList[0] ? (
                <img src={imagesList[0]} alt="Video thumbnail" className="w-full h-full object-cover opacity-50" />
              ) : (
                <div className="w-full h-full bg-neutral-800" />
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
                <div className="w-6 h-6 rounded-full bg-[#232326] text-white flex items-center justify-center shadow-xs">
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

      {/* ========================================================= */}
      {/* 3. ESCROW GUARANTEE & BUYER PROTECTION                   */}
      {/* ========================================================= */}
      <div className="bg-[#101013] border border-[#232326] rounded-2xl p-4 sm:p-4.5 space-y-3 mt-3">
        <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#FAFAFA] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>ValorVault Escrow & Buyer Protection</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#9D9DA8]">
          <div className="flex items-start gap-2 bg-[#101013] p-2.5 rounded-xl border border-[#232326]">
            <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#FAFAFA] text-[11px]">Instant Vault Release</p>
              <p className="text-[10px] text-[#64666A] leading-tight">Automated credentials released upon payment.</p>
            </div>
          </div>
          <div className="flex items-start gap-2 bg-[#101013] p-2.5 rounded-xl border border-[#232326]">
            <Lock className="w-3.5 h-3.5 text-[#E3AF35] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#FAFAFA] text-[11px]">10-Day Free Warranty</p>
              <p className="text-[10px] text-[#64666A] leading-tight">Extendable up to 1 month (+₹99). No warranty after.</p>
            </div>
          </div>
          <div className="flex items-start gap-2 bg-[#101013] p-2.5 rounded-xl border border-[#232326]">
            <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#FAFAFA] text-[11px]">100% Ban-Free ID</p>
              <p className="text-[10px] text-[#64666A] leading-tight">Full first email access handover guaranteed.</p>
            </div>
          </div>
          <div className="flex items-start gap-2 bg-[#101013] p-2.5 rounded-xl border border-[#232326]">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#FAFAFA] text-[11px]">24/7 Priority Support</p>
              <p className="text-[10px] text-[#64666A] leading-tight">Direct Indian resolution desk assistance.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. FULLSCREEN INTERACTIVE IMAGE VIEWER MODAL             */}
      {/* ========================================================= */}
      <FullscreenImageViewer
        isOpen={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        images={imagesList}
        initialIndex={selectedImage}
        productTitle={product.title || product.name}
        initialZoom={initialZoom}
        initialFocalPoint={initialFocalPoint}
        onIndexChange={(newIdx) => setSelectedImage(newIdx)}
      />
    </div>
  );
}

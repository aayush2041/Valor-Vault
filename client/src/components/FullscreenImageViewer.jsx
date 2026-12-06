import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { getImageVariants, preloadImage } from '../utils/mediaUtils';

/**
 * Mathematically calculate maximum pan offsets for a scaled image inside a container.
 * Guarantees the image never slides completely out of view or leaves empty voids when zoomed.
 */
function calculateImageBounds(containerWidth, containerHeight, naturalWidth, naturalHeight, scale) {
  if (scale <= 1.0 || !containerWidth || !containerHeight) {
    return { maxX: 0, maxY: 0, baseWidth: containerWidth, baseHeight: containerHeight };
  }

  const natW = naturalWidth || 1920;
  const natH = naturalHeight || 1080;
  const imageAspect = natW / natH;

  // Rendered unscaled base dimensions (respecting max-w-[92vw] and max-h-[80vh])
  const maxAllowedWidth = containerWidth * 0.92;
  const maxAllowedHeight = containerHeight * 0.80;
  const allowedAspect = maxAllowedWidth / maxAllowedHeight;

  let baseWidth, baseHeight;
  if (imageAspect > allowedAspect) {
    baseWidth = maxAllowedWidth;
    baseHeight = maxAllowedWidth / imageAspect;
  } else {
    baseHeight = maxAllowedHeight;
    baseWidth = maxAllowedHeight * imageAspect;
  }

  const scaledWidth = baseWidth * scale;
  const scaledHeight = baseHeight * scale;

  const maxX = Math.max(0, (scaledWidth - containerWidth) / 2);
  const maxY = Math.max(0, (scaledHeight - containerHeight) / 2);

  return { maxX, maxY, baseWidth, baseHeight };
}

export default function FullscreenImageViewer({
  isOpen,
  onClose,
  images = [],
  initialIndex = 0,
  productTitle = 'Product Image',
  initialZoom = 1.0,
  initialFocalPoint = null,
  onIndexChange
}) {
  const imagesList = Array.isArray(images) && images.length > 0
    ? images
    : ['/shopify_assets/hero.webp'];
  const imagesCount = imagesList.length;

  const [currentIndex, setCurrentIndex] = useState(initialIndex || 0);
  const [scale, setScale] = useState(initialZoom || 1.0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [thumbLoaded, setThumbLoaded] = useState(false);
  const [galleryLoaded, setGalleryLoaded] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ w: 1920, h: 1080 });

  // Refs for current values to prevent stale closures in event listeners
  const scaleRef = useRef(scale);
  const positionRef = useRef(position);
  const naturalSizeRef = useRef(naturalSize);

  scaleRef.current = scale;
  positionRef.current = position;
  naturalSizeRef.current = naturalSize;

  const containerRef = useRef(null);
  const thumbImgRef = useRef(null);
  const imageRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const positionStartRef = useRef({ x: 0, y: 0 });

  // Touch tracking refs
  const pinchStartDistRef = useRef(0);
  const pinchStartScaleRef = useRef(1.0);
  const pinchStartPosRef = useRef({ x: 0, y: 0 });
  const pinchFocalRef = useRef({ x: 0, y: 0 });
  const isPinchingRef = useRef(false);

  const touchStartRef = useRef({ x: 0, y: 0 });
  const touchCurrentRef = useRef({ x: 0, y: 0 });
  const lastTapTimeRef = useRef(0);
  const lastTapPosRef = useRef({ x: 0, y: 0 });

  // Thumbnail container ref
  const thumbnailStripRef = useRef(null);

  // Sync initial index and zoom when opened
  useEffect(() => {
    if (isOpen) {
      const validIndex = Math.min(Math.max(0, initialIndex), imagesCount - 1);
      setCurrentIndex(validIndex);

      if (initialZoom > 1.0 && initialFocalPoint) {
        setScale(initialZoom);
        setPosition(initialFocalPoint);
      } else {
        setScale(1.0);
        setPosition({ x: 0, y: 0 });
      }
    }
  }, [isOpen, initialIndex, initialZoom, initialFocalPoint, imagesCount]);

  // Synchronize progressive loading state cleanly (respects instant browser cache hits)
  useEffect(() => {
    if (!isOpen) return;
    const thumbReady = !!(thumbImgRef.current?.complete && thumbImgRef.current.naturalWidth > 0);
    const galleryReady = !!(imageRef.current?.complete && imageRef.current.naturalWidth > 0);
    setThumbLoaded(thumbReady);
    setGalleryLoaded(galleryReady);
    if (galleryReady && imageRef.current) {
      setNaturalSize({
        w: imageRef.current.naturalWidth || 1440,
        h: imageRef.current.naturalHeight || 900
      });
    } else if (thumbReady && thumbImgRef.current) {
      setNaturalSize({
        w: thumbImgRef.current.naturalWidth || 520,
        h: thumbImgRef.current.naturalHeight || 325
      });
    }
  }, [isOpen, currentIndex, imagesCount]);

  // Lock body scroll while viewer is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow || '';
      };
    }
  }, [isOpen]);

  // Preload adjacent gallery & thumb images with the EXACT same URLs displayed in the viewer
  useEffect(() => {
    if (!isOpen || imagesCount <= 1) return;
    const nextIdx = (currentIndex + 1) % imagesCount;
    const prevIdx = (currentIndex - 1 + imagesCount) % imagesCount;
    [nextIdx, prevIdx].forEach((idx) => {
      const v = getImageVariants(imagesList[idx]);
      preloadImage(v.thumb);
      preloadImage(v.gallery);
    });
  }, [isOpen, currentIndex, imagesCount, imagesList]);

  // Keep active thumbnail visible in bottom strip
  useEffect(() => {
    if (!thumbnailStripRef.current) return;
    const activeThumb = thumbnailStripRef.current.children[currentIndex];
    if (activeThumb && typeof activeThumb.scrollIntoView === 'function') {
      activeThumb.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [currentIndex]);

  // Notify parent of index change
  const changeIndex = useCallback((newIndex) => {
    setCurrentIndex(newIndex);
    setScale(1.0);
    setPosition({ x: 0, y: 0 });
    setThumbLoaded(false);
    setGalleryLoaded(false);
    if (onIndexChange) {
      onIndexChange(newIndex);
    }
  }, [onIndexChange]);

  const handleNext = useCallback(() => {
    if (imagesCount <= 1) return;
    changeIndex((currentIndex + 1) % imagesCount);
  }, [currentIndex, imagesCount, changeIndex]);

  const handlePrev = useCallback(() => {
    if (imagesCount <= 1) return;
    changeIndex((currentIndex - 1 + imagesCount) % imagesCount);
  }, [currentIndex, imagesCount, changeIndex]);

  const resetZoom = useCallback(() => {
    setIsInteracting(false);
    setScale(1.0);
    setPosition({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const currentScale = scaleRef.current;
    const newScale = Math.min(5.0, Math.round((currentScale + 0.5) * 10) / 10);
    const bounds = calculateImageBounds(rect.width, rect.height, naturalSizeRef.current.w, naturalSizeRef.current.h, newScale);
    const clampedX = Math.max(-bounds.maxX, Math.min(bounds.maxX, positionRef.current.x));
    const clampedY = Math.max(-bounds.maxY, Math.min(bounds.maxY, positionRef.current.y));
    setIsInteracting(false);
    setScale(newScale);
    setPosition({ x: clampedX, y: clampedY });
  }, []);

  const zoomOut = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const currentScale = scaleRef.current;
    const newScale = Math.max(1.0, Math.round((currentScale - 0.5) * 10) / 10);
    if (newScale <= 1.0) {
      resetZoom();
      return;
    }
    const bounds = calculateImageBounds(rect.width, rect.height, naturalSizeRef.current.w, naturalSizeRef.current.h, newScale);
    const clampedX = Math.max(-bounds.maxX, Math.min(bounds.maxX, positionRef.current.x));
    const clampedY = Math.max(-bounds.maxY, Math.min(bounds.maxY, positionRef.current.y));
    setIsInteracting(false);
    setScale(newScale);
    setPosition({ x: clampedX, y: clampedY });
  }, [resetZoom]);

  // Zoom to a specific point with a given scale
  const zoomToPoint = useCallback((clientX, clientY, targetScale) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();

    if (targetScale <= 1.0) {
      resetZoom();
      return;
    }

    const currentScale = scaleRef.current;
    const clampedTargetScale = Math.min(5.0, Math.max(1.0, targetScale));
    const focalX = clientX - rect.left - rect.width / 2;
    const focalY = clientY - rect.top - rect.height / 2;

    const ratio = clampedTargetScale / currentScale;
    const newX = focalX - (focalX - positionRef.current.x) * ratio;
    const newY = focalY - (focalY - positionRef.current.y) * ratio;

    const bounds = calculateImageBounds(rect.width, rect.height, naturalSizeRef.current.w, naturalSizeRef.current.h, clampedTargetScale);
    const clampedX = Math.max(-bounds.maxX, Math.min(bounds.maxX, newX));
    const clampedY = Math.max(-bounds.maxY, Math.min(bounds.maxY, newY));

    setIsInteracting(false);
    setScale(clampedTargetScale);
    setPosition({ x: clampedX, y: clampedY });
  }, [resetZoom]);

  // Global Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomOut();
      } else if (e.key === '0' || e.key.toLowerCase() === 'r') {
        e.preventDefault();
        resetZoom();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, handleNext, handlePrev, zoomIn, zoomOut, resetZoom]);

  // Non-passive mouse wheel zoom listener on container
  useEffect(() => {
    if (!isOpen) return;
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e) => {
      e.preventDefault();
      const rect = container.getBoundingClientRect();
      const cursorX = e.clientX - rect.left - rect.width / 2;
      const cursorY = e.clientY - rect.top - rect.height / 2;

      const currentScale = scaleRef.current;
      const currentPos = positionRef.current;
      const zoomFactor = e.deltaY < 0 ? 1.25 : 0.8;
      const nextScale = Math.min(5.0, Math.max(1.0, Math.round(currentScale * zoomFactor * 100) / 100));

      if (nextScale <= 1.05) {
        resetZoom();
        return;
      }

      const ratio = nextScale / currentScale;
      const nextX = cursorX - (cursorX - currentPos.x) * ratio;
      const nextY = cursorY - (cursorY - currentPos.y) * ratio;

      const bounds = calculateImageBounds(rect.width, rect.height, naturalSizeRef.current.w, naturalSizeRef.current.h, nextScale);
      const clampedX = Math.max(-bounds.maxX, Math.min(bounds.maxX, nextX));
      const clampedY = Math.max(-bounds.maxY, Math.min(bounds.maxY, nextY));

      setIsInteracting(false);
      setScale(nextScale);
      setPosition({ x: clampedX, y: clampedY });
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [isOpen, resetZoom]);

  // Non-passive touch listeners for mobile pinch-to-zoom and pan
  useEffect(() => {
    if (!isOpen) return;
    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = (e) => {
      if (e.touches.length === 2) {
        // Pinch start
        isPinchingRef.current = true;
        setIsInteracting(true);
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        pinchStartDistRef.current = dist > 0 ? dist : 1;
        pinchStartScaleRef.current = scaleRef.current;
        pinchStartPosRef.current = { ...positionRef.current };

        const rect = container.getBoundingClientRect();
        const midX = (t0.clientX + t1.clientX) / 2 - rect.left - rect.width / 2;
        const midY = (t0.clientY + t1.clientY) / 2 - rect.top - rect.height / 2;
        pinchFocalRef.current = { x: midX, y: midY };
      } else if (e.touches.length === 1) {
        isPinchingRef.current = false;
        const t = e.touches[0];
        const now = Date.now();
        const timeDiff = now - lastTapTimeRef.current;
        const distFromLastTap = Math.hypot(t.clientX - lastTapPosRef.current.x, t.clientY - lastTapPosRef.current.y);

        // Double-tap detection (rapid taps within 350ms, displacement < 30px)
        if (lastTapTimeRef.current > 0 && timeDiff < 350 && distFromLastTap < 30) {
          lastTapTimeRef.current = 0;
          if (scaleRef.current > 1.2) {
            resetZoom();
          } else {
            zoomToPoint(t.clientX, t.clientY, 2.5);
          }
          return;
        }

        lastTapTimeRef.current = now;
        lastTapPosRef.current = { x: t.clientX, y: t.clientY };

        touchStartRef.current = { x: t.clientX, y: t.clientY };
        touchCurrentRef.current = { x: t.clientX, y: t.clientY };
        positionStartRef.current = { ...positionRef.current };

        if (scaleRef.current > 1.05) {
          setIsInteracting(true);
        }
      }
    };

    const handleTouchMove = (e) => {
      if (isPinchingRef.current && e.touches.length === 2) {
        e.preventDefault(); // Prevent page scroll / browser gestures
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const currentDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        const ratio = currentDist / pinchStartDistRef.current;
        const nextScale = Math.min(5.0, Math.max(1.0, pinchStartScaleRef.current * ratio));

        const rect = container.getBoundingClientRect();
        const focal = pinchFocalRef.current;
        const scaleRatio = nextScale / pinchStartScaleRef.current;
        const nextX = focal.x - (focal.x - pinchStartPosRef.current.x) * scaleRatio;
        const nextY = focal.y - (focal.y - pinchStartPosRef.current.y) * scaleRatio;

        const bounds = calculateImageBounds(rect.width, rect.height, naturalSizeRef.current.w, naturalSizeRef.current.h, nextScale);
        const clampedX = Math.max(-bounds.maxX, Math.min(bounds.maxX, nextX));
        const clampedY = Math.max(-bounds.maxY, Math.min(bounds.maxY, nextY));

        setScale(nextScale);
        setPosition({ x: clampedX, y: clampedY });
      } else if (!isPinchingRef.current && e.touches.length === 1) {
        const t = e.touches[0];
        touchCurrentRef.current = { x: t.clientX, y: t.clientY };
        const dx = t.clientX - touchStartRef.current.x;
        const dy = t.clientY - touchStartRef.current.y;

        if (scaleRef.current > 1.05) {
          e.preventDefault(); // Lock scroll while moving inside zoomed image
          const rect = container.getBoundingClientRect();
          const nextX = positionStartRef.current.x + dx;
          const nextY = positionStartRef.current.y + dy;

          const bounds = calculateImageBounds(rect.width, rect.height, naturalSizeRef.current.w, naturalSizeRef.current.h, scaleRef.current);
          const clampedX = Math.max(-bounds.maxX, Math.min(bounds.maxX, nextX));
          const clampedY = Math.max(-bounds.maxY, Math.min(bounds.maxY, nextY));

          setPosition({ x: clampedX, y: clampedY });
        }
      }
    };

    const handleTouchEnd = (e) => {
      if (isPinchingRef.current && e.touches.length < 2) {
        isPinchingRef.current = false;
        setIsInteracting(false);
        if (scaleRef.current < 1.05) {
          resetZoom();
        }
      } else if (!isPinchingRef.current && e.touches.length === 0) {
        setIsInteracting(false);
        // If not zoomed, check for horizontal swipe to change images
        if (scaleRef.current <= 1.05) {
          const dx = touchCurrentRef.current.x - touchStartRef.current.x;
          const dy = touchCurrentRef.current.y - touchStartRef.current.y;
          if (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 40) {
            if (dx < 0) {
              handleNext();
            } else {
              handlePrev();
            }
          }
        }
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });
    container.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [isOpen, resetZoom, zoomToPoint, handleNext, handlePrev]);

  // Desktop Mouse Drag listener attached directly to container and window
  useEffect(() => {
    if (!isOpen) return;
    const container = containerRef.current;
    if (!container) return;

    const handleMouseDown = (e) => {
      if (e.button !== 0) return;
      if (scaleRef.current <= 1.05) return;

      e.preventDefault();
      setIsDragging(true);
      setIsInteracting(true);
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      positionStartRef.current = { ...positionRef.current };

      const onWindowMouseMove = (moveEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const dx = moveEvent.clientX - dragStartRef.current.x;
        const dy = moveEvent.clientY - dragStartRef.current.y;

        const nextX = positionStartRef.current.x + dx;
        const nextY = positionStartRef.current.y + dy;

        const bounds = calculateImageBounds(rect.width, rect.height, naturalSizeRef.current.w, naturalSizeRef.current.h, scaleRef.current);
        const clampedX = Math.max(-bounds.maxX, Math.min(bounds.maxX, nextX));
        const clampedY = Math.max(-bounds.maxY, Math.min(bounds.maxY, nextY));

        setPosition({ x: clampedX, y: clampedY });
      };

      const onWindowMouseUp = () => {
        setIsDragging(false);
        setIsInteracting(false);
        window.removeEventListener('mousemove', onWindowMouseMove);
        window.removeEventListener('mouseup', onWindowMouseUp);
      };

      window.addEventListener('mousemove', onWindowMouseMove);
      window.addEventListener('mouseup', onWindowMouseUp);
    };

    container.addEventListener('mousedown', handleMouseDown);
    return () => container.removeEventListener('mousedown', handleMouseDown);
  }, [isOpen]);

  // Double click on desktop
  const handleDoubleClick = (e) => {
    e.preventDefault();
    if (scale > 1.2) {
      resetZoom();
    } else {
      zoomToPoint(e.clientX, e.clientY, 2.5);
    }
  };

  if (!isOpen) return null;

  const currentImageUrl = imagesList[currentIndex] || '/shopify_assets/hero.webp';
  const currentVariants = getImageVariants(currentImageUrl);
  const hasAnyPreview = thumbLoaded || galleryLoaded;
  const zoomPercent = Math.round(scale * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Fullscreen Product Image Inspection Viewer"
      className="fixed inset-0 z-[9999] bg-[#09090B]/96 backdrop-blur-xl flex flex-col justify-between select-none animate-in fade-in duration-150 overflow-hidden"
    >
      {/* ========================================================= */}
      {/* 1. TOP HEADER TOOLBAR                                    */}
      {/* ========================================================= */}
      <div
        className="flex items-center justify-between px-3.5 sm:px-6 py-3 border-b border-[#232326]/70 bg-[#09090B]/90 backdrop-blur-md z-30 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Product Title, Counter & Zoom Percentage */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 pr-2">
          <span className="font-heading font-extrabold text-xs sm:text-sm text-[#FAFAFA] tracking-wide truncate max-w-[140px] sm:max-w-xs md:max-w-md">
            {productTitle}
          </span>
          {imagesCount > 1 && (
            <span className="text-[11px] sm:text-xs px-2 py-0.5 rounded-full bg-[#101013] border border-[#232326] text-[#9D9DA8] font-mono font-bold shrink-0">
              {currentIndex + 1} / {imagesCount}
            </span>
          )}
          <span
            className={`text-[11px] sm:text-xs px-2 py-0.5 rounded-full font-mono font-bold shrink-0 transition-colors ${
              scale > 1.05
                ? 'bg-[#E3AF35]/15 border border-[#E3AF35]/40 text-[#E3AF35]'
                : 'bg-[#101013] border border-[#232326] text-[#64666A]'
            }`}
          >
            {zoomPercent}%
          </span>
        </div>

        {/* Right: Inspection Controls & Close */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Zoom Out Button */}
          <button
            type="button"
            onClick={zoomOut}
            disabled={scale <= 1.0}
            title="Zoom Out (-)"
            aria-label="Zoom out"
            className="p-1.5 sm:p-2 rounded-xl bg-[#101013] hover:bg-[#17171B] border border-[#232326] text-[#9D9DA8] hover:text-[#FAFAFA] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ZoomOut className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Zoom In Button */}
          <button
            type="button"
            onClick={zoomIn}
            disabled={scale >= 5.0}
            title="Zoom In (+)"
            aria-label="Zoom in"
            className="p-1.5 sm:p-2 rounded-xl bg-[#101013] hover:bg-[#17171B] border border-[#232326] text-[#9D9DA8] hover:text-[#FAFAFA] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ZoomIn className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Reset Zoom Button */}
          <button
            type="button"
            onClick={resetZoom}
            disabled={scale <= 1.0}
            title="Reset Zoom (0 / Double-click)"
            aria-label="Reset zoom"
            className="p-1.5 sm:p-2 rounded-xl bg-[#101013] hover:bg-[#17171B] border border-[#232326] text-[#9D9DA8] hover:text-[#FAFAFA] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Open Original Full-Res in New Tab */}
          <a
            href={currentImageUrl}
            target="_blank"
            rel="noreferrer"
            title="Open original raw image in new tab"
            aria-label="Open original raw image in new tab"
            className="p-1.5 sm:p-2 rounded-xl bg-[#101013] hover:bg-[#17171B] border border-[#232326] text-[#9D9DA8] hover:text-[#FAFAFA] transition cursor-pointer hidden md:flex items-center gap-1 text-xs font-bold"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="hidden lg:inline text-[11px]">Original</span>
          </a>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            title="Close viewer (Escape)"
            aria-label="Close fullscreen viewer"
            className="p-1.5 sm:px-3 sm:py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 hover:text-white font-bold text-xs flex items-center gap-1 transition cursor-pointer ml-1"
          >
            <X className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. CENTRAL INTERACTIVE CANVAS WITH BOUNDED ZOOM & PAN    */}
      {/* ========================================================= */}
      <div
        ref={containerRef}
        onDoubleClick={handleDoubleClick}
        className={`relative flex-1 w-full h-full overflow-hidden flex items-center justify-center select-none touch-none ${
          scale > 1.05
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-zoom-in'
        }`}
      >
        {/* Blocking Shimmer ONLY if neither Stage-1 thumbnail nor Stage-2 HD is available yet */}
        {!hasAnyPreview && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 z-10 pointer-events-none">
            <Loader2 className="w-8 h-8 text-[#E3AF35] animate-spin" />
            <span className="text-xs font-medium text-[#9D9DA8]">Opening preview...</span>
          </div>
        )}

        {/* Non-blocking HD upgrade badge while Stage-1 instant preview is visible */}
        {thumbLoaded && !galleryLoaded && (
          <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-5 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 border border-[#232326] text-[10px] font-medium text-[#9D9DA8] backdrop-blur-md pointer-events-none">
            <Loader2 className="w-3 h-3 text-[#E3AF35] animate-spin" />
            <span>Upgrading HD</span>
          </div>
        )}

        {/* Ambient Backdrop Glow (reuses cached thumbnail URL) */}
        <img
          src={currentVariants.thumb}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-15 scale-125 pointer-events-none"
        />

        {/* Previous Image Navigation Arrow */}
        {imagesCount > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-black/70 hover:bg-black text-white hover:text-[#E3AF35] border border-white/20 hover:border-[#E3AF35]/50 flex items-center justify-center backdrop-blur-md transition shadow-2xl hover:scale-105 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
          </button>
        )}

        {/* Next Image Navigation Arrow */}
        {imagesCount > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-black/70 hover:bg-black text-white hover:text-[#E3AF35] border border-white/20 hover:border-[#E3AF35]/50 flex items-center justify-center backdrop-blur-md transition shadow-2xl hover:scale-105 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
          </button>
        )}

        {/* Scaled & Panned Progressive Two-Stage Image Canvas */}
        <div
          style={{
            transform: `translate3d(${position.x}px, ${position.y}px, 0px) scale(${scale})`,
            transition: isInteracting
              ? 'none'
              : 'transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
            transformOrigin: 'center center'
          }}
          className="relative max-w-full max-h-full grid place-items-center pointer-events-none"
        >
          {/* Stage 1: Instant Cached Preview (Zero delay on viewer open) */}
          <img
            ref={thumbImgRef}
            src={currentVariants.thumb}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`col-start-1 row-start-1 max-w-[92vw] max-h-[75vh] sm:max-h-[82vh] object-contain rounded-lg shadow-2xl transition-opacity duration-150 ${
              thumbLoaded && !galleryLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={(e) => {
              setThumbLoaded(true);
              if (!galleryLoaded) {
                const img = e.currentTarget;
                setNaturalSize({ w: img.naturalWidth || 520, h: img.naturalHeight || 325 });
              }
            }}
            onError={(e) => {
              if (e.currentTarget.src !== currentVariants.original && !e.currentTarget.dataset.fallbackTried) {
                e.currentTarget.dataset.fallbackTried = '1';
                e.currentTarget.src = currentVariants.original;
                return;
              }
              setThumbLoaded(true);
            }}
          />

          {/* Stage 2: Crisp 1440w Gallery WebP (Seamlessly upgrades in background) */}
          <img
            ref={imageRef}
            src={currentVariants.gallery}
            alt={productTitle}
            draggable={false}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className={`col-start-1 row-start-1 max-w-[92vw] max-h-[75vh] sm:max-h-[82vh] object-contain rounded-lg shadow-2xl transition-opacity duration-200 ${
              galleryLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={(e) => {
              setGalleryLoaded(true);
              const img = e.currentTarget;
              setNaturalSize({ w: img.naturalWidth || 1440, h: img.naturalHeight || 900 });
            }}
            onError={(e) => {
              if (e.currentTarget.src !== currentVariants.original && !e.currentTarget.dataset.fallbackTried) {
                e.currentTarget.dataset.fallbackTried = '1';
                e.currentTarget.src = currentVariants.original;
                return;
              }
              setGalleryLoaded(true);
              e.currentTarget.src = '/shopify_assets/hero.webp';
            }}
          />
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. BOTTOM THUMBNAIL STRIP & USER INTERACTION GUIDES      */}
      {/* ========================================================= */}
      <div
        className="px-3 py-2.5 sm:px-6 sm:py-3.5 border-t border-[#232326]/70 bg-[#09090B]/90 backdrop-blur-md z-30 shrink-0 flex flex-col items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Horizontal Thumbnail Strip for Multi-Image listings */}
        {imagesCount > 1 && (
          <div
            ref={thumbnailStripRef}
            className="flex items-center gap-2 overflow-x-auto max-w-full py-1 px-2 no-scrollbar scroll-smooth"
          >
            {imagesList.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => changeIndex(idx)}
                aria-label={`View screenshot ${idx + 1}`}
                className={`relative w-14 h-10 sm:w-18 sm:h-13 rounded-lg overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                  currentIndex === idx
                    ? 'border-[#E3AF35] ring-2 ring-[#E3AF35]/40 scale-105 shadow-md'
                    : 'border-[#232326] opacity-60 hover:opacity-100 hover:border-[#2E2E33]'
                }`}
              >
                <img
                  src={getImageVariants(img).thumb}
                  alt={`Thumbnail ${idx + 1}`}
                  width={72}
                  height={52}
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
            ))}
          </div>
        )}

        {/* Interaction Hints Pill */}
        <p className="text-[11px] text-[#64666A] text-center flex items-center flex-wrap justify-center gap-x-2 gap-y-1">
          <span className="hidden sm:inline">
            <strong className="text-[#FAFAFA]">Desktop:</strong> Mouse wheel to zoom • Drag to pan • Double-click for 2.5x • Arrow keys to switch • Esc to close
          </span>
          <span className="inline sm:hidden">
            <strong className="text-[#FAFAFA]">Mobile:</strong> Pinch or double-tap to zoom • Drag to pan • Swipe to switch images
          </span>
        </p>
      </div>
    </div>
  );
}

/**
 * Utility functions for parsing and rendering product media (images & videos).
 */

const preloadedUrls = new Set();

function extractUploadBaseName(uploadUrl) {
  const cleanPath = uploadUrl.split('?')[0];
  const filename = cleanPath.split('/').pop() || '';
  const dotIdx = filename.lastIndexOf('.');
  return dotIdx > 0 ? filename.slice(0, dotIdx) : filename;
}

/**
 * Returns pre-generated responsive variant URLs (thumb 520w, gallery 1440w, original)
 * for instant progressive loading on ValorVault.
 */
export function getImageVariants(url) {
  if (!url || typeof url !== 'string') {
    return {
      thumb: '/shopify_assets/hero.webp',
      gallery: '/shopify_assets/hero.webp',
      original: '/shopify_assets/hero.webp',
      srcSet: undefined
    };
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return {
      thumb: '/shopify_assets/hero.webp',
      gallery: '/shopify_assets/hero.webp',
      original: '/shopify_assets/hero.webp',
      srcSet: undefined
    };
  }

  if (trimmed === '/shopify_assets/hero.png') {
    return {
      thumb: '/shopify_assets/hero.webp',
      gallery: '/shopify_assets/hero.webp',
      original: '/shopify_assets/hero.webp',
      srcSet: undefined
    };
  }

  if (trimmed.startsWith('data:') || trimmed.endsWith('.svg') || trimmed.startsWith('/uploads/variants/')) {
    return {
      thumb: trimmed,
      gallery: trimmed,
      original: trimmed,
      srcSet: undefined
    };
  }

  // Local product uploads map directly to static cache-immutable WebP variants
  if (trimmed.startsWith('/uploads/')) {
    const baseName = extractUploadBaseName(trimmed);
    const thumb = `/uploads/variants/thumb/${baseName}.webp`;
    const gallery = `/uploads/variants/gallery/${baseName}.webp`;
    return {
      thumb,
      gallery,
      original: trimmed,
      srcSet: `${thumb} 520w, ${gallery} 1440w`
    };
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    const thumb = getOptimizedImageUrl(trimmed, { width: 520, quality: 76, format: 'webp' });
    const gallery = getOptimizedImageUrl(trimmed, { width: 1440, quality: 82, format: 'webp' });
    return {
      thumb,
      gallery,
      original: trimmed,
      srcSet: `${thumb} 520w, ${gallery} 1440w`
    };
  }

  return {
    thumb: trimmed,
    gallery: trimmed,
    original: trimmed,
    srcSet: undefined
  };
}

/**
 * Deduplicated browser image preloader (never re-fetches already-preloaded URLs)
 */
export function preloadImage(src) {
  if (!src || typeof window === 'undefined' || preloadedUrls.has(src)) return;
  preloadedUrls.add(src);
  const img = new window.Image();
  img.decoding = 'async';
  img.src = src;
}

/**
 * Returns an optimized image URL.
 * Local /uploads/ WebP requests route directly to static pre-generated variants for instant CDN/disk delivery.
 */
export function getOptimizedImageUrl(url, { width = 520, quality = 80, format = 'webp' } = {}) {
  if (!url || typeof url !== 'string') return '/shopify_assets/hero.webp';
  const trimmed = url.trim();
  if (!trimmed) return '/shopify_assets/hero.webp';

  // Inline data URIs and SVGs don't need raster optimization
  if (trimmed.startsWith('data:') || trimmed.endsWith('.svg') || trimmed.startsWith('/uploads/variants/')) {
    return trimmed;
  }

  // Map legacy png fallback to modern lightweight webp
  if (trimmed === '/shopify_assets/hero.png') return '/shopify_assets/hero.webp';

  // Fast static variant routing for local uploads when WebP is requested
  if (trimmed.startsWith('/uploads/') && format === 'webp') {
    const baseName = extractUploadBaseName(trimmed);
    if (width <= 560) {
      return `/uploads/variants/thumb/${baseName}.webp`;
    }
    if (width <= 1920) {
      return `/uploads/variants/gallery/${baseName}.webp`;
    }
  }

  // Remote images or custom transforms go through our sharp optimizer
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    const params = new URLSearchParams({
      url: trimmed,
      w: Math.min(width, 1920).toString(),
      q: Math.min(quality, 90).toString(),
      format
    });
    return `/api/images/optimized?${params.toString()}`;
  }

  return trimmed;
}

export function getYouTubeEmbedUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const match = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  if (match && match[1]) {
    return `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0&modestbranding=1`;
  }
  return null;
}

export function isDirectVideoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url.trim());
}

export function parseProductImages(imagesField) {
  if (!imagesField) return [];
  if (Array.isArray(imagesField)) return imagesField.filter(Boolean);
  if (typeof imagesField === 'string') {
    try {
      const parsed = JSON.parse(imagesField);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      // Split by newline or comma
      return imagesField.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    }
  }
  return [];
}

export function getYouTubeThumbnailUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.trim().match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  if (match && match[1]) {
    return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
  }
  return null;
}

export function isVideoUrl(url) {
  return !!getYouTubeEmbedUrl(url) || isDirectVideoUrl(url);
}

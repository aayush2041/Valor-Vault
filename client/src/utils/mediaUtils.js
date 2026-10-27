/**
 * Utility functions for parsing and rendering product media (images & videos).
 */

/**
 * Returns an optimized image URL via the high-performance sharp endpoint
 * Converts multi-megabyte PNGs into lightweight, responsive WebP images.
 */
export function getOptimizedImageUrl(url, { width = 640, quality = 80, format = 'webp' } = {}) {
  if (!url || typeof url !== 'string') return '/shopify_assets/hero.webp';
  const trimmed = url.trim();
  if (!trimmed) return '/shopify_assets/hero.webp';

  // Inline data URIs and SVGs don't need raster optimization
  if (trimmed.startsWith('data:') || trimmed.endsWith('.svg')) return trimmed;

  // Map legacy png fallback to modern lightweight webp
  if (trimmed === '/shopify_assets/hero.png') return '/shopify_assets/hero.webp';

  // Local uploads or remote images go through our high-performance sharp optimizer
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    const params = new URLSearchParams({
      url: trimmed,
      w: width.toString(),
      q: quality.toString(),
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

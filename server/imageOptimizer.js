import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, 'uploads');
const cacheDir = path.join(uploadsDir, 'cache');

if (!fs.existsSync(cacheDir)) {
  fs.mkdirSync(cacheDir, { recursive: true });
}

// In-flight deduplication map so multiple simultaneous requests for the same image/size wait for one optimization
const inFlightPromises = new Map();

/**
 * Validates and normalizes parameters
 */
function normalizeParams(query) {
  const url = (query.url || '').trim();
  let width = parseInt(query.w || query.width, 10);
  if (isNaN(width) || width <= 0) width = 640;
  if (width > 2560) width = 2560;

  let quality = parseInt(query.q || query.quality, 10);
  if (isNaN(quality) || quality <= 0) quality = 80;
  if (quality > 100) quality = 100;

  let format = (query.format || 'webp').toLowerCase();
  if (!['webp', 'jpeg', 'jpg', 'png'].includes(format)) {
    format = 'webp';
  }
  if (format === 'jpg') format = 'jpeg';

  return { url, width, quality, format };
}

/**
 * Computes deterministic hash for cache key
 */
function computeCacheHash(url, width, quality, format) {
  return crypto
    .createHash('sha256')
    .update(`${url}|${width}|${quality}|${format}`)
    .digest('hex');
}

/**
 * Resolves image input buffer from local uploads or whitelisted remote URLs
 */
async function resolveInputBuffer(imageUrl) {
  if (!imageUrl) throw new Error('Empty image URL');

  // 1. Local Uploads
  if (imageUrl.startsWith('/uploads/')) {
    const filename = path.basename(imageUrl.split('?')[0]);
    const filePath = path.join(uploadsDir, filename);

    // Guard against path traversal
    if (!filePath.startsWith(uploadsDir)) {
      throw new Error('Access denied: invalid upload path');
    }
    if (!fs.existsSync(filePath)) {
      throw new Error(`Local file not found: ${filename}`);
    }
    return await fs.promises.readFile(filePath);
  }

  // 2. Remote URLs
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    const parsed = new URL(imageUrl);
    const allowedHosts = [
      'fileserviceusprod.blob.core.windows.net',
      'www.valorvault.store',
      'valorvault.store',
      'localhost',
      '127.0.0.1'
    ];
    const isAllowed = allowedHosts.some(h => parsed.hostname === h || parsed.hostname.endsWith('.onrender.com'));
    if (!isAllowed) {
      throw new Error(`Remote host not permitted for image proxy: ${parsed.hostname}`);
    }

    const response = await fetch(imageUrl, {
      signal: AbortSignal.timeout(25000),
      headers: {
        'User-Agent': 'ValorVault-ImageOptimizer/1.0'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch remote image (status ${response.status})`);
    }

    const arrayBuf = await response.arrayBuffer();
    return Buffer.from(arrayBuf);
  }

  throw new Error(`Unsupported image source URL format: ${imageUrl}`);
}

/**
 * Optimizes an input buffer and writes to disk cache
 */
async function processBufferAndSave(inputBuffer, width, quality, format, cachePath) {
  let pipeline = sharp(inputBuffer, { failOnError: false }).rotate(); // Auto-rotate according to EXIF

  pipeline = pipeline.resize({
    width,
    withoutEnlargement: true,
    fit: 'inside'
  });

  if (format === 'webp') {
    pipeline = pipeline.webp({ quality, effort: 4 });
  } else if (format === 'jpeg') {
    pipeline = pipeline.jpeg({ quality, mozjpeg: true });
  } else if (format === 'png') {
    pipeline = pipeline.png({ quality, compressionLevel: 8 });
  }

  const outputBuffer = await pipeline.toBuffer();

  // Write atomically via temporary file
  const tempPath = `${cachePath}.${Date.now()}.${Math.random().toString(36).substring(2, 6)}.tmp`;
  try {
    await fs.promises.writeFile(tempPath, outputBuffer);
    await fs.promises.rename(tempPath, cachePath);
  } catch (err) {
    if (fs.existsSync(tempPath)) {
      try { await fs.promises.unlink(tempPath); } catch {}
    }
    throw err;
  }

  return outputBuffer;
}

/**
 * Optimizes an image and writes to disk cache
 */
async function processAndCacheImage(url, width, quality, format, cachePath) {
  const inputBuffer = await resolveInputBuffer(url);
  return await processBufferAndSave(inputBuffer, width, quality, format, cachePath);
}

/**
 * Express Route Handler: GET /api/images/optimized
 */
export async function handleOptimizedImage(req, res) {
  const { url, width, quality, format } = normalizeParams(req.query);

  if (!url) {
    return res.status(400).send('Missing url parameter');
  }

  const hash = computeCacheHash(url, width, quality, format);
  const cachePath = path.join(cacheDir, `${hash}.${format}`);
  const mimeType = format === 'jpeg' ? 'image/jpeg' : `image/${format}`;

  // If client sent If-None-Match with matching ETag, return 304 Not Modified immediately
  const clientEtag = req.headers['if-none-match'];
  if (clientEtag && clientEtag === `"${hash}"` && fs.existsSync(cachePath)) {
    return res.status(304).end();
  }

  // 1. Fast path: Cached file exists on disk
  if (fs.existsSync(cachePath)) {
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('ETag', `"${hash}"`);
    res.setHeader('X-Image-Cache', 'HIT');
    return fs.createReadStream(cachePath).pipe(res);
  }

  // 2. Slow path: Optimization required
  // Deduplicate concurrent requests for the exact same hash
  let task = inFlightPromises.get(hash);
  if (!task) {
    task = (async () => {
      try {
        return await processAndCacheImage(url, width, quality, format, cachePath);
      } finally {
        inFlightPromises.delete(hash);
      }
    })();
    inFlightPromises.set(hash, task);
  }

  try {
    const buffer = await task;
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('ETag', `"${hash}"`);
    res.setHeader('X-Image-Cache', 'MISS');
    return res.end(buffer);
  } catch (err) {
    console.error(`[ImageOptimizer] Failed to process ${url}:`, err.message);

    // Fallback: If local, stream original; if remote, redirect
    if (url.startsWith('/uploads/')) {
      const filename = path.basename(url.split('?')[0]);
      const originalPath = path.join(uploadsDir, filename);
      if (fs.existsSync(originalPath)) {
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.sendFile(originalPath);
      }
    } else if (url.startsWith('http://') || url.startsWith('https://')) {
      return res.redirect(302, url);
    }
    return res.status(404).send('Image could not be retrieved');
  }
}

/**
 * Pre-warms the image cache for all active products in the database
 */
export async function warmProductImageCache(db) {
  try {
    const rows = db.prepare("SELECT cover_image, images FROM products WHERE status = 'active'").all();
    const urls = new Set();

    for (const r of rows) {
      if (r.cover_image) urls.add(r.cover_image.trim());
      if (r.images) {
        try {
          const parsed = JSON.parse(r.images);
          if (Array.isArray(parsed)) {
            parsed.forEach(img => img && urls.add(img.trim()));
          }
        } catch {}
      }
    }

    console.log(`[ImageOptimizer] Pre-warming cache for ${urls.size} unique product images...`);

    const sizes = [
      { width: 640, quality: 80 },  // Product cards (catalog & home)
      { width: 1280, quality: 85 }, // Main hero product detail viewport
      { width: 160, quality: 75 }   // Gallery thumbnail strip
    ];

    let warmedCount = 0;
    for (const url of urls) {
      if (!url.startsWith('/uploads/') && !url.startsWith('http')) continue;

      const neededSizes = sizes.filter(({ width, quality }) => {
        const hash = computeCacheHash(url, width, quality, 'webp');
        const cachePath = path.join(cacheDir, `${hash}.webp`);
        return !fs.existsSync(cachePath);
      });

      if (neededSizes.length === 0) continue;

      try {
        const inputBuffer = await resolveInputBuffer(url);
        for (const { width, quality } of neededSizes) {
          const hash = computeCacheHash(url, width, quality, 'webp');
          const cachePath = path.join(cacheDir, `${hash}.webp`);
          await processBufferAndSave(inputBuffer, width, quality, 'webp', cachePath);
          warmedCount++;
        }
      } catch (err) {
        console.warn(`[ImageOptimizer] Could not pre-warm ${url}:`, err.message);
      }
    }
    console.log(`[ImageOptimizer] Cache pre-warming complete! Generated ${warmedCount} optimized images.`);
  } catch (err) {
    console.error('[ImageOptimizer] Pre-warming error:', err);
  }
}

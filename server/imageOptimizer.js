import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, 'uploads');
const cacheDir = path.join(uploadsDir, 'cache');
const variantsDir = path.join(uploadsDir, 'variants');
const thumbVariantDir = path.join(variantsDir, 'thumb');
const galleryVariantDir = path.join(variantsDir, 'gallery');

for (const dir of [cacheDir, thumbVariantDir, galleryVariantDir]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export const VARIANT_PRESETS = {
  thumb: { width: 520, quality: 76, maxBytes: 80 * 1024, dir: thumbVariantDir },
  gallery: { width: 1440, quality: 82, maxBytes: 350 * 1024, dir: galleryVariantDir }
};

// In-flight deduplication map so multiple simultaneous requests for the same image/size wait for one optimization
const inFlightPromises = new Map();

/**
 * Resolves the clean base filename (without extension) for a local /uploads/ path
 */
function getUploadBaseName(filename) {
  const clean = path.basename(filename.split('?')[0]);
  return path.basename(clean, path.extname(clean));
}

/**
 * Finds the original source upload file matching a base name
 */
function findSourceUploadByBase(baseName) {
  const candidates = ['.webp', '.png', '.jpg', '.jpeg', '.gif'];
  for (const ext of candidates) {
    const candidatePath = path.join(uploadsDir, `${baseName}${ext}`);
    if (candidatePath.startsWith(uploadsDir) && fs.existsSync(candidatePath)) {
      return candidatePath;
    }
  }
  return null;
}

/**
 * Generates or ensures static WebP thumb (520w) and gallery (1440w) variants for a local upload file
 */
export async function ensureUploadVariants(sourceFilePath) {
  if (!sourceFilePath || !fs.existsSync(sourceFilePath)) return null;
  const baseName = getUploadBaseName(sourceFilePath);
  const inputBuffer = await fs.promises.readFile(sourceFilePath);
  const meta = await sharp(inputBuffer, { failOnError: false }).metadata();
  const isSourceWebp = path.extname(sourceFilePath).toLowerCase() === '.webp';

  const results = {};

  for (const [tier, cfg] of Object.entries(VARIANT_PRESETS)) {
    const targetPath = path.join(cfg.dir, `${baseName}.webp`);
    if (fs.existsSync(targetPath)) {
      results[tier] = `/uploads/variants/${tier}/${baseName}.webp`;
      continue;
    }

    let outputBuffer;
    // If original gallery asset is already an appropriately sized compact WebP, copy cleanly to avoid re-encode bloat
    if (
      tier === 'gallery' &&
      isSourceWebp &&
      meta.width &&
      meta.width <= 1600 &&
      inputBuffer.length <= cfg.maxBytes
    ) {
      outputBuffer = inputBuffer;
    } else {
      let quality = cfg.quality;
      const buildPipeline = (q) =>
        sharp(inputBuffer, { failOnError: false })
          .rotate()
          .resize({ width: cfg.width, withoutEnlargement: true, fit: 'inside' })
          .webp({ quality: q, effort: 5 });

      outputBuffer = await buildPipeline(quality).toBuffer();

      // Adaptive step-down only if needed to meet maxBytes while preserving sharp readability
      if (outputBuffer.length > cfg.maxBytes && quality > 74) {
        const stepped = await buildPipeline(75).toBuffer();
        if (stepped.length < outputBuffer.length) {
          outputBuffer = stepped;
        }
      }

      // If gallery variant somehow became larger than already-WebP <=1920px original under 425KB, keep smaller buffer
      if (
        tier === 'gallery' &&
        isSourceWebp &&
        meta.width &&
        meta.width <= 1920 &&
        inputBuffer.length < outputBuffer.length &&
        inputBuffer.length <= 425 * 1024
      ) {
        outputBuffer = inputBuffer;
      }
    }

    const tempPath = `${targetPath}.${Date.now()}.${Math.random().toString(36).substring(2, 6)}.tmp`;
    try {
      await fs.promises.writeFile(tempPath, outputBuffer);
      await fs.promises.rename(tempPath, targetPath);
    } catch (err) {
      if (fs.existsSync(tempPath)) {
        try { await fs.promises.unlink(tempPath); } catch {}
      }
      throw err;
    }

    results[tier] = `/uploads/variants/${tier}/${baseName}.webp`;
  }

  return results;
}

/**
 * Resolves static pre-generated variant path for a local /uploads/ URL if available
 */
function resolveStaticVariantPath(url, width, format) {
  if (format !== 'webp' || !url.startsWith('/uploads/') || url.startsWith('/uploads/variants/')) {
    return null;
  }
  const baseName = getUploadBaseName(url);
  if (width <= 560) {
    const thumbPath = path.join(thumbVariantDir, `${baseName}.webp`);
    if (fs.existsSync(thumbPath)) return thumbPath;
  } else if (width <= 1920) {
    const galleryPath = path.join(galleryVariantDir, `${baseName}.webp`);
    if (fs.existsSync(galleryPath)) return galleryPath;
  }
  return null;
}

/**
 * Validates and normalizes parameters
 */
function normalizeParams(query) {
  const url = (query.url || '').trim();
  let width = parseInt(query.w || query.width, 10);
  if (isNaN(width) || width <= 0) width = 520;
  if (width > 1920) width = 1920;

  let quality = parseInt(query.q || query.quality, 10);
  if (isNaN(quality) || quality <= 0) quality = 80;
  if (quality > 92) quality = 92;

  let format = (query.format || 'webp').toLowerCase();
  if (!['webp', 'avif', 'jpeg', 'jpg', 'png'].includes(format)) {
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
    const rel = imageUrl.replace(/^\/uploads\//, '').split('?')[0];
    const filePath = path.resolve(uploadsDir, rel);

    // Guard against path traversal
    if (!filePath.startsWith(uploadsDir)) {
      throw new Error('Access denied: invalid upload path');
    }
    if (!fs.existsSync(filePath)) {
      throw new Error(`Local file not found: ${rel}`);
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
  } else if (format === 'avif') {
    pipeline = pipeline.avif({ quality: Math.max(55, quality - 12), effort: 4 });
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
 * Express Fallback Handler: GET /uploads/variants/:tier/:file.webp
 * Serves pre-generated static variants or generates them on-demand if missing.
 */
export async function handleVariantImage(req, res) {
  const tier = req.params[0];
  const baseName = req.params[1];
  const cfg = VARIANT_PRESETS[tier];
  if (!cfg || !baseName || baseName.includes('..') || baseName.includes('/')) {
    return res.status(404).send('Variant not found');
  }

  const targetPath = path.join(cfg.dir, `${baseName}.webp`);
  if (fs.existsSync(targetPath)) {
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Image-Cache', 'VARIANT-HIT');
    return fs.createReadStream(targetPath).pipe(res);
  }

  const sourcePath = findSourceUploadByBase(baseName);
  if (!sourcePath) {
    return res.status(404).send('Source upload not found');
  }

  const key = `variant:${tier}:${baseName}`;
  let task = inFlightPromises.get(key);
  if (!task) {
    task = (async () => {
      try {
        await ensureUploadVariants(sourcePath);
      } finally {
        inFlightPromises.delete(key);
      }
    })();
    inFlightPromises.set(key, task);
  }

  try {
    await task;
    if (fs.existsSync(targetPath)) {
      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Image-Cache', 'VARIANT-GENERATED');
      return fs.createReadStream(targetPath).pipe(res);
    }
    return res.sendFile(sourcePath);
  } catch (err) {
    console.error(`[ImageOptimizer] Variant fallback failed for ${baseName}:`, err.message);
    return res.sendFile(sourcePath);
  }
}

/**
 * Express Route Handler: GET /api/images/optimized
 */
export async function handleOptimizedImage(req, res) {
  const { url, width, quality, format } = normalizeParams(req.query);

  if (!url) {
    return res.status(400).send('Missing url parameter');
  }

  // 0. Instant Fast-Path: Serve pre-generated static WebP variant if matched
  const staticVariantPath = resolveStaticVariantPath(url, width, format);
  if (staticVariantPath) {
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Image-Cache', 'VARIANT-HIT');
    return fs.createReadStream(staticVariantPath).pipe(res);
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
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        return res.sendFile(originalPath);
      }
    } else if (url.startsWith('http://') || url.startsWith('https://')) {
      return res.redirect(302, url);
    }
    return res.status(404).send('Image could not be retrieved');
  }
}

/**
 * Ensures pre-generated static variants exist for all active products without wasting boot CPU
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

    let generated = 0;
    for (const url of urls) {
      if (url.startsWith('/uploads/') && !url.startsWith('/uploads/variants/')) {
        const baseName = getUploadBaseName(url);
        const thumbMissing = !fs.existsSync(path.join(thumbVariantDir, `${baseName}.webp`));
        const galleryMissing = !fs.existsSync(path.join(galleryVariantDir, `${baseName}.webp`));
        if (!thumbMissing && !galleryMissing) continue;

        const sourcePath = findSourceUploadByBase(baseName);
        if (sourcePath) {
          try {
            await ensureUploadVariants(sourcePath);
            generated++;
          } catch (err) {
            console.warn(`[ImageOptimizer] Could not build variants for ${url}:`, err.message);
          }
        }
      }
    }
    console.log(`[ImageOptimizer] Variant check complete for ${urls.size} product images (${generated} newly generated).`);
  } catch (err) {
    console.error('[ImageOptimizer] Pre-warming error:', err);
  }
}

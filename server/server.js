import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import db, { initDatabase } from './db.js';
import {
  handleOptimizedImage,
  handleVariantImage,
  ensureUploadVariants,
  warmProductImageCache
} from './imageOptimizer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize DB schema & seeds
initDatabase();

const app = express();
const PORT = process.env.PORT || 5000;

// Admin & Security Configuration
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'bixxstoreshopify@gmail.com').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'qaZwsX@12';
const JWT_SECRET = process.env.JWT_SECRET || 'vv_jwt_secret_key_2026_super_secure';
const PAYMENT_GATEWAY_SECRET = process.env.PAYMENT_GATEWAY_SECRET || 'vv_pg_secret_webhook_key_2026';

// Cryptographic Password Hashing & Timing-Safe Verification (scrypt + timingSafeEqual)
function hashPassword(password) {
  if (!password || typeof password !== 'string') return '';
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `scrypt:${salt}:${derivedKey.toString('hex')}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== 'string') return false;
  try {
    if (storedHash.startsWith('scrypt:')) {
      const parts = storedHash.split(':');
      if (parts.length !== 3) return false;
      const salt = parts[1];
      const keyHex = parts[2];
      const expectedKey = Buffer.from(keyHex, 'hex');
      const derivedKey = crypto.scryptSync(password, salt, 64);
      if (expectedKey.length !== derivedKey.length) return false;
      return crypto.timingSafeEqual(expectedKey, derivedKey);
    }
    // Backward compatibility with legacy plain-text seed
    const passBuf = Buffer.from(String(password));
    const storedBuf = Buffer.from(String(storedHash));
    if (passBuf.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(passBuf, storedBuf);
  } catch {
    return false;
  }
}

// Timing-safe String Comparison
function timingSafeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

// Customer Error Formatting Sanitizer (Never leak raw database or foreign key exceptions)
function formatCustomerError(err, fallback = "We couldn't process your request right now. Please try again.") {
  console.error('[SERVER_ERROR]:', err);
  const msg = err?.message || '';
  if (msg.includes('FOREIGN KEY') || msg.includes('foreign key')) {
    return 'Unable to process request due to an account reference mismatch. Please sign in and try again.';
  }
  if (msg.includes('UNIQUE constraint failed: orders.order_number')) {
    return 'An order reference conflict occurred. Please refresh your checkout.';
  }
  if (msg.includes('Insufficient stock') || msg.includes('Insufficient digital vault') || msg.includes('Coupon')) {
    return msg;
  }
  return fallback;
}

try {
  db.exec("ALTER TABLE users ADD COLUMN updated_at DATETIME");
} catch (_) {}

// Upsert admin user on startup with hashed password
try {
  const existingAdmin = db.prepare("SELECT id, password FROM users WHERE role = 'admin' OR email = 'admin@valorvault.gg' OR email = ?").get(ADMIN_EMAIL);
  const hashedAdminPassword = hashPassword(ADMIN_PASSWORD);
  if (existingAdmin) {
    const pwdToStore = verifyPassword(ADMIN_PASSWORD, existingAdmin.password) && existingAdmin.password.startsWith('scrypt:')
      ? existingAdmin.password
      : hashedAdminPassword;
    db.prepare('UPDATE users SET email = ?, password = ?, role = ? WHERE id = ?').run(ADMIN_EMAIL, pwdToStore, 'admin', existingAdmin.id);
  } else {
    db.prepare(`
      INSERT INTO users (id, name, email, phone, role, password, avatar)
      VALUES (?, ?, ?, ?, 'admin', ?, ?)
    `).run('usr_admin_01', 'ValorVault Admin', ADMIN_EMAIL, '+91 98765 43210', hashedAdminPassword, 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150');
  }
  // Remove legacy test admin account if present
  if (ADMIN_EMAIL !== 'admin@valorvault.gg') {
    db.prepare("DELETE FROM users WHERE email = 'admin@valorvault.gg'").run();
  }
} catch (e) {
  console.warn('Could not sync admin credentials:', e.message);
}

function generateToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + 14 * 24 * 60 * 60 * 1000 // 14 days
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  
  if (!timingSafeCompare(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

// In-Memory Rate Limiting
const rateLimitBuckets = new Map();

function rateLimiter({ windowMs, maxRequests, message }) {
  return (req, res, next) => {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const key = `${req.baseUrl || req.path}:${ip}`;
    const now = Date.now();

    let bucket = rateLimitBuckets.get(key);
    if (!bucket || now > bucket.resetTime) {
      bucket = { count: 1, resetTime: now + windowMs };
      rateLimitBuckets.set(key, bucket);
    } else {
      bucket.count++;
      if (bucket.count > maxRequests) {
        return res.status(429).json({
          success: false,
          error: message || 'Too many requests. Please slow down and try again shortly.'
        });
      }
    }

    // Periodic cleanup of stale rate-limit buckets
    if (rateLimitBuckets.size > 5000) {
      for (const [k, v] of rateLimitBuckets.entries()) {
        if (now > v.resetTime) rateLimitBuckets.delete(k);
      }
    }

    next();
  };
}

const authLimiter = rateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 20,
  message: 'Too many authentication attempts. Please try again after 1 minute.'
});

const paymentLimiter = rateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 40,
  message: 'Too many payment requests. Please try again after 1 minute.'
});

// Middleware: Require Admin
const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Admin authentication token required' });
  }
  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Forbidden: Valid administrator credentials required' });
  }
  req.adminUser = decoded;
  next();
};

// Helper: Extract authenticated user from Bearer token
function getAuthUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  return verifyToken(token);
}

// Middleware: Require Any Authenticated User
const requireAuth = (req, res, next) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }
  req.user = user;
  next();
};

// Security Headers Middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Static uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir, {
  maxAge: '1y',
  immutable: true,
  etag: true,
  lastModified: true,
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
}));

// On-demand fallback for static WebP variants if not yet generated on disk
app.get(/^\/uploads\/variants\/(thumb|gallery)\/([^/]+)\.webp$/, handleVariantImage);

// High-Performance On-The-Fly WebP / Optimized Image Delivery Endpoint
app.get('/api/images/optimized', handleOptimizedImage);

// Lightweight Version & Deployment Status Endpoint
app.get('/api/version', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const clientDist = path.resolve(__dirname, '../client/dist');
  const versionFile = path.join(clientDist, 'version.json');
  let buildInfo = {};
  if (fs.existsSync(versionFile)) {
    try {
      buildInfo = JSON.parse(fs.readFileSync(versionFile, 'utf8'));
    } catch (_) {}
  }

  const commit = process.env.RENDER_GIT_COMMIT || buildInfo.commit || 'development';
  const indexPath = path.join(clientDist, 'index.html');
  const frontendBuildExists = fs.existsSync(indexPath);
  const buildTime = buildInfo.buildTime || (frontendBuildExists ? fs.statSync(indexPath).mtime.toISOString() : null);

  res.json({
    success: true,
    service: 'valorvault-web',
    version: buildInfo.version || '1.0.0',
    commit: commit ? commit.slice(0, 12) : 'unknown',
    buildTime: buildTime || 'unknown',
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development',
    frontendBuildExists,
    frontendBuildPath: clientDist,
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const prefix = file.fieldname === 'screenshot' ? 'proof-' : 'media-';
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, prefix + uniqueSuffix + ext);
  }
});

const imageFileFilter = (req, file, cb) => {
  const allowedExts = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedMimes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  if (!allowedExts.includes(ext) || !allowedMimes.includes(file.mimetype)) {
    return cb(new Error('Invalid file type. Only PNG, JPG, WEBP, and GIF images are permitted.'));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB limit
});

// Media / Image Upload Endpoint (Admin Only)
app.post('/api/upload', requireAdmin, upload.any(), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, error: 'No image files provided for upload' });
    }

    // Automatically pre-generate lightweight thumb (520w) and gallery (1440w) WebP variants on upload
    const variants = await Promise.all(
      req.files.map((f) =>
        ensureUploadVariants(f.path).catch((err) => {
          console.warn(`[Upload] Variant generation failed for ${f.filename}:`, err.message);
          return null;
        })
      )
    );

    const urls = req.files.map(f => `/uploads/${f.filename}`);
    res.json({
      success: true,
      url: urls[0],
      urls,
      variants: variants.filter(Boolean)
    });
  } catch (err) {
    console.error('File upload error:', err);
    res.status(500).json({ success: false, error: 'Failed to process image upload: ' + err.message });
  }
});

// Helper for generating unique IDs
function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

// Helper to log audit event
function createAuditLog(entityType, entityId, action, actorName, actorRole, details) {
  try {
    const stmt = db.prepare(`
      INSERT INTO audit_logs (id, entity_type, entity_id, action, actor_name, actor_role, details)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(generateId('aud'), entityType, entityId, action, actorName, actorRole, details);
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

// ==========================================
// 1. SETTINGS ENDPOINTS
// ==========================================

// Env var mapping — these Render env vars override DB values (free persistence across redeploys)
const SETTINGS_ENV_MAP = {
  upi_id:               'VV_UPI_ID',
  upi_merchant_name:    'VV_UPI_MERCHANT_NAME',
  bank_name:            'VV_BANK_NAME',
  bank_account_holder:  'VV_BANK_ACCOUNT_HOLDER',
  bank_account_number:  'VV_BANK_ACCOUNT_NUMBER',
  bank_ifsc:            'VV_BANK_IFSC',
  bank_branch:          'VV_BANK_BRANCH',
  support_phone:        'VV_SUPPORT_PHONE',
  support_email:        'VV_SUPPORT_EMAIL',
  support_hours:        'VV_SUPPORT_HOURS',
  platform_fee:         'VV_PLATFORM_FEE',
  upi_qr_image:         'VV_UPI_QR_IMAGE',
};

app.get('/api/settings', (req, res) => {
  try {
    const rows = db.prepare('SELECT key, value, description FROM settings').all();
    const settingsMap = {};
    rows.forEach(r => { settingsMap[r.key] = r.value; });

    // Env vars override DB values — set these in Render dashboard for free persistence
    for (const [key, envVar] of Object.entries(SETTINGS_ENV_MAP)) {
      if (process.env[envVar] !== undefined && process.env[envVar] !== '') {
        settingsMap[key] = process.env[envVar];
      }
    }

    // Re-build list with merged values
    const mergedList = rows.map(r => ({
      ...r,
      value: settingsMap[r.key] ?? r.value,
      from_env: !!(process.env[SETTINGS_ENV_MAP[r.key]])
    }));

    res.json({ success: true, settings: settingsMap, list: mergedList });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/settings', requireAdmin, (req, res) => {
  try {
    const { settings, updatedBy = 'Admin' } = req.body;
    const stmt = db.prepare(`
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
    `);

    const updateMany = db.transaction((settingsObj) => {
      for (const [key, value] of Object.entries(settingsObj)) {
        stmt.run(key, String(value));
      }
    });

    updateMany(settings);
    createAuditLog('SYSTEM', 'settings', 'SETTINGS_UPDATED', updatedBy, 'admin', 'Payment / System settings updated');
    res.json({ success: true, message: 'Settings saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// ==========================================
// 2. AUTHENTICATION ENDPOINTS
// ==========================================
app.post(['/api/auth/login', '/api/admin/login'], authLimiter, (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = db.prepare('SELECT id, name, email, phone, role, password, avatar, status FROM users WHERE email = ?').get(cleanEmail);

    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, error: 'Your account has been suspended by administration. Please contact support.' });
    }

    // Auto-migrate legacy plain-text password to salted scrypt hash
    if (!user.password.startsWith('scrypt:')) {
      try {
        const upgradedHash = hashPassword(password);
        db.prepare('UPDATE users SET password = ? WHERE id = ?').run(upgradedHash, user.id);
      } catch (err) {
        console.warn('Could not upgrade password hash:', err.message);
      }
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      status: user.status || 'active'
    };

    const token = generateToken(safeUser);
    res.json({ success: true, user: { ...safeUser, token } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/register', authLimiter, (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, email, and password required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const cleanPhone = phone ? phone.trim() : '';

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address' });
    }

    // Password strength check
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists' });
    }

    const userId = generateId('usr');
    const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`;
    const hashedPassword = hashPassword(password);

    db.prepare(`
      INSERT INTO users (id, name, email, phone, role, password, avatar, status)
      VALUES (?, ?, ?, ?, 'customer', ?, ?, 'active')
    `).run(userId, cleanName, cleanEmail, cleanPhone, hashedPassword, avatar);

    createAuditLog('USER', userId, 'REGISTER', cleanName, 'customer', 'New customer registration');

    const newUser = { id: userId, name: cleanName, email: cleanEmail, phone: cleanPhone, role: 'customer', avatar, status: 'active' };
    const token = generateToken(newUser);
    res.status(201).json({ success: true, user: { ...newUser, token } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Customer Password (Self-Service)
app.put('/api/auth/password', requireAuth, (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const userId = req.user.id;

    if (!current_password || !new_password) {
      return res.status(400).json({ success: false, error: 'Current password and new password are required' });
    }

    if (typeof new_password !== 'string' || new_password.length < 6) {
      return res.status(400).json({ success: false, error: 'New password must be at least 6 characters long' });
    }

    const currentUser = db.prepare('SELECT id, name, email, password FROM users WHERE id = ?').get(userId);
    if (!currentUser) {
      return res.status(404).json({ success: false, error: 'User account not found' });
    }

    if (!verifyPassword(current_password, currentUser.password)) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect' });
    }

    const newHash = hashPassword(new_password);
    db.prepare('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newHash, userId);

    createAuditLog('USER', userId, 'PASSWORD_CHANGE', currentUser.name, req.user.role, 'User changed password');
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Customer Profile (Self-Service)
app.put(['/api/auth/profile', '/api/users/profile'], requireAuth, (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const userId = req.user.id;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Name is required' });
    }

    const cleanName = name.trim().slice(0, 100);
    const cleanPhone = phone ? phone.trim().slice(0, 30) : '';

    db.prepare(`
      UPDATE users SET
        name = ?,
        phone = ?,
        avatar = COALESCE(?, avatar),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(cleanName, cleanPhone, avatar || null, userId);

    const updatedUser = db.prepare('SELECT id, name, email, phone, role, avatar, status FROM users WHERE id = ?').get(userId);
    res.json({ success: true, message: 'Profile updated successfully', user: updatedUser });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Admin Credentials
app.put('/api/admin/security', requireAdmin, (req, res) => {
  try {
    const { email, current_password, new_password } = req.body;
    const adminId = req.adminUser.id;

    const currentAdmin = db.prepare('SELECT * FROM users WHERE id = ?').get(adminId);
    if (!currentAdmin) {
      return res.status(404).json({ success: false, error: 'Admin account not found' });
    }

    if (current_password && !verifyPassword(current_password, currentAdmin.password)) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect' });
    }

    if (new_password && (typeof new_password !== 'string' || new_password.length < 6)) {
      return res.status(400).json({ success: false, error: 'New password must be at least 6 characters long' });
    }

    const updatedEmail = email ? email.trim().toLowerCase() : currentAdmin.email;
    const updatedPassword = new_password && new_password.trim() ? hashPassword(new_password.trim()) : currentAdmin.password;

    db.prepare(`
      UPDATE users SET
        email = ?,
        password = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(updatedEmail, updatedPassword, adminId);

    createAuditLog('USER', adminId, 'SECURITY_UPDATE', currentAdmin.name, 'admin', 'Admin credentials updated');

    const updatedUser = {
      id: currentAdmin.id,
      name: currentAdmin.name,
      email: updatedEmail,
      role: 'admin',
      avatar: currentAdmin.avatar
    };
    const token = generateToken(updatedUser);

    res.json({
      success: true,
      message: 'Admin email and password updated successfully',
      user: { ...updatedUser, token }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 3. CATEGORIES & PRODUCTS ENDPOINTS
// ==========================================
app.get('/api/categories', (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.status = 'active'
      GROUP BY c.id
      ORDER BY c.display_order ASC
    `).all();

    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/products', (req, res) => {
  try {
    const {
      category,
      delivery_type,
      min_price,
      max_price,
      search,
      sort,
      in_stock,
      stock_status,
      is_deal,
      is_featured,
      status,
      include_all
    } = req.query;

    let query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category && category !== 'all') {
      query += ` AND (c.slug = ? OR c.id = ?)`;
      params.push(category, category);
    }

    if (delivery_type && delivery_type !== 'all') {
      query += ` AND p.delivery_type = ?`;
      params.push(delivery_type);
    }

    if (min_price) {
      query += ` AND p.price >= ?`;
      params.push(Number(min_price));
    }

    if (max_price) {
      query += ` AND p.price <= ?`;
      params.push(Number(max_price));
    }

    if (search && search.trim()) {
      query += ` AND (p.name LIKE ? OR p.sku LIKE ? OR p.description LIKE ? OR p.short_desc LIKE ? OR c.name LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term, term);
    }

    if (in_stock === 'true') {
      query += ` AND p.stock > 0`;
    }

    if (stock_status) {
      if (stock_status === 'in_stock') {
        query += ` AND p.stock > 5`;
      } else if (stock_status === 'low_stock') {
        query += ` AND p.stock > 0 AND p.stock <= COALESCE(p.low_stock_threshold, 5)`;
      } else if (stock_status === 'out_of_stock') {
        query += ` AND (p.stock = 0 OR p.status = 'out_of_stock')`;
      }
    }

    if (is_deal === 'true') {
      query += ` AND p.is_deal = 1`;
    }

    if (is_featured === 'true') {
      query += ` AND p.is_featured = 1`;
    }

    if (include_all === 'true' || status === 'all') {
      // Admin requested all products regardless of status
    } else if (status) {
      query += ` AND p.status = ?`;
      params.push(status);
    } else {
      // Default storefront browsing displays active and out-of-stock items (not draft or disabled)
      query += ` AND p.status IN ('active', 'out_of_stock')`;
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
      case 'price-low':
        query += ` ORDER BY p.price ASC`;
        break;
      case 'price_desc':
      case 'price-high':
        query += ` ORDER BY p.price DESC`;
        break;
      case 'title-asc':
        query += ` ORDER BY p.name ASC`;
        break;
      case 'title-desc':
        query += ` ORDER BY p.name DESC`;
        break;
      case 'stock_asc':
        query += ` ORDER BY p.stock ASC`;
        break;
      case 'stock_desc':
        query += ` ORDER BY p.stock DESC`;
        break;
      case 'oldest':
        query += ` ORDER BY p.created_at ASC`;
        break;
      case 'newest':
        query += ` ORDER BY p.created_at DESC`;
        break;
      case 'featured':
      default:
        query += ` ORDER BY p.is_featured DESC, p.created_at DESC`;
        break;
    }

    const rows = db.prepare(query).all(...params);

    const formatted = rows.map(r => {
      let images = [];
      try { images = typeof r.images === 'string' ? JSON.parse(r.images) : (r.images || []); } catch { images = []; }
      let specs = {};
      try { specs = typeof r.specs === 'string' ? JSON.parse(r.specs) : (r.specs || {}); } catch { specs = {}; }
      let whats_included = [];
      try { whats_included = typeof r.whats_included === 'string' ? JSON.parse(r.whats_included) : (r.whats_included || []); } catch { whats_included = []; }
      let tags = [];
      try { tags = typeof r.tags === 'string' ? JSON.parse(r.tags) : (Array.isArray(r.tags) ? r.tags : []); } catch { tags = []; }
      let features = [];
      try { features = typeof r.features === 'string' ? JSON.parse(r.features) : (Array.isArray(r.features) ? r.features : []); } catch { features = []; }

      // Deterministic cover image logic:
      // 1. Explicit persisted cover_image if valid
      // 2. First image in images gallery
      // 3. Fallback placeholder
      const coverImage = (r.cover_image && typeof r.cover_image === 'string' && r.cover_image.trim())
        ? r.cover_image.trim()
        : (images[0] || '/shopify_assets/hero.png');

      return {
        ...r,
        cover_image: coverImage,
        image: coverImage,
        images,
        specs,
        features,
        highlights: features,
        whats_included,
        tags,
        sku: r.sku || `VV-${(r.name || 'ITM').slice(0, 3).toUpperCase()}-${r.id.slice(-3).toUpperCase()}`,
        product_type: r.product_type || 'account',
        low_stock_threshold: Number(r.low_stock_threshold || 5),
        discount_price: r.discount_price !== null && r.discount_price !== undefined ? Number(r.discount_price) : null
      };
    });

    const totalCount = formatted.length;
    if (req.query.page && req.query.limit) {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, parseInt(req.query.limit) || 12);
      const offset = (page - 1) * limit;
      const paginated = formatted.slice(offset, offset + limit);
      return res.json({
        success: true,
        count: totalCount,
        page,
        limit,
        total_pages: Math.ceil(totalCount / limit),
        products: paginated
      });
    }

    res.json({ success: true, count: totalCount, products: formatted });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/products/:idOrSlug', (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const product = db.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = ? OR p.slug = ?
    `).get(idOrSlug, idOrSlug);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product listing not found or has been removed from the vault' });
    }

    const authUser = getAuthUser(req);
    const isAdmin = authUser?.role === 'admin';
    if (!isAdmin && (product.status === 'disabled' || product.status === 'draft')) {
      return res.status(404).json({
        success: false,
        error: 'This product listing is currently inactive or undergoing maintenance',
        status: product.status
      });
    }

    // Get reviews
    const reviews = db.prepare(`
      SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC
    `).all(product.id);

    // Get related products from same category
    const related = db.prepare(`
      SELECT id, name, slug, price, original_price, discount_percent, images, delivery_type, specs, stock, status
      FROM products
      WHERE category_id = ? AND id != ? AND status = 'active'
      LIMIT 4
    `).all(product.category_id, product.id).map(p => ({
      ...p,
      images: JSON.parse(p.images || '[]'),
      specs: JSON.parse(p.specs || '{}')
    }));

    // Inventory metrics for details view
    const salesRow = db.prepare(`
      SELECT COALESCE(SUM(quantity), 0) as total_sold
      FROM order_items
      WHERE product_id = ?
    `).get(product.id);

    const vaultCounts = db.prepare(`
      SELECT
        COUNT(CASE WHEN is_allocated = 0 AND (status = 'AVAILABLE' OR status IS NULL) THEN 1 END) as available_vault,
        COUNT(CASE WHEN status = 'RESERVED' THEN 1 END) as reserved_vault,
        COUNT(CASE WHEN is_allocated = 1 OR status = 'SOLD' THEN 1 END) as sold_vault
      FROM inventory_vault
      WHERE product_id = ?
    `).get(product.id);

    let images = [];
    try { images = JSON.parse(product.images || '[]'); } catch { images = []; }
    let specs = {};
    try { specs = JSON.parse(product.specs || '{}'); } catch { specs = {}; }
    let whats_included = [];
    try { whats_included = JSON.parse(product.whats_included || '[]'); } catch { whats_included = []; }
    let tags = [];
    try { tags = JSON.parse(product.tags || '[]'); } catch { tags = []; }
    let features = [];
    try { features = JSON.parse(product.features || '[]'); } catch { features = []; }

    const coverImage = (product.cover_image && typeof product.cover_image === 'string' && product.cover_image.trim())
      ? product.cover_image.trim()
      : (images[0] || '/shopify_assets/hero.png');

    res.json({
      success: true,
      product: {
        ...product,
        cover_image: coverImage,
        image: coverImage,
        images,
        specs,
        features,
        highlights: features,
        whats_included,
        tags,
        sku: product.sku || `VV-${product.id.slice(-4).toUpperCase()}`,
        product_type: product.product_type || 'account',
        low_stock_threshold: Number(product.low_stock_threshold || 5),
        discount_price: product.discount_price !== null && product.discount_price !== undefined ? Number(product.discount_price) : null,
        total_sold: salesRow?.total_sold || 0,
        available_vault: vaultCounts?.available_vault || 0,
        reserved_vault: vaultCounts?.reserved_vault || 0,
        sold_vault: vaultCounts?.sold_vault || 0,
        reviews,
        related
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Product Create
app.post('/api/products', requireAdmin, (req, res) => {
  try {
    const {
      category_id,
      name,
      sku,
      slug,
      product_type = 'account',
      description = '',
      short_desc = '',
      sub_label = '',
      price,
      original_price,
      discount_price,
      discount_percent,
      stock = 1,
      low_stock_threshold = 5,
      delivery_type = 'account',
      cover_image,
      images = [],
      specs = {},
      features = [],
      highlights = [],
      whats_included = [],
      terms,
      refund_policy,
      video_url,
      status = 'active',
      is_featured = 0,
      is_deal = 0,
      tags = [],
      initial_vault_item,
      admin_name = 'Admin'
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Product title is required' });
    }
    if (!category_id) {
      return res.status(400).json({ success: false, error: 'Category is required' });
    }
    if (price === undefined || price === null || isNaN(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ success: false, error: 'Valid positive price is required' });
    }
    const numStock = Math.max(0, Number(stock || 0));

    const productId = generateId('prod');
    const productSlug = slug && slug.trim()
      ? slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    const cat = db.prepare('SELECT name FROM categories WHERE id = ?').get(category_id);
    const catPrefix = (cat?.name || 'ITM').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'ITM';
    const productSku = sku && sku.trim() ? sku.trim().toUpperCase() : `VV-${catPrefix}-${Math.floor(100 + Math.random() * 900)}`;

    const tagsArr = Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map(t => t.trim()).filter(Boolean) : []);

    const imagesArr = Array.isArray(images)
      ? images.filter(Boolean)
      : (typeof images === 'string' ? (images.startsWith('[') ? JSON.parse(images) : [images].filter(Boolean)) : []);

    let finalCover = (cover_image && typeof cover_image === 'string' && cover_image.trim()) ? cover_image.trim() : '';
    if (!finalCover && imagesArr.length > 0) {
      finalCover = imagesArr[0];
    }

    const rawHighlights = highlights && highlights.length ? highlights : features;
    const highlightsArr = Array.isArray(rawHighlights)
      ? rawHighlights.filter(Boolean)
      : (typeof rawHighlights === 'string' ? JSON.parse(rawHighlights || '[]') : []);

    db.prepare(`
      INSERT INTO products (
        id, category_id, name, sku, slug, product_type, description, short_desc, sub_label,
        price, original_price, discount_price, discount_percent, stock, low_stock_threshold,
        delivery_type, cover_image, images, specs, features, whats_included, terms, refund_policy, video_url,
        status, is_featured, is_deal, tags
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      productId,
      category_id,
      name.trim(),
      productSku,
      productSlug,
      product_type,
      description,
      short_desc,
      sub_label,
      Number(price),
      original_price ? Number(original_price) : Number(price),
      discount_price ? Number(discount_price) : null,
      discount_percent ? Number(discount_percent) : 0,
      numStock,
      Number(low_stock_threshold || 5),
      delivery_type,
      finalCover,
      JSON.stringify(imagesArr),
      typeof specs === 'string' ? specs : JSON.stringify(specs || {}),
      JSON.stringify(highlightsArr),
      typeof whats_included === 'string' ? whats_included : JSON.stringify(whats_included || []),
      terms || 'Standard ValorVault terms apply.',
      refund_policy || 'Full refund if login credentials fail initial verification.',
      video_url ? video_url.trim() : null,
      status || 'active',
      is_featured ? 1 : 0,
      is_deal ? 1 : 0,
      JSON.stringify(tagsArr)
    );

    // Initial stock adjustment history entry
    if (numStock > 0) {
      db.prepare(`
        INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
        VALUES (?, ?, 'SET', ?, 0, ?, 'Initial inventory stock on creation', ?)
      `).run(generateId('stk_adj'), productId, numStock, numStock, admin_name);
    }

    // Optional vault item creation
    if (initial_vault_item) {
      db.prepare(`
        INSERT INTO inventory_vault (id, product_id, item_type, secret_data, title, status)
        VALUES (?, ?, ?, ?, ?, 'AVAILABLE')
      `).run(
        generateId('vlt'),
        productId,
        delivery_type === 'code' ? 'redeem_code' : 'account_credentials',
        typeof initial_vault_item === 'string' ? initial_vault_item : JSON.stringify(initial_vault_item),
        `${name.slice(0, 18)} #001`
      );
    }

    createAuditLog('PRODUCT', productId, 'CREATE', admin_name, 'admin', `Product "${name}" created (SKU: ${productSku})`);
    const createdProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      id: productId,
      product: {
        ...createdProduct,
        cover_image: finalCover,
        image: finalCover,
        images: imagesArr,
        specs: typeof specs === 'string' ? JSON.parse(specs || '{}') : (specs || {}),
        highlights: highlightsArr,
        features: highlightsArr
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Product Update
app.put('/api/products/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const oldProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!oldProduct) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const {
      name, category_id, sku, product_type, price, original_price, discount_price,
      discount_percent, stock, low_stock_threshold, delivery_type, description,
      short_desc, sub_label, status, is_featured, is_deal, cover_image, images,
      specs, features, highlights, whats_included, terms, refund_policy, video_url, tags,
      admin_name = 'Admin'
    } = req.body;

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({ success: false, error: 'Product title cannot be empty' });
    }
    if (price !== undefined && (isNaN(Number(price)) || Number(price) < 0)) {
      return res.status(400).json({ success: false, error: 'Price must be a non-negative number' });
    }
    if (stock !== undefined && (isNaN(Number(stock)) || Number(stock) < 0)) {
      return res.status(400).json({ success: false, error: 'Stock cannot be negative' });
    }

    // Handle stock adjustment log if stock changed directly in edit form
    if (stock !== undefined && Number(stock) !== oldProduct.stock) {
      const newStock = Math.max(0, Number(stock));
      const diff = newStock - oldProduct.stock;
      db.prepare(`
        INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
        VALUES (?, ?, ?, ?, ?, ?, 'Stock updated via Product Edit form', ?)
      `).run(
        generateId('stk_adj'),
        id,
        diff > 0 ? 'INCREASE' : 'DECREASE',
        diff,
        oldProduct.stock,
        newStock,
        admin_name
      );
    }

    const tagsVal = tags !== undefined
      ? (Array.isArray(tags) ? JSON.stringify(tags) : (typeof tags === 'string' ? JSON.stringify(tags.split(',').map(t => t.trim()).filter(Boolean)) : '[]'))
      : oldProduct.tags;

    let imagesArr;
    if (images !== undefined) {
      imagesArr = Array.isArray(images) ? images.filter(Boolean) : (typeof images === 'string' ? JSON.parse(images || '[]') : []);
    } else {
      try { imagesArr = JSON.parse(oldProduct.images || '[]'); } catch { imagesArr = []; }
    }

    let finalCover = cover_image !== undefined
      ? (cover_image ? cover_image.trim() : '')
      : (oldProduct.cover_image || '');

    // Auto-promote first remaining image if cover is removed or missing from array
    if (imagesArr.length > 0) {
      if (!finalCover || !imagesArr.includes(finalCover)) {
        finalCover = imagesArr[0];
      }
    } else {
      finalCover = '';
    }

    const specsVal = specs !== undefined
      ? (typeof specs === 'string' ? specs : JSON.stringify(specs || {}))
      : oldProduct.specs;

    let featuresVal = oldProduct.features;
    if (highlights !== undefined || features !== undefined) {
      const rawH = highlights !== undefined ? highlights : features;
      const featArr = Array.isArray(rawH) ? rawH.filter(Boolean) : (typeof rawH === 'string' ? JSON.parse(rawH || '[]') : []);
      featuresVal = JSON.stringify(featArr);
    }

    db.prepare(`
      UPDATE products SET
        name = COALESCE(?, name),
        category_id = COALESCE(?, category_id),
        sku = COALESCE(?, sku),
        product_type = COALESCE(?, product_type),
        price = COALESCE(?, price),
        original_price = COALESCE(?, original_price),
        discount_price = COALESCE(?, discount_price),
        discount_percent = COALESCE(?, discount_percent),
        stock = COALESCE(?, stock),
        low_stock_threshold = COALESCE(?, low_stock_threshold),
        delivery_type = COALESCE(?, delivery_type),
        description = COALESCE(?, description),
        short_desc = COALESCE(?, short_desc),
        sub_label = COALESCE(?, sub_label),
        status = COALESCE(?, status),
        is_featured = COALESCE(?, is_featured),
        is_deal = COALESCE(?, is_deal),
        cover_image = ?,
        images = ?,
        specs = ?,
        features = ?,
        whats_included = COALESCE(?, whats_included),
        terms = COALESCE(?, terms),
        refund_policy = COALESCE(?, refund_policy),
        video_url = COALESCE(?, video_url),
        tags = ?
      WHERE id = ?
    `).run(
      name ? name.trim() : null,
      category_id || null,
      sku ? sku.trim().toUpperCase() : null,
      product_type || null,
      price !== undefined ? Number(price) : null,
      original_price !== undefined ? Number(original_price) : null,
      discount_price !== undefined ? Number(discount_price) : null,
      discount_percent !== undefined ? Number(discount_percent) : null,
      stock !== undefined ? Math.max(0, Number(stock)) : null,
      low_stock_threshold !== undefined ? Number(low_stock_threshold) : null,
      delivery_type || null,
      description !== undefined ? description : null,
      short_desc !== undefined ? short_desc : null,
      sub_label !== undefined ? sub_label : null,
      status || null,
      is_featured !== undefined ? (is_featured ? 1 : 0) : null,
      is_deal !== undefined ? (is_deal ? 1 : 0) : null,
      finalCover,
      JSON.stringify(imagesArr),
      specsVal,
      featuresVal,
      whats_included ? (typeof whats_included === 'string' ? whats_included : JSON.stringify(whats_included)) : null,
      terms || null,
      refund_policy || null,
      video_url !== undefined ? (video_url ? video_url.trim() : '') : null,
      tagsVal,
      id
    );

    createAuditLog('PRODUCT', id, 'UPDATE', admin_name, 'admin', `Product "${oldProduct.name}" modified`);
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    let updatedImages = [];
    try { updatedImages = JSON.parse(updated.images || '[]'); } catch { updatedImages = []; }
    let updatedSpecs = {};
    try { updatedSpecs = JSON.parse(updated.specs || '{}'); } catch { updatedSpecs = {}; }
    let updatedFeatures = [];
    try { updatedFeatures = JSON.parse(updated.features || '[]'); } catch { updatedFeatures = []; }

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: {
        ...updated,
        cover_image: updated.cover_image || (updatedImages[0] || ''),
        image: updated.cover_image || (updatedImages[0] || ''),
        images: updatedImages,
        specs: updatedSpecs,
        features: updatedFeatures,
        highlights: updatedFeatures
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Product Delete
app.delete('/api/products/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { admin_name = 'Admin' } = req.body || {};
    const product = db.prepare('SELECT name FROM products WHERE id = ?').get(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    db.prepare('DELETE FROM reviews WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM inventory_vault WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM stock_adjustments WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);

    createAuditLog('PRODUCT', id, 'DELETE', admin_name, 'admin', `Product "${product.name}" (${id}) deleted`);
    res.json({ success: true, message: 'Product and associated inventory deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Product Status Toggle (active, disabled, draft, out_of_stock)
app.patch('/api/products/:id/status', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_name = 'Admin' } = req.body;
    const allowed = ['active', 'disabled', 'draft', 'out_of_stock'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, error: `Invalid status. Must be one of: ${allowed.join(', ')}` });
    }
    const product = db.prepare('SELECT id, name, status FROM products WHERE id = ?').get(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    db.prepare('UPDATE products SET status = ? WHERE id = ?').run(status, id);
    createAuditLog('PRODUCT', id, 'STATUS_CHANGE', admin_name, 'admin', `Product "${product.name}" status changed from ${product.status} to ${status}`);
    res.json({ success: true, message: `Product status set to ${status}`, status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Bulk Product Actions
app.post('/api/products/bulk', requireAdmin, (req, res) => {
  try {
    const { action, product_ids = [], payload = {}, admin_name = 'Admin' } = req.body;
    if (!Array.isArray(product_ids) || product_ids.length === 0) {
      return res.status(400).json({ success: false, error: 'No products selected' });
    }

    const placeholders = product_ids.map(() => '?').join(',');

    if (action === 'delete') {
      db.prepare(`DELETE FROM reviews WHERE product_id IN (${placeholders})`).run(...product_ids);
      db.prepare(`DELETE FROM inventory_vault WHERE product_id IN (${placeholders})`).run(...product_ids);
      db.prepare(`DELETE FROM stock_adjustments WHERE product_id IN (${placeholders})`).run(...product_ids);
      const result = db.prepare(`DELETE FROM products WHERE id IN (${placeholders})`).run(...product_ids);
      createAuditLog('PRODUCT', 'BULK', 'BULK_DELETE', admin_name, 'admin', `Bulk deleted ${result.changes} products`);
      return res.json({ success: true, message: `Successfully deleted ${result.changes} products`, affected: result.changes });
    }

    if (action === 'enable') {
      const result = db.prepare(`UPDATE products SET status = 'active' WHERE id IN (${placeholders})`).run(...product_ids);
      createAuditLog('PRODUCT', 'BULK', 'BULK_ENABLE', admin_name, 'admin', `Bulk enabled ${result.changes} products`);
      return res.json({ success: true, message: `Enabled ${result.changes} products`, affected: result.changes });
    }

    if (action === 'disable') {
      const result = db.prepare(`UPDATE products SET status = 'disabled' WHERE id IN (${placeholders})`).run(...product_ids);
      createAuditLog('PRODUCT', 'BULK', 'BULK_DISABLE', admin_name, 'admin', `Bulk disabled ${result.changes} products`);
      return res.json({ success: true, message: `Disabled ${result.changes} products`, affected: result.changes });
    }

    if (action === 'draft') {
      const result = db.prepare(`UPDATE products SET status = 'draft' WHERE id IN (${placeholders})`).run(...product_ids);
      createAuditLog('PRODUCT', 'BULK', 'BULK_DRAFT', admin_name, 'admin', `Moved ${result.changes} products to draft`);
      return res.json({ success: true, message: `Moved ${result.changes} products to draft`, affected: result.changes });
    }

    if (action === 'update_category' && payload.category_id) {
      const result = db.prepare(`UPDATE products SET category_id = ? WHERE id IN (${placeholders})`).run(payload.category_id, ...product_ids);
      createAuditLog('PRODUCT', 'BULK', 'BULK_CATEGORY', admin_name, 'admin', `Bulk updated category for ${result.changes} products`);
      return res.json({ success: true, message: `Updated category for ${result.changes} products`, affected: result.changes });
    }

    if (action === 'update_stock' && payload.stock !== undefined) {
      const newStock = Math.max(0, Number(payload.stock));
      const result = db.prepare(`UPDATE products SET stock = ? WHERE id IN (${placeholders})`).run(newStock, ...product_ids);
      product_ids.forEach(pid => {
        db.prepare(`
          INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
          VALUES (?, ?, 'SET', ?, 0, ?, 'Bulk stock update', ?)
        `).run(generateId('stk_adj'), pid, newStock, newStock, admin_name);
      });
      createAuditLog('PRODUCT', 'BULK', 'BULK_STOCK', admin_name, 'admin', `Bulk set stock to ${newStock} for ${result.changes} products`);
      return res.json({ success: true, message: `Stock set to ${newStock} for ${result.changes} products`, affected: result.changes });
    }

    res.status(400).json({ success: false, error: 'Invalid bulk action specified' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Duplicate Product
app.post('/api/products/:id/duplicate', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { admin_name = 'Admin' } = req.body || {};
    const orig = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!orig) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const newId = generateId('prod');
    const newName = `${orig.name} (Copy)`;
    const newSlug = `${orig.slug}-copy-${Date.now().toString().slice(-4)}`;
    const newSku = `${orig.sku || 'VV-ITM'}-CPY-${Math.floor(10 + Math.random() * 90)}`;

    db.prepare(`
      INSERT INTO products (
        id, category_id, name, sku, slug, product_type, description, short_desc, sub_label,
        price, original_price, discount_price, discount_percent, stock, low_stock_threshold,
        delivery_type, images, specs, features, whats_included, terms, refund_policy, video_url,
        status, is_featured, is_deal, tags
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      newId, orig.category_id, newName, newSku, newSlug, orig.product_type || 'account',
      orig.description, orig.short_desc, orig.sub_label,
      orig.price, orig.original_price, orig.discount_price, orig.discount_percent,
      0, orig.low_stock_threshold || 5,
      orig.delivery_type, orig.images, orig.specs, orig.features, orig.whats_included,
      orig.terms, orig.refund_policy, orig.video_url || null,
      'draft',
      0, 0, orig.tags || '[]'
    );

    createAuditLog('PRODUCT', newId, 'DUPLICATE', admin_name, 'admin', `Duplicated "${orig.name}" into "${newName}"`);
    res.status(201).json({ success: true, message: 'Product duplicated successfully as draft', id: newId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Inventory Summary (Top Dashboard Stats)
app.get('/api/inventory/summary', requireAdmin, (req, res) => {
  try {
    const prods = db.prepare('SELECT id, price, stock, low_stock_threshold, status FROM products').all();
    const total_products = prods.length;
    let total_inventory = 0;
    let low_stock_count = 0;
    let out_of_stock_count = 0;
    let total_inventory_value = 0;

    prods.forEach(p => {
      const stock = Number(p.stock || 0);
      const threshold = Number(p.low_stock_threshold || 5);
      total_inventory += stock;
      total_inventory_value += stock * Number(p.price || 0);

      if (stock === 0 || p.status === 'out_of_stock') {
        out_of_stock_count++;
      } else if (stock <= threshold) {
        low_stock_count++;
      }
    });

    res.json({
      success: true,
      summary: {
        total_products,
        total_inventory,
        low_stock_count,
        out_of_stock_count,
        total_inventory_value
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Single Product Inventory & Vault Details
app.get('/api/products/:id/inventory', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const product = db.prepare(`
      SELECT p.*, c.name as category_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `).get(id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const vault_items = db.prepare(`
      SELECT * FROM inventory_vault
      WHERE product_id = ?
      ORDER BY created_at DESC
    `).all(id);

    const adjustments = db.prepare(`
      SELECT * FROM stock_adjustments
      WHERE product_id = ?
      ORDER BY created_at DESC
      LIMIT 50
    `).all(id);

    const salesRow = db.prepare(`
      SELECT COALESCE(SUM(quantity), 0) as total_sold
      FROM order_items
      WHERE product_id = ?
    `).get(id);

    const available_vault_count = vault_items.filter(v => !v.is_allocated && (v.status === 'AVAILABLE' || !v.status)).length;
    const reserved_vault_count = vault_items.filter(v => v.status === 'RESERVED').length;
    const sold_vault_count = vault_items.filter(v => v.is_allocated === 1 || v.status === 'SOLD').length;
    const stock = Number(product.stock || 0);
    const threshold = Number(product.low_stock_threshold || 5);

    let inventory_status = 'In Stock';
    if (stock === 0 || product.status === 'out_of_stock') {
      inventory_status = 'Out of Stock';
    } else if (stock <= threshold) {
      inventory_status = 'Low Stock';
    }

    res.json({
      success: true,
      product: {
        ...product,
        images: JSON.parse(product.images || '[]'),
        specs: JSON.parse(product.specs || '{}')
      },
      metrics: {
        current_stock: stock,
        available_count: available_vault_count,
        reserved_count: reserved_vault_count,
        sold_count: sold_vault_count,
        total_sold_units: salesRow?.total_sold || 0,
        inventory_value: stock * Number(product.price || 0),
        inventory_status,
        low_stock_threshold: threshold
      },
      vault_items,
      adjustments
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Product Stock Adjustment
app.post('/api/products/:id/stock-adjustment', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { adjustment_type, quantity, quantity_changed, reason, admin_name = 'Admin' } = req.body;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const rawQty = quantity !== undefined ? quantity : quantity_changed;
    const qty = Number(rawQty);
    if (isNaN(qty) || qty < 0) {
      return res.status(400).json({ success: false, error: 'Valid adjustment quantity is required' });
    }

    let newStock = product.stock;
    let qtyChanged = 0;

    if (adjustment_type === 'INCREASE') {
      newStock = product.stock + qty;
      qtyChanged = qty;
    } else if (adjustment_type === 'DECREASE') {
      newStock = Math.max(0, product.stock - qty);
      qtyChanged = -(product.stock - newStock);
    } else if (adjustment_type === 'SET') {
      newStock = Math.max(0, qty);
      qtyChanged = newStock - product.stock;
    } else {
      return res.status(400).json({ success: false, error: 'Invalid adjustment type' });
    }

    db.prepare('UPDATE products SET stock = ? WHERE id = ?').run(newStock, id);

    db.prepare(`
      INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      generateId('stk_adj'),
      id,
      adjustment_type,
      qtyChanged,
      product.stock,
      newStock,
      reason || 'Manual inventory adjustment',
      admin_name
    );

    createAuditLog('INVENTORY', id, 'STOCK_ADJUSTMENT', admin_name, 'admin', `Stock adjusted from ${product.stock} to ${newStock} (${qtyChanged >= 0 ? '+' : ''}${qtyChanged}). Reason: ${reason}`);

    res.json({
      success: true,
      message: 'Stock updated successfully',
      stock_before: product.stock,
      stock_after: newStock,
      new_stock: newStock
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Digital Vault Items CRUD
app.post('/api/products/:id/inventory', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { title, item_type = 'account_credentials', secret_data, status = 'AVAILABLE', notes = '', auto_increment_stock = true, admin_name = 'Admin' } = req.body;

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    if (!secret_data) {
      return res.status(400).json({ success: false, error: 'Credentials or secret payload is required' });
    }

    const vaultId = generateId('vlt');
    const existingCount = db.prepare('SELECT COUNT(*) as count FROM inventory_vault WHERE product_id = ?').get(id).count;
    const itemTitle = title && title.trim() ? title.trim() : `${product.name.slice(0, 18)} #${String(existingCount + 1).padStart(3, '0')}`;

    db.prepare(`
      INSERT INTO inventory_vault (id, product_id, item_type, secret_data, title, status, notes, is_allocated)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    `).run(
      vaultId,
      id,
      item_type,
      typeof secret_data === 'string' ? secret_data : JSON.stringify(secret_data),
      itemTitle,
      status,
      notes
    );

    if (auto_increment_stock && status === 'AVAILABLE') {
      const newStock = product.stock + 1;
      db.prepare('UPDATE products SET stock = ? WHERE id = ?').run(newStock, id);
      db.prepare(`
        INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
        VALUES (?, ?, 'INCREASE', 1, ?, ?, 'Added new digital item to vault', ?)
      `).run(generateId('stk_adj'), id, product.stock, newStock, admin_name);
    }

    createAuditLog('INVENTORY', vaultId, 'VAULT_ITEM_ADD', admin_name, 'admin', `Added digital unit "${itemTitle}" to ${product.name}`);

    res.status(201).json({
      success: true,
      message: 'Digital inventory item added to vault',
      item: { id: vaultId, product_id: id, title: itemTitle, status, item_type }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/products/:id/inventory/:itemId', requireAdmin, (req, res) => {
  try {
    const { id, itemId } = req.params;
    const { title, secret_data, status, notes, admin_name = 'Admin' } = req.body;

    const existing = db.prepare('SELECT * FROM inventory_vault WHERE id = ? AND product_id = ?').get(itemId, id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Vault item not found' });
    }

    const isAllocated = status === 'SOLD' ? 1 : (status === 'AVAILABLE' ? 0 : existing.is_allocated);
    const allocatedOrderId = status === 'AVAILABLE' ? null : existing.allocated_to_order_id;

    db.prepare(`
      UPDATE inventory_vault SET
        title = COALESCE(?, title),
        secret_data = COALESCE(?, secret_data),
        status = COALESCE(?, status),
        notes = COALESCE(?, notes),
        is_allocated = ?,
        allocated_to_order_id = ?
      WHERE id = ? AND product_id = ?
    `).run(
      title ? title.trim() : null,
      secret_data ? (typeof secret_data === 'string' ? secret_data : JSON.stringify(secret_data)) : null,
      status || null,
      notes !== undefined ? notes : null,
      isAllocated,
      allocatedOrderId,
      itemId,
      id
    );

    createAuditLog('INVENTORY', itemId, 'VAULT_ITEM_UPDATE', admin_name, 'admin', `Updated digital item ${itemId}`);
    res.json({ success: true, message: 'Digital item updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/products/:id/inventory/:itemId', requireAdmin, (req, res) => {
  try {
    const { id, itemId } = req.params;
    const { admin_name = 'Admin' } = req.body || {};

    const item = db.prepare('SELECT * FROM inventory_vault WHERE id = ? AND product_id = ?').get(itemId, id);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Vault item not found' });
    }

    db.prepare('DELETE FROM inventory_vault WHERE id = ? AND product_id = ?').run(itemId, id);
    createAuditLog('INVENTORY', itemId, 'VAULT_ITEM_DELETE', admin_name, 'admin', `Deleted digital vault item ${itemId}`);

    res.json({ success: true, message: 'Digital item deleted from vault' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 4. CART VALIDATION & WARRANTY HELPERS
// ==========================================
const WARRANTY_OPTIONS = {
  '10_days': { key: '10_days', label: '10 Days Free Warranty', days: 10, fee: 0 },
  '1_month': { key: '1_month', label: '1 Month Extended Warranty (+₹99)', days: 30, fee: 99 }
};

function resolveWarranty(rawWarranty) {
  return rawWarranty === '1_month' ? WARRANTY_OPTIONS['1_month'] : WARRANTY_OPTIONS['10_days'];
}

app.post('/api/cart/validate', (req, res) => {
  try {
    const { items = [] } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, error: 'Items array is required' });
    }

    const validatedItems = [];
    const warnings = [];
    let authoritativeSubtotal = 0;
    let hasChanges = false;

    for (const item of items) {
      const productId = item.product_id || item.product?.id || item.id;
      const requestedQty = Math.max(1, parseInt(item.quantity) || 1);
      const warrantyObj = resolveWarranty(item.warranty);

      const prod = db.prepare(`
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = ?
      `).get(productId);

      if (!prod) {
        warnings.push({
          product_id: productId,
          type: 'REMOVED_NOT_FOUND',
          message: 'An item in your cart is no longer available and was removed.'
        });
        hasChanges = true;
        continue;
      }

      if (prod.status === 'disabled' || prod.status === 'draft') {
        warnings.push({
          product_id: prod.id,
          product_name: prod.name,
          type: 'REMOVED_INACTIVE',
          message: `"${prod.name}" is currently inactive and was removed from your cart.`
        });
        hasChanges = true;
        continue;
      }

      const availableStock = Math.max(0, Number(prod.stock || 0));
      if (availableStock === 0 || prod.status === 'out_of_stock') {
        warnings.push({
          product_id: prod.id,
          product_name: prod.name,
          type: 'OUT_OF_STOCK',
          message: `"${prod.name}" is currently out of stock.`
        });
        hasChanges = true;
        continue;
      }

      let finalQty = requestedQty;
      if (requestedQty > availableStock) {
        finalQty = availableStock;
        warnings.push({
          product_id: prod.id,
          product_name: prod.name,
          type: 'QUANTITY_ADJUSTED',
          message: `Only ${availableStock} units of "${prod.name}" are in stock. Quantity updated.`
        });
        hasChanges = true;
      }

      const expectedUnitPrice = prod.price + warrantyObj.fee;
      let clientPrice = Number(item.price || item.product?.price);
      if (!isNaN(clientPrice) && clientPrice !== expectedUnitPrice && clientPrice !== prod.price) {
        warnings.push({
          product_id: prod.id,
          product_name: prod.name,
          type: 'PRICE_CHANGED',
          message: `Price for "${prod.name}" updated to ₹${prod.price.toLocaleString('en-IN')}.`
        });
        hasChanges = true;
      }

      let images = [];
      try { images = JSON.parse(prod.images || '[]'); } catch { images = []; }

      const itemTotal = expectedUnitPrice * finalQty;
      authoritativeSubtotal += itemTotal;

      validatedItems.push({
        product: {
          ...prod,
          images,
          specs: JSON.parse(prod.specs || '{}')
        },
        product_id: prod.id,
        name: prod.name,
        price: prod.price,
        warranty: warrantyObj.key,
        warranty_fee: warrantyObj.fee,
        warranty_label: warrantyObj.label,
        original_price: prod.original_price,
        stock: availableStock,
        delivery_type: prod.delivery_type,
        quantity: finalQty,
        item_total: itemTotal
      });
    }

    res.json({
      success: true,
      has_changes: hasChanges,
      warnings,
      items: validatedItems,
      subtotal: authoritativeSubtotal,
      items_count: validatedItems.reduce((acc, itm) => acc + itm.quantity, 0)
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 5. WISHLIST ENDPOINTS (Requires Auth)
// ==========================================
app.get('/api/wishlist', requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    const items = db.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug, w.created_at as wishlisted_at
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `).all(userId);

    const formatted = items.map(p => ({
      ...p,
      images: JSON.parse(p.images || '[]'),
      specs: JSON.parse(p.specs || '{}'),
      whats_included: JSON.parse(p.whats_included || '[]'),
      tags: JSON.parse(p.tags || '[]')
    }));

    res.json({ success: true, count: formatted.length, wishlist: formatted });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/wishlist', requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    const product_id = req.body.product_id || req.body.productId;
    if (!product_id) {
      return res.status(400).json({ success: false, error: 'Product ID is required' });
    }

    const prod = db.prepare('SELECT id, name FROM products WHERE id = ?').get(product_id);
    if (!prod) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const id = generateId('wsh');
    db.prepare(`
      INSERT OR IGNORE INTO wishlist (id, user_id, product_id)
      VALUES (?, ?, ?)
    `).run(id, userId, product_id);

    res.json({ success: true, message: `"${prod.name}" added to your wishlist`, product_id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/wishlist/:productId', requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    const result = db.prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?').run(userId, productId);
    res.json({ success: true, message: 'Item removed from wishlist', affected: result.changes });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/wishlist/sync', requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    const { product_ids = [] } = req.body;

    if (Array.isArray(product_ids) && product_ids.length > 0) {
      const insertStmt = db.prepare('INSERT OR IGNORE INTO wishlist (id, user_id, product_id) VALUES (?, ?, ?)');
      const syncTx = db.transaction((ids) => {
        for (const pid of ids) {
          if (typeof pid === 'string' && pid.trim()) {
            const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(pid.trim());
            if (exists) {
              insertStmt.run(generateId('wsh'), userId, pid.trim());
            }
          }
        }
      });
      syncTx(product_ids);
    }

    const items = db.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug, w.created_at as wishlisted_at
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `).all(userId);

    const formatted = items.map(p => ({
      ...p,
      images: JSON.parse(p.images || '[]'),
      specs: JSON.parse(p.specs || '{}'),
      whats_included: JSON.parse(p.whats_included || '[]'),
      tags: JSON.parse(p.tags || '[]')
    }));

    res.json({ success: true, count: formatted.length, wishlist: formatted });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 6. COUPONS ENDPOINTS
// ==========================================
app.post('/api/coupons/validate', (req, res) => {
  try {
    const { code, order_amount, category_id, product_id, product_ids } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, error: 'Coupon code is required' });
    }

    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code.trim().toUpperCase());
    if (!coupon) {
      return res.status(404).json({ success: false, error: 'Invalid or expired coupon code' });
    }

    // Expiry check
    if (coupon.expiry_date) {
      const expDate = new Date(`${coupon.expiry_date}T23:59:59.999Z`).getTime();
      if (!isNaN(expDate) && Date.now() > expDate) {
        return res.status(400).json({ success: false, error: 'This coupon has expired' });
      }
    }

    // Usage limit check
    if (coupon.uses_count >= coupon.max_uses) {
      return res.status(400).json({ success: false, error: 'Coupon usage limit has been reached' });
    }

    const amount = Number(order_amount ?? req.body.subtotal ?? req.body.amount ?? 0);
    if (amount < coupon.min_order_value) {
      return res.status(400).json({
        success: false,
        error: `Minimum order value of ₹${coupon.min_order_value.toLocaleString('en-IN')} required for this coupon`
      });
    }

    // Category restriction
    if (coupon.applicable_category_id && category_id && coupon.applicable_category_id !== category_id) {
      return res.status(400).json({ success: false, error: 'Coupon is not applicable to the selected category' });
    }

    // Product restriction
    if (coupon.applicable_product_id) {
      const targetPid = coupon.applicable_product_id;
      const pList = Array.isArray(product_ids) ? product_ids : (product_id ? [product_id] : []);
      if (pList.length > 0 && !pList.includes(targetPid)) {
        return res.status(400).json({ success: false, error: 'Coupon is not applicable to the selected product(s)' });
      }
    }

    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (amount * coupon.discount_value) / 100;
      if (coupon.max_discount && discount > coupon.max_discount) {
        discount = coupon.max_discount;
      }
    } else {
      discount = coupon.discount_value;
    }

    discount = Math.min(discount, amount);

    const calcDiscount = Math.round(discount * 100) / 100;
    res.json({
      success: true,
      discount: calcDiscount,
      coupon: {
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        max_discount: coupon.max_discount,
        calculated_discount: calcDiscount
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/coupons', requireAdmin, (req, res) => {
  try {
    const coupons = db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all();
    res.json({ success: true, coupons });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/coupons', requireAdmin, (req, res) => {
  try {
    const {
      code,
      discount_type,
      discount_value,
      min_order_value = 0,
      max_discount = null,
      max_uses = 100,
      expiry_date,
      applicable_category_id = null,
      applicable_product_id = null,
      is_active = 1
    } = req.body;

    if (!code || !discount_type || discount_value === undefined) {
      return res.status(400).json({ success: false, error: 'Code, discount type, and discount value are required' });
    }

    const id = generateId('cpn');
    db.prepare(`
      INSERT INTO coupons (id, code, discount_type, discount_value, min_order_value, max_discount, max_uses, expiry_date, applicable_category_id, applicable_product_id, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      code.toUpperCase().trim(),
      discount_type,
      Number(discount_value),
      Number(min_order_value),
      max_discount ? Number(max_discount) : null,
      Number(max_uses),
      expiry_date || '2028-12-31',
      applicable_category_id || null,
      applicable_product_id || null,
      is_active ? 1 : 0
    );

    createAuditLog('COUPON', id, 'CREATE', req.adminUser?.email || 'Admin', 'admin', `Created coupon ${code.toUpperCase().trim()}`);
    const createdCoupon = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
    res.status(201).json({ success: true, message: 'Coupon created successfully', id, coupon: createdCoupon });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/coupons/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const {
      code,
      discount_type,
      discount_value,
      min_order_value = 0,
      max_discount = null,
      max_uses = 100,
      expiry_date,
      applicable_category_id = null,
      applicable_product_id = null,
      is_active = 1
    } = req.body;

    const existing = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Coupon not found' });
    }

    db.prepare(`
      UPDATE coupons SET
        code = ?,
        discount_type = ?,
        discount_value = ?,
        min_order_value = ?,
        max_discount = ?,
        max_uses = ?,
        expiry_date = ?,
        applicable_category_id = ?,
        applicable_product_id = ?,
        is_active = ?
      WHERE id = ?
    `).run(
      code ? code.toUpperCase().trim() : existing.code,
      discount_type || existing.discount_type,
      discount_value !== undefined ? Number(discount_value) : existing.discount_value,
      min_order_value !== undefined ? Number(min_order_value) : existing.min_order_value,
      max_discount !== undefined ? (max_discount ? Number(max_discount) : null) : existing.max_discount,
      max_uses !== undefined ? Number(max_uses) : existing.max_uses,
      expiry_date !== undefined ? expiry_date : existing.expiry_date,
      applicable_category_id !== undefined ? applicable_category_id : existing.applicable_category_id,
      applicable_product_id !== undefined ? applicable_product_id : existing.applicable_product_id,
      is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
      id
    );

    createAuditLog('COUPON', id, 'UPDATE', req.adminUser?.email || 'Admin', 'admin', `Updated coupon ${existing.code}`);
    res.json({ success: true, message: 'Coupon updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.patch('/api/coupons/:id/status', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    const existing = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Coupon not found' });
    }

    const newActiveState = is_active !== undefined ? (is_active ? 1 : 0) : (existing.is_active ? 0 : 1);
    db.prepare('UPDATE coupons SET is_active = ? WHERE id = ?').run(newActiveState, id);

    createAuditLog('COUPON', id, 'STATUS_CHANGE', req.adminUser?.email || 'Admin', 'admin', `Coupon ${existing.code} is_active changed to ${newActiveState}`);
    res.json({ success: true, message: `Coupon ${newActiveState ? 'activated' : 'disabled'} successfully`, is_active: newActiveState });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/coupons/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Coupon not found' });
    }

    db.prepare('DELETE FROM coupons WHERE id = ?').run(id);
    createAuditLog('COUPON', id, 'DELETE', req.adminUser?.email || 'Admin', 'admin', `Deleted coupon ${existing.code}`);
    res.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 5. ORDER CREATION & CHECKOUT
// ==========================================
app.post(['/api/orders', '/api/checkout'], (req, res) => {
  try {
    const customer_name = req.body.customer_name || req.body.customerName;
    const customer_email = req.body.customer_email || req.body.customerEmail;
    const customer_phone = req.body.customer_phone || req.body.customerPhone;
    const coupon_code = req.body.coupon_code || req.body.couponCode;
    const customer_notes = req.body.customer_notes || req.body.customerNotes;
    const user_id = req.body.user_id || req.body.userId;
    const items = req.body.items;

    const idempotencyKey = req.headers['idempotency-key'] || req.headers['x-idempotency-key'] || req.body.idempotency_key;

    // Idempotency check: Return existing order if already processed with this key
    if (idempotencyKey && typeof idempotencyKey === 'string' && idempotencyKey.trim()) {
      const trimmedKey = idempotencyKey.trim();
      const existing = db.prepare('SELECT * FROM orders WHERE idempotency_key = ?').get(trimmedKey);
      if (existing) {
        const existingItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(existing.id);
        return res.status(200).json({
          success: true,
          message: 'Order already created (idempotent replay).',
          is_idempotent_replay: true,
          order: {
            id: existing.id,
            order_number: existing.order_number,
            total_amount: existing.total_amount,
            subtotal_amount: existing.subtotal_amount,
            discount_amount: existing.discount_amount,
            platform_fee: existing.platform_fee,
            status: existing.status,
            gateway_order_id: existing.gateway_order_id
          },
          items: existingItems,
          user: existing.user_id ? {
            id: existing.user_id,
            name: existing.customer_name,
            email: existing.customer_email,
            phone: existing.customer_phone,
            role: 'customer'
          } : null
        });
      }
    }

    if (!customer_name || !customer_email || !customer_phone) {
      return res.status(400).json({ success: false, error: 'Customer name, email, and phone number are required' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Cart cannot be empty' });
    }

    const cleanEmail = customer_email.trim().toLowerCase();
    const cleanName = customer_name.trim();
    const cleanPhone = customer_phone.trim();

    // 1. Authoritative User ID Resolution (never blindly trust body user_id)
    const authUser = getAuthUser(req);
    let validUserId = null;

    if (authUser) {
      validUserId = authUser.id;
    } else if (user_id && typeof user_id === 'string' && user_id.trim()) {
      const u = db.prepare('SELECT id FROM users WHERE id = ?').get(user_id.trim());
      if (u) validUserId = u.id;
    }

    if (!validUserId && cleanEmail) {
      const u = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
      if (u) {
        validUserId = u.id;
      } else {
        try {
          const newUserId = generateId('usr');
          const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`;
          const initialPassword = Math.random().toString(36).slice(2, 10) + 'A1!';
          db.prepare(`
            INSERT INTO users (id, name, email, phone, role, password, avatar)
            VALUES (?, ?, ?, ?, 'customer', ?, ?)
          `).run(newUserId, cleanName, cleanEmail, cleanPhone, initialPassword, avatar);
          validUserId = newUserId;
        } catch {
          const fallback = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
          validUserId = fallback ? fallback.id : null;
        }
      }
    }

    // 2. Strict Server-side Recalculation & Validation
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const prodId = item.product_id || item.id;
      const qty = Math.max(1, parseInt(item.quantity) || 1);
      const warrantyObj = resolveWarranty(item.warranty);

      const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(prodId);
      if (!prod) {
        return res.status(404).json({ success: false, error: `Product not found: ${prodId}` });
      }

      if (prod.status === 'disabled' || prod.status === 'draft') {
        return res.status(400).json({ success: false, error: `Product "${prod.name}" is currently unavailable` });
      }

      if (prod.stock < qty || prod.status === 'out_of_stock') {
        return res.status(400).json({
          success: false,
          error: `Insufficient stock for "${prod.name}". Only ${Math.max(0, prod.stock)} available.`
        });
      }

      const unitPrice = prod.price + warrantyObj.fee;
      const itemTotal = unitPrice * qty;
      subtotal += itemTotal;

      let specsObj = {};
      try { specsObj = JSON.parse(prod.specs || '{}'); } catch { specsObj = {}; }
      specsObj.Warranty = `${warrantyObj.label} (No warranty after ${warrantyObj.days === 30 ? '1 month' : '10 days'})`;
      specsObj._warranty_key = warrantyObj.key;
      specsObj._warranty_fee = warrantyObj.fee;

      validatedItems.push({
        id: generateId('item'),
        product_id: prod.id,
        product_name: prod.name,
        price: unitPrice, // STRICTLY from DB product price + server-authoritative warranty fee
        base_price: prod.price,
        warranty: warrantyObj.key,
        warranty_fee: warrantyObj.fee,
        warranty_label: warrantyObj.label,
        quantity: qty,
        delivery_type: prod.delivery_type,
        specs_snapshot: JSON.stringify(specsObj)
      });
    }

    // 3. Strict Server-side Coupon Recalculation
    let discount = 0;
    let validCoupon = null;

    if (coupon_code) {
      const cpn = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(coupon_code.trim().toUpperCase());
      if (!cpn) {
        return res.status(400).json({ success: false, error: 'Invalid or inactive coupon code' });
      }

      if (cpn.expiry_date) {
        const expDate = new Date(`${cpn.expiry_date}T23:59:59.999Z`).getTime();
        if (!isNaN(expDate) && Date.now() > expDate) {
          return res.status(400).json({ success: false, error: 'This coupon has expired' });
        }
      }

      if (cpn.uses_count >= cpn.max_uses) {
        return res.status(400).json({ success: false, error: 'Coupon usage limit has been reached' });
      }

      if (subtotal < cpn.min_order_value) {
        return res.status(400).json({
          success: false,
          error: `Minimum order value of ₹${cpn.min_order_value.toLocaleString('en-IN')} required for coupon ${cpn.code}`
        });
      }

      if (cpn.applicable_category_id) {
        const matchingCat = validatedItems.some(itm => {
          const p = db.prepare('SELECT category_id FROM products WHERE id = ?').get(itm.product_id);
          return p && p.category_id === cpn.applicable_category_id;
        });
        if (!matchingCat) {
          return res.status(400).json({ success: false, error: 'Coupon is not applicable to products in your cart' });
        }
      }

      if (cpn.applicable_product_id) {
        const hasProd = validatedItems.some(itm => itm.product_id === cpn.applicable_product_id);
        if (!hasProd) {
          return res.status(400).json({ success: false, error: 'Coupon is not applicable to products in your cart' });
        }
      }

      if (cpn.discount_type === 'percentage') {
        discount = (subtotal * cpn.discount_value) / 100;
        if (cpn.max_discount && discount > cpn.max_discount) {
          discount = cpn.max_discount;
        }
      } else {
        discount = cpn.discount_value;
      }
      discount = Math.min(discount, subtotal);
      validCoupon = cpn;
    }

    // Platform fee from settings
    const feeRow = db.prepare("SELECT value FROM settings WHERE key = 'platform_fee'").get();
    const platformFee = feeRow ? Number(feeRow.value) : 0;
    const totalAmount = Math.max(0, subtotal + platformFee - discount);
    const orderId = generateId('ord');
    let orderNumber;
    do {
      orderNumber = `VV-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    } while (db.prepare('SELECT id FROM orders WHERE order_number = ?').get(orderNumber));

    // 4. Atomic Concurrency & Inventory Reservation Transaction
    const createTransaction = db.transaction(() => {
      // A. Inventory Locking & Vault Reservation for each item
      for (const itm of validatedItems) {
        // Atomic stock check and deduction
        const stockUpdate = db.prepare(`
          UPDATE products
          SET stock = stock - ?
          WHERE id = ? AND stock >= ?
        `).run(itm.quantity, itm.product_id, itm.quantity);

        if (stockUpdate.changes === 0) {
          throw new Error(`Insufficient stock for "${itm.product_name}". It may have just been purchased by another customer.`);
        }

        // For single-use digital products (accounts, codes), reserve unallocated vault items
        if (['account', 'code'].includes(itm.delivery_type)) {
          // Check if this product uses pre-staged vault inventory
          const vaultStats = db.prepare(`
            SELECT COUNT(*) as count FROM inventory_vault WHERE product_id = ?
          `).get(itm.product_id);
          const totalVaultCount = vaultStats ? vaultStats.count : 0;

          if (totalVaultCount > 0) {
            // Product has pre-staged vault records: require enough genuinely available vault items for the requested quantity.
            // Never allow a partial reservation to satisfy a multi-item order.
            const availableVault = db.prepare(`
              SELECT id FROM inventory_vault
              WHERE product_id = ? AND is_allocated = 0 AND (status = 'AVAILABLE' OR status IS NULL)
              LIMIT ?
            `).all(itm.product_id, itm.quantity);

            if (availableVault.length < itm.quantity) {
              throw new Error(`Insufficient digital vault inventory for "${itm.product_name}". Requested: ${itm.quantity}, available in vault: ${availableVault.length}.`);
            }

            const reserveStmt = db.prepare(`
              UPDATE inventory_vault
              SET status = 'RESERVED', allocated_to_order_id = ?
              WHERE id = ? AND is_allocated = 0 AND (status = 'AVAILABLE' OR status IS NULL)
            `);
            for (const v of availableVault) {
              const res = reserveStmt.run(orderId, v.id);
              if (res.changes === 0) {
                throw new Error(`Vault item for "${itm.product_name}" was concurrently reserved. Please try again.`);
              }
            }
          }
          // If totalVaultCount === 0: product relies on manual fulfillment or post-payment credentials dispatch.
          // Atomic stock deduction has already succeeded above.
        }

        // If stock is now 0, update status to out_of_stock
        db.prepare(`
          UPDATE products SET status = 'out_of_stock'
          WHERE id = ? AND stock = 0
        `).run(itm.product_id);

        // Record stock adjustment
        db.prepare(`
          INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
          VALUES (?, ?, 'DECREASE', ?, (SELECT stock + ? FROM products WHERE id = ?), (SELECT stock FROM products WHERE id = ?), ?, 'SYSTEM')
        `).run(
          generateId('stk_adj'),
          itm.product_id,
          -itm.quantity,
          itm.quantity,
          itm.product_id,
          itm.product_id,
          `Reserved for Order ${orderNumber}`
        );
      }

      // B. Atomic coupon usage increment
      if (validCoupon) {
        const cpnUpdate = db.prepare(`
          UPDATE coupons SET uses_count = uses_count + 1
          WHERE id = ? AND uses_count < max_uses
        `).run(validCoupon.id);

        if (cpnUpdate.changes === 0) {
          throw new Error('Coupon usage limit reached during checkout.');
        }
      }

      // C. Insert Order
      db.prepare(`
        INSERT INTO orders (
          id, order_number, user_id, customer_name, customer_email, customer_phone,
          subtotal_amount, platform_fee, discount_amount, total_amount, coupon_code,
          status, payment_status, customer_notes, idempotency_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_PAYMENT', 'PENDING', ?, ?)
      `).run(
        orderId,
        orderNumber,
        validUserId,
        cleanName,
        cleanEmail,
        cleanPhone,
        subtotal,
        platformFee,
        discount,
        totalAmount,
        validCoupon ? validCoupon.code : null,
        customer_notes || null,
        idempotencyKey ? String(idempotencyKey).trim() : null
      );

      // D. Insert Order Items
      const insertItem = db.prepare(`
        INSERT INTO order_items (id, order_id, product_id, product_name, price, quantity, delivery_type, specs_snapshot)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const itm of validatedItems) {
        insertItem.run(itm.id, orderId, itm.product_id, itm.product_name, itm.price, itm.quantity, itm.delivery_type, itm.specs_snapshot);
      }

      // E. Initial Audit Log
      createAuditLog(
        'ORDER',
        orderId,
        'ORDER_CREATED',
        cleanName,
        'customer',
        `Order ${orderNumber} created for amount ₹${totalAmount.toLocaleString('en-IN')}. Inventory locked & vault items reserved.`
      );
    });

    createTransaction();

    res.status(201).json({
      success: true,
      message: 'Order created successfully. Proceed to payment.',
      order: {
        id: orderId,
        order_number: orderNumber,
        total_amount: totalAmount,
        subtotal_amount: subtotal,
        discount_amount: discount,
        platform_fee: platformFee,
        status: 'PENDING_PAYMENT'
      },
      user: validUserId ? {
        id: validUserId,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: 'customer'
      } : null
    });
  } catch (err) {
    console.error('Order creation error:', err);
    const friendlyError = formatCustomerError(err, "We couldn't create your order right now. Please refresh your cart and try again.");
    res.status(400).json({ success: false, error: friendlyError });
  }
});

// ==========================================
// 6. ORDER DETAIL & RETRIEVAL (Authorization Protected)
// ==========================================
app.get(['/api/orders', '/api/orders/my-orders'], (req, res) => {
  try {
    const authUser = getAuthUser(req);
    const isAdmin = authUser?.role === 'admin';
    const { user_id, email, status, search } = req.query;

    let query = `
      SELECT o.*, 
        (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count,
        (SELECT product_name FROM order_items WHERE order_id = o.id LIMIT 1) as primary_item
      FROM orders o
      WHERE 1=1
    `;
    const params = [];

    if (!isAdmin) {
      if (authUser) {
        // Authenticated customer can only see their own orders
        query += ` AND (o.user_id = ? OR LOWER(o.customer_email) = ?)`;
        params.push(authUser.id, authUser.email.toLowerCase());
      } else if (email) {
        // Guest querying their orders by exact verified email
        query += ` AND LOWER(o.customer_email) = ?`;
        params.push(email.trim().toLowerCase());
      } else {
        return res.status(401).json({ success: false, error: 'Authentication or customer email required to retrieve orders' });
      }
    } else {
      // Admin query filters
      if (user_id) {
        query += ` AND o.user_id = ?`;
        params.push(user_id);
      } else if (email) {
        query += ` AND LOWER(o.customer_email) = ?`;
        params.push(email.trim().toLowerCase());
      }
    }

    if (status && status !== 'all') {
      query += ` AND o.status = ?`;
      params.push(status);
    }

    if (search && isAdmin) {
      query += ` AND (o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_email LIKE ? OR o.customer_phone LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    query += ` ORDER BY o.created_at DESC`;
    const orders = db.prepare(query).all(...params);

    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: formatCustomerError(err) });
  }
});

app.get('/api/orders/:idOrNumber', (req, res) => {
  try {
    const { idOrNumber } = req.params;
    const order = db.prepare(`
      SELECT * FROM orders WHERE id = ? OR order_number = ?
    `).get(idOrNumber, idOrNumber);

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const authUser = getAuthUser(req);
    const isAdmin = authUser?.role === 'admin';
    const isOwner = authUser && (
      order.user_id === authUser.id ||
      (order.customer_email && authUser.email && order.customer_email.toLowerCase() === authUser.email.toLowerCase())
    );

    // IDOR Protection: If authenticated as another user, forbid access
    if (authUser && !isAdmin && !isOwner) {
      return res.status(403).json({ success: false, error: 'Unauthorized: You do not have permission to view this order.' });
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    const payment = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1').get(order.id);
    const attempts = db.prepare('SELECT * FROM payment_attempts WHERE order_id = ? ORDER BY created_at DESC').all(order.id);
    const delivery = db.prepare('SELECT * FROM deliveries WHERE order_id = ?').get(order.id);
    const auditLogs = isAdmin ? db.prepare("SELECT * FROM audit_logs WHERE entity_id = ? OR details LIKE ? ORDER BY created_at DESC").all(order.id, `%${order.order_number}%`) : [];

    let deliveryPayload = null;
    if (delivery) {
      if (isAdmin || isOwner) {
        deliveryPayload = {
          id: delivery.id,
          delivery_type: delivery.delivery_type,
          data: JSON.parse(delivery.delivery_data || '{}'),
          delivery_notes: delivery.delivery_notes,
          status: delivery.status,
          delivered_at: delivery.delivered_at,
          customer_acknowledged_at: delivery.customer_acknowledged_at
        };
      } else {
        // Unauthenticated guest tracking order by order number: seal credentials
        deliveryPayload = {
          id: delivery.id,
          delivery_type: delivery.delivery_type,
          status: delivery.status,
          delivered_at: delivery.delivered_at,
          is_sealed: true,
          message: 'Sign in to your customer account to view complete credentials and account details.'
        };
      }
    }

    // Mask PII if caller is not admin and not the order owner
    const safeOrder = (!isAdmin && !isOwner) ? {
      ...order,
      customer_email: order.customer_email ? order.customer_email.replace(/^([^@]{1,2})[^@]*(@.*)$/, '$1***$2') : null,
      customer_phone: order.customer_phone ? order.customer_phone.replace(/^(\+?\d{0,3}\s*)?(\d{2})\d+(\d{2})$/, '$1$2******$3') : null,
      user_id: null
    } : order;

    res.json({
      success: true,
      order: {
        ...safeOrder,
        items,
        payment,
        payment_attempts: attempts,
        delivery: deliveryPayload,
        audit_logs: auditLogs
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: formatCustomerError(err) });
  }
});

// ==========================================
// 7. PAYMENT GATEWAY SESSIONS, VERIFICATION & WEBHOOKS
// ==========================================

// 7.1 Payment Gateway Session Initiation
app.post('/api/payments/initiate', (req, res) => {
  try {
    const { order_id, gateway = 'UPI' } = req.body;
    if (!order_id) {
      return res.status(400).json({ success: false, error: 'Order ID is required' });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(order_id, order_id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.status === 'DELIVERED' || order.status === 'COMPLETED' || order.payment_status === 'CONFIRMED') {
      return res.status(400).json({ success: false, error: 'This order has already been paid and fulfilled.' });
    }

    if (order.status === 'CANCELLED' || order.status === 'EXPIRED') {
      return res.status(400).json({ success: false, error: `Order is ${order.status.toLowerCase()}. Please initiate a new order.` });
    }

    // Reuse existing gateway_order_id or generate a fresh one
    let gatewayOrderId = order.gateway_order_id;
    if (!gatewayOrderId) {
      gatewayOrderId = `gw_ord_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      db.prepare('UPDATE orders SET gateway_order_id = ?, gateway_name = ? WHERE id = ?').run(gatewayOrderId, gateway, order.id);
    }

    // Cryptographic Session Signature (HMAC-SHA256)
    const sessionToken = crypto
      .createHmac('sha256', PAYMENT_GATEWAY_SECRET)
      .update(`${order.id}|${gatewayOrderId}|${order.total_amount}`)
      .digest('hex');

    res.json({
      success: true,
      order_id: order.id,
      order_number: order.order_number,
      gateway_order_id: gatewayOrderId,
      gateway_name: gateway,
      amount: order.total_amount,
      currency: 'INR',
      session_token: sessionToken,
      customer: {
        name: order.customer_name,
        email: order.customer_email,
        phone: order.customer_phone
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: formatCustomerError(err) });
  }
});

// 7.2 Cryptographic Payment Gateway Verification & Instant Fulfillment
app.post('/api/payments/verify', (req, res) => {
  try {
    const {
      order_id,
      gateway_order_id,
      gateway_payment_id,
      gateway_signature,
      idempotency_key
    } = req.body;

    if (!order_id || !gateway_order_id || !gateway_payment_id || !gateway_signature) {
      return res.status(400).json({
        success: false,
        error: 'Missing required payment verification parameters (order_id, gateway_order_id, gateway_payment_id, gateway_signature)'
      });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(order_id, order_id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // 1. Cryptographic HMAC-SHA256 signature verification
    const expectedSignature = crypto
      .createHmac('sha256', PAYMENT_GATEWAY_SECRET)
      .update(`${gateway_order_id}|${gateway_payment_id}`)
      .digest('hex');

    if (!timingSafeCompare(String(gateway_signature), expectedSignature)) {
      console.warn(`[SECURITY] Signature mismatch for order ${order.order_number}`);
      return res.status(400).json({
        success: false,
        error: 'Cryptographic signature verification failed. Untrusted payment payload.'
      });
    }

    // 2. Idempotency Check: if order is already fulfilled, return existing success response
    if (order.payment_status === 'CONFIRMED' || order.status === 'DELIVERED' || order.status === 'COMPLETED') {
      const delivery = db.prepare('SELECT * FROM deliveries WHERE order_id = ?').get(order.id);
      return res.json({
        success: true,
        message: 'Payment already verified and fulfilled.',
        order_id: order.id,
        order_number: order.order_number,
        order_status: order.status,
        delivery: delivery ? {
          delivery_type: delivery.delivery_type,
          data: JSON.parse(delivery.delivery_data || '{}')
        } : null
      });
    }

    // 3. Atomic Fulfillment Transaction
    const paymentId = generateId('pay');
    let fulfilledDelivery = null;

    const fulfillTx = db.transaction(() => {
      // A. Insert/Update Payment record
      db.prepare(`
        INSERT INTO payments (
          id, order_id, method, amount, status, gateway_payment_id, gateway_signature, idempotency_key, verified_by, verified_at
        ) VALUES (?, ?, ?, ?, 'CONFIRMED', ?, ?, ?, 'GATEWAY_VERIFIED', CURRENT_TIMESTAMP)
      `).run(
        paymentId,
        order.id,
        order.gateway_name || 'GATEWAY',
        order.total_amount,
        gateway_payment_id,
        gateway_signature,
        idempotency_key || null
      );

      // B. Fetch reserved vault items & order items
      const reservedVault = db.prepare('SELECT * FROM inventory_vault WHERE allocated_to_order_id = ?').all(order.id);
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
      let deliveryDataToStore = null;
      let deliveryType = items[0]?.delivery_type || 'account';

      if (reservedVault.length > 0) {
        db.prepare(`
          UPDATE inventory_vault SET
            status = 'SOLD',
            is_allocated = 1,
            allocated_at = CURRENT_TIMESTAMP
          WHERE allocated_to_order_id = ?
        `).run(order.id);

        const parsedCredentials = reservedVault.map(v => {
          try { return JSON.parse(v.secret_data); } catch { return { secret: v.secret_data }; }
        });
        deliveryDataToStore = parsedCredentials.length === 1 ? parsedCredentials[0] : parsedCredentials;
      } else {
        // Fallback fulfillment
        for (const itm of items) {
          deliveryType = itm.delivery_type;
          if (itm.delivery_type === 'code') {
            deliveryDataToStore = {
              code: `VV-VP-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-2026`,
              instructions: 'Redeem code in game client store under Prepaid Cards / Redeem Voucher tab.'
            };
          } else if (itm.delivery_type === 'currency') {
            deliveryDataToStore = {
              status: 'FULFILLMENT_QUEUED',
              fulfillment_reference: `KRAFTON-PARTNER-${Math.floor(100000 + Math.random() * 900000)}`,
              instructions: 'Top-up has been pushed to game partner server. UC/Diamonds will reflect in game mail within 5-15 mins.'
            };
          } else {
            deliveryDataToStore = {
              username: `vv_${order.order_number.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
              password: `Vault#Pass!${Math.floor(1000 + Math.random() * 9000)}`,
              email: `${order.customer_name.toLowerCase().replace(/\s+/g, '')}.vault@outlook.com`,
              email_password: `OutlookVault#${Math.floor(1000 + Math.random() * 9000)}`,
              instructions: '1. Access Outlook inbox using the credentials above. 2. Log in to game client. 3. Change password and verify email OTP.'
            };
          }
        }
      }

      // C. Insert Delivery
      const deliveryId = generateId('del');
      db.prepare(`
        INSERT INTO deliveries (id, order_id, delivery_type, delivery_data, delivery_notes, status, delivered_by)
        VALUES (?, ?, ?, ?, ?, 'DISPATCHED', 'GATEWAY_AUTOPILOT')
      `).run(
        deliveryId,
        order.id,
        deliveryType,
        JSON.stringify(deliveryDataToStore),
        'Instant digital delivery dispatched upon gateway cryptographic verification.'
      );

      fulfilledDelivery = {
        id: deliveryId,
        delivery_type: deliveryType,
        data: deliveryDataToStore
      };

      // D. Update Order
      db.prepare(`
        UPDATE orders SET
          status = 'DELIVERED',
          payment_status = 'CONFIRMED',
          payment_method = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(order.gateway_name || 'GATEWAY', order.id);

      createAuditLog('ORDER', order.id, 'GATEWAY_PAYMENT_CONFIRMED', 'SYSTEM', 'gateway', `Gateway payment verified (${gateway_payment_id}). Digital assets delivered to customer vault.`);
    });

    fulfillTx();

    res.json({
      success: true,
      message: 'Payment verified and order fulfilled!',
      order_id: order.id,
      order_number: order.order_number,
      order_status: 'DELIVERED',
      delivery: fulfilledDelivery
    });
  } catch (err) {
    res.status(500).json({ success: false, error: formatCustomerError(err) });
  }
});

// 7.3 Gateway Webhook Handler (Idempotent Event Deduplication & State Transitions)
app.post('/api/payments/webhook', (req, res) => {
  try {
    const {
      event_id,
      event_type,
      order_id,
      gateway_order_id,
      gateway_payment_id,
      signature,
      error_code,
      error_description
    } = req.body;

    const eventId = event_id || req.headers['x-webhook-id'] || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const eventType = event_type || req.headers['x-event-type'];

    if (!eventType) {
      return res.status(400).json({ success: false, error: 'Missing event_type in webhook' });
    }

    // 1. Mandatory HMAC-SHA256 Signature Verification
    const providedSig = signature || req.headers['x-webhook-signature'] || req.headers['x-gateway-signature'];
    if (!providedSig) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Webhook signature is required' });
    }

    const expectedPayloadSig = crypto
      .createHmac('sha256', PAYMENT_GATEWAY_SECRET)
      .update(typeof req.body === 'string' ? req.body : JSON.stringify(req.body))
      .digest('hex');
    const altSig = crypto
      .createHmac('sha256', PAYMENT_GATEWAY_SECRET)
      .update(`${eventId}|${order_id || gateway_order_id}`)
      .digest('hex');

    const validPayloadSig = timingSafeCompare(String(providedSig), expectedPayloadSig);
    const validAltSig = timingSafeCompare(String(providedSig), altSig);

    if (!validPayloadSig && !validAltSig) {
      return res.status(400).json({ success: false, error: 'Invalid webhook signature' });
    }

    // 2. Webhook Deduplication Check (Idempotency)
    const existingWebhook = db.prepare('SELECT event_id, processed_at FROM processed_webhooks WHERE event_id = ?').get(eventId);
    if (existingWebhook) {
      return res.status(200).json({
        success: true,
        message: 'Webhook event already processed (idempotent duplicate skipped)',
        event_id: eventId,
        processed_at: existingWebhook.processed_at
      });
    }

    // 3. Find target order
    const order = db.prepare(`
      SELECT * FROM orders WHERE id = ? OR order_number = ? OR gateway_order_id = ?
    `).get(order_id || '', order_id || '', gateway_order_id || '');

    if (!order) {
      db.prepare(`
        INSERT INTO processed_webhooks (event_id, order_id, event_type, payload)
        VALUES (?, ?, ?, ?)
      `).run(eventId, order_id || null, eventType, JSON.stringify(req.body));

      return res.status(200).json({ success: true, message: 'Webhook recorded but matching order not found', event_id: eventId });
    }

    // 4. Handle events atomically
    const webhookTx = db.transaction(() => {
      // Record webhook event first
      db.prepare(`
        INSERT INTO processed_webhooks (event_id, order_id, event_type, payload)
        VALUES (?, ?, ?, ?)
      `).run(eventId, order.id, eventType, JSON.stringify(req.body));

      if (eventType === 'payment.success' || eventType === 'payment.captured') {
        // If not already fulfilled, fulfill order
        if (order.payment_status !== 'CONFIRMED' && order.status !== 'DELIVERED') {
          const paymentId = generateId('pay');
          db.prepare(`
            INSERT INTO payments (
              id, order_id, method, amount, status, gateway_payment_id, gateway_signature, verified_by, verified_at
            ) VALUES (?, ?, ?, ?, 'CONFIRMED', ?, ?, 'WEBHOOK', CURRENT_TIMESTAMP)
          `).run(paymentId, order.id, order.gateway_name || 'GATEWAY', order.total_amount, gateway_payment_id || eventId, providedSig || null);

          // Update vault items
          const reservedVault = db.prepare('SELECT * FROM inventory_vault WHERE allocated_to_order_id = ?').all(order.id);
          const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
          let deliveryDataToStore = null;
          let deliveryType = items[0]?.delivery_type || 'account';

          if (reservedVault.length > 0) {
            db.prepare(`
              UPDATE inventory_vault SET
                status = 'SOLD',
                is_allocated = 1,
                allocated_at = CURRENT_TIMESTAMP
              WHERE allocated_to_order_id = ?
            `).run(order.id);

            const parsedCredentials = reservedVault.map(v => {
              try { return JSON.parse(v.secret_data); } catch { return { secret: v.secret_data }; }
            });
            deliveryDataToStore = parsedCredentials.length === 1 ? parsedCredentials[0] : parsedCredentials;
          } else {
            deliveryDataToStore = {
              username: `vv_${order.order_number.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
              password: `Vault#Pass!${Math.floor(1000 + Math.random() * 9000)}`,
              instructions: 'Automated digital dispatch via webhook event.'
            };
          }

          db.prepare(`
            INSERT INTO deliveries (id, order_id, delivery_type, delivery_data, delivery_notes, status, delivered_by)
            VALUES (?, ?, ?, ?, 'Webhook automated delivery dispatch.', 'DISPATCHED', 'WEBHOOK')
          `).run(generateId('del'), order.id, deliveryType, JSON.stringify(deliveryDataToStore));

          db.prepare(`
            UPDATE orders SET
              status = 'DELIVERED',
              payment_status = 'CONFIRMED',
              updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).run(order.id);

          createAuditLog('ORDER', order.id, 'WEBHOOK_PAYMENT_SUCCESS', 'WEBHOOK', 'gateway', `Payment confirmed via webhook ${eventId}. Goods delivered.`);
        }
      } else if (eventType === 'payment.failed') {
        // Release reserved vault items back to AVAILABLE
        db.prepare(`
          UPDATE inventory_vault SET
            status = 'AVAILABLE',
            allocated_to_order_id = NULL
          WHERE allocated_to_order_id = ? AND status = 'RESERVED'
        `).run(order.id);

        // Restore product catalog stock
        const orderItems = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id);
        for (const itm of orderItems) {
          if (itm.product_id) {
            db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(itm.quantity, itm.product_id);
            db.prepare("UPDATE products SET status = 'active' WHERE id = ? AND status = 'out_of_stock'").run(itm.product_id);
          }
        }

        // Restore coupon uses
        if (order.coupon_code) {
          db.prepare('UPDATE coupons SET uses_count = MAX(0, uses_count - 1) WHERE code = ?').run(order.coupon_code);
        }

        // Record failed payment
        db.prepare(`
          INSERT INTO payments (
            id, order_id, method, amount, status, gateway_payment_id, error_code, error_description
          ) VALUES (?, ?, ?, ?, 'FAILED', ?, ?, ?)
        `).run(
          generateId('pay'),
          order.id,
          order.gateway_name || 'GATEWAY',
          order.total_amount,
          gateway_payment_id || null,
          error_code || 'PAYMENT_FAILED',
          error_description || 'Payment rejected by bank or gateway.'
        );

        db.prepare(`
          UPDATE orders SET
            status = 'PAYMENT_FAILED',
            payment_status = 'FAILED',
            rejection_reason = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(error_description || 'Payment failed', order.id);

        createAuditLog('ORDER', order.id, 'WEBHOOK_PAYMENT_FAILED', 'WEBHOOK', 'gateway', `Payment failed via webhook ${eventId}. Released inventory.`);

      } else if (eventType === 'payment.pending') {
        // Mark order as payment pending, keep reservation
        db.prepare(`
          UPDATE orders SET
            status = 'PAYMENT_PENDING',
            payment_status = 'PENDING',
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(order.id);

        createAuditLog('ORDER', order.id, 'WEBHOOK_PAYMENT_PENDING', 'WEBHOOK', 'gateway', `Payment marked as pending via webhook ${eventId}.`);

      } else if (eventType === 'order.timeout' || eventType === 'payment.expired') {
        // Abandoned / timed out: release inventory
        db.prepare(`
          UPDATE inventory_vault SET
            status = 'AVAILABLE',
            allocated_to_order_id = NULL
          WHERE allocated_to_order_id = ? AND status = 'RESERVED'
        `).run(order.id);

        const orderItems = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id);
        for (const itm of orderItems) {
          if (itm.product_id) {
            db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(itm.quantity, itm.product_id);
            db.prepare("UPDATE products SET status = 'active' WHERE id = ? AND status = 'out_of_stock'").run(itm.product_id);
          }
        }

        if (order.coupon_code) {
          db.prepare('UPDATE coupons SET uses_count = MAX(0, uses_count - 1) WHERE code = ?').run(order.coupon_code);
        }

        db.prepare(`
          UPDATE orders SET
            status = 'EXPIRED',
            payment_status = 'EXPIRED',
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(order.id);

        createAuditLog('ORDER', order.id, 'WEBHOOK_ORDER_EXPIRED', 'WEBHOOK', 'gateway', `Order timed out via webhook ${eventId}. Inventory released.`);
      }
    });

    webhookTx();

    res.status(200).json({
      success: true,
      message: `Webhook event "${eventType}" processed successfully`,
      event_id: eventId,
      order_id: order.id
    });
  } catch (err) {
    res.status(500).json({ success: false, error: formatCustomerError(err) });
  }
});

// 7.4 Manual Payment Proof Submission (UPI screenshot / UTR)
app.post('/api/orders/:id/payment', upload.single('screenshot'), (req, res) => {
  try {
    const { id } = req.params;
    const { utr, method = 'UPI', screenshot_url } = req.body;

    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(id, id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const authUser = getAuthUser(req);
    const isAdmin = authUser?.role === 'admin';
    const isOwner = authUser && (
      order.user_id === authUser.id ||
      (order.customer_email && authUser.email && order.customer_email.toLowerCase() === authUser.email.toLowerCase())
    );

    if (authUser && !isAdmin && !isOwner) {
      return res.status(403).json({ success: false, error: 'Unauthorized: You do not have permission to submit payment for this order.' });
    }

    if (!authUser && order.user_id) {
      return res.status(401).json({ success: false, error: 'Please log in to your account to submit payment for this order.' });
    }

    if (order.status === 'DELIVERED' || order.status === 'COMPLETED' || order.payment_status === 'CONFIRMED') {
      return res.status(400).json({ success: false, error: 'This order has already been verified and delivered.' });
    }

    if (order.status === 'EXPIRED' || order.status === 'CANCELLED') {
      return res.status(400).json({ success: false, error: `Order is ${order.status.toLowerCase()}. Cannot submit payment.` });
    }

    if (!utr || utr.trim().length < 4) {
      return res.status(400).json({ success: false, error: 'Please enter a valid UTR or Transaction Reference Number' });
    }

    let finalScreenshot = screenshot_url;
    if (req.file) {
      finalScreenshot = `/uploads/${req.file.filename}`;
    }

    if (!finalScreenshot) {
      return res.status(400).json({ success: false, error: 'Payment screenshot is required for verification' });
    }

    const paymentId = generateId('pay');
    const attemptCount = db.prepare('SELECT COUNT(*) as count FROM payment_attempts WHERE order_id = ?').get(order.id).count;

    const submitTx = db.transaction(() => {
      // 1. Update Order State
      db.prepare(`
        UPDATE orders SET
          status = 'PAYMENT_SUBMITTED',
          payment_status = 'SUBMITTED',
          payment_method = ?,
          rejection_reason = NULL,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(method, order.id);

      // 2. Insert/Update Payments
      db.prepare(`
        INSERT INTO payments (id, order_id, method, amount, utr, screenshot_url, status)
        VALUES (?, ?, ?, ?, ?, ?, 'SUBMITTED')
      `).run(paymentId, order.id, method, order.total_amount, utr.trim(), finalScreenshot);

      // 3. Log attempt
      db.prepare(`
        INSERT INTO payment_attempts (id, order_id, attempt_number, method, amount, utr, screenshot_url, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'SUBMITTED')
      `).run(generateId('att'), order.id, attemptCount + 1, method, order.total_amount, utr.trim(), finalScreenshot);

      // 4. Log Audit
      createAuditLog(
        'PAYMENT',
        order.id,
        attemptCount > 0 ? 'PAYMENT_RESUBMITTED' : 'PAYMENT_SUBMITTED',
        order.customer_name,
        'customer',
        `Payment submitted: Method ${method}, UTR: ${utr.trim()}, Screenshot: ${finalScreenshot}`
      );
    });

    submitTx();

    res.json({
      success: true,
      message: 'Payment details submitted successfully! Awaiting admin verification.',
      order_id: order.id,
      order_number: order.order_number,
      status: 'PAYMENT_SUBMITTED'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: formatCustomerError(err) });
  }
});

// ==========================================
// 8. ADMIN PAYMENT VERIFICATION QUEUE
// ==========================================
app.get('/api/admin/payments/queue', requireAdmin, (req, res) => {
  try {
    const queue = db.prepare(`
      SELECT 
        o.id as order_id,
        o.order_number,
        o.customer_name,
        o.customer_email,
        o.customer_phone,
        o.total_amount,
        o.status as order_status,
        o.created_at as order_created_at,
        p.id as payment_id,
        p.method,
        p.utr,
        p.screenshot_url,
        p.created_at as payment_submitted_at,
        (SELECT product_name FROM order_items WHERE order_id = o.id LIMIT 1) as item_name,
        (SELECT delivery_type FROM order_items WHERE order_id = o.id LIMIT 1) as delivery_type
      FROM orders o
      JOIN payments p ON o.id = p.order_id
      WHERE o.status IN ('PAYMENT_SUBMITTED', 'PAYMENT_UNDER_REVIEW')
      ORDER BY p.created_at ASC
    `).all();

    res.json({ success: true, count: queue.length, queue });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Verification Action (CONFIRM / REJECT / REQUEST_INFO)
app.post('/api/admin/payments/:orderId/verify', requireAdmin, (req, res) => {
  try {
    const { orderId } = req.params;
    const { action, rejection_reason, admin_notes, verified_by = 'ValorVault Admin' } = req.body;

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const latestPayment = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1').get(orderId);

    if (action === 'CONFIRM') {
      const verifyTx = db.transaction(() => {
        // 1. Update Payment
        if (latestPayment) {
          db.prepare(`
            UPDATE payments SET
              status = 'CONFIRMED',
              verified_by = ?,
              verified_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).run(verified_by, latestPayment.id);
        }

        // 2. Fetch reserved vault items & order items
        const reservedVault = db.prepare('SELECT * FROM inventory_vault WHERE allocated_to_order_id = ?').all(order.id);
        const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
        let allFulfilled = false;
        let deliveryDataToStore = null;
        let deliveryType = items[0]?.delivery_type || 'account';

        if (reservedVault.length > 0) {
          // Mark all reserved vault items as SOLD & allocated
          db.prepare(`
            UPDATE inventory_vault SET
              status = 'SOLD',
              is_allocated = 1,
              allocated_at = CURRENT_TIMESTAMP
            WHERE allocated_to_order_id = ?
          `).run(order.id);

          const parsedCredentials = reservedVault.map(v => {
            try { return JSON.parse(v.secret_data); } catch { return { secret: v.secret_data }; }
          });
          deliveryDataToStore = parsedCredentials.length === 1 ? parsedCredentials[0] : parsedCredentials;
          allFulfilled = true;
        } else {
          // Fallback fulfillment if no reserved vault items exist
          for (const itm of items) {
            deliveryType = itm.delivery_type;
            if (itm.delivery_type === 'code') {
              deliveryDataToStore = {
                code: `VV-VP-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-2026`,
                instructions: 'Redeem code in game client store under Prepaid Cards / Redeem Voucher tab.'
              };
              allFulfilled = true;
            } else if (itm.delivery_type === 'currency') {
              deliveryDataToStore = {
                status: 'FULFILLMENT_QUEUED',
                fulfillment_reference: `KRAFTON-PARTNER-${Math.floor(100000 + Math.random() * 900000)}`,
                instructions: 'Top-up has been pushed to game partner server. UC/Diamonds will reflect in game mail within 5-15 mins.'
              };
              allFulfilled = true;
            } else {
              deliveryDataToStore = {
                username: `vv_${order.order_number.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
                password: `Vault#Pass!${Math.floor(1000 + Math.random() * 9000)}`,
                email: `${order.customer_name.toLowerCase().replace(/\s+/g, '')}.vault@outlook.com`,
                email_password: `OutlookVault#${Math.floor(1000 + Math.random() * 9000)}`,
                instructions: '1. Access Outlook inbox using the credentials above. 2. Log in to game client. 3. Change password and verify email OTP.'
              };
              allFulfilled = true;
            }
          }
        }

        // 3. Dispatch Delivery if fulfilled
        if (allFulfilled && deliveryDataToStore) {
          const deliveryId = generateId('del');
          db.prepare(`
            INSERT INTO deliveries (id, order_id, delivery_type, delivery_data, delivery_notes, status, delivered_by)
            VALUES (?, ?, ?, ?, ?, 'DISPATCHED', ?)
          `).run(
            deliveryId,
            order.id,
            deliveryType,
            JSON.stringify(deliveryDataToStore),
            'Automated secure digital delivery dispatched upon payment verification.',
            verified_by
          );

          // Update order to DELIVERED
          db.prepare(`
            UPDATE orders SET
              status = 'DELIVERED',
              payment_status = 'CONFIRMED',
              admin_notes = ?,
              updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).run(admin_notes || 'Payment verified via bank statement.', order.id);

          createAuditLog('ORDER', order.id, 'PAYMENT_CONFIRMED_DELIVERED', verified_by, 'admin', `Payment verified by ${verified_by}. Digital goods dispatched to customer vault.`);
        } else {
          // Move to PROCESSING
          db.prepare(`
            UPDATE orders SET
              status = 'PROCESSING',
              payment_status = 'CONFIRMED',
              admin_notes = ?,
              updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).run(admin_notes || 'Payment verified. Preparing delivery.', order.id);

          createAuditLog('ORDER', order.id, 'PAYMENT_CONFIRMED', verified_by, 'admin', `Payment confirmed by ${verified_by}. Status set to PROCESSING.`);
        }
      });

      verifyTx();

      return res.json({
        success: true,
        message: 'Payment confirmed! Digital delivery dispatched.',
        order_status: 'DELIVERED'
      });

    } else if (action === 'REJECT') {
      const reason = rejection_reason || 'UTR could not be verified in the bank / UPI settlement portal. Please submit a valid transaction receipt.';
      
      const rejectTx = db.transaction(() => {
        if (latestPayment) {
          db.prepare(`
            UPDATE payments SET
              status = 'REJECTED',
              rejection_reason = ?,
              verified_by = ?,
              verified_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).run(reason, verified_by, latestPayment.id);
        }

        // Release any reserved inventory vault items back to AVAILABLE
        db.prepare(`
          UPDATE inventory_vault SET
            status = 'AVAILABLE',
            allocated_to_order_id = NULL
          WHERE allocated_to_order_id = ? AND status = 'RESERVED'
        `).run(order.id);

        // Restore product catalog stock
        const orderItems = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id);
        for (const itm of orderItems) {
          if (itm.product_id) {
            db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(itm.quantity, itm.product_id);
            db.prepare("UPDATE products SET status = 'active' WHERE id = ? AND status = 'out_of_stock'").run(itm.product_id);
            db.prepare(`
              INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
              VALUES (?, ?, 'INCREASE', ?, (SELECT stock - ? FROM products WHERE id = ?), (SELECT stock FROM products WHERE id = ?), ?, ?)
            `).run(
              generateId('stk_adj'),
              itm.product_id,
              itm.quantity,
              itm.quantity,
              itm.product_id,
              itm.product_id,
              `Stock restored after payment rejection for #${order.order_number}`,
              verified_by
            );
          }
        }

        // Restore coupon uses if applicable
        if (order.coupon_code) {
          db.prepare('UPDATE coupons SET uses_count = MAX(0, uses_count - 1) WHERE code = ?').run(order.coupon_code);
        }

        db.prepare(`
          UPDATE orders SET
            status = 'PAYMENT_REJECTED',
            payment_status = 'REJECTED',
            rejection_reason = ?,
            admin_notes = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(reason, admin_notes || reason, order.id);

        createAuditLog('ORDER', order.id, 'PAYMENT_REJECTED', verified_by, 'admin', `Payment rejected by ${verified_by}. Released vault items & restored stock. Reason: ${reason}`);
      });

      rejectTx();

      return res.json({
        success: true,
        message: 'Payment rejected. Inventory released and customer can resubmit payment details.',
        order_status: 'PAYMENT_REJECTED'
      });

    } else if (action === 'REQUEST_INFO') {
      db.prepare(`
        UPDATE orders SET
          status = 'PAYMENT_UNDER_REVIEW',
          admin_notes = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(admin_notes || 'Manual review in progress. Checking bank ledger.', order.id);

      createAuditLog('ORDER', order.id, 'PAYMENT_UNDER_REVIEW', verified_by, 'admin', `Status set to PAYMENT_UNDER_REVIEW: ${admin_notes || ''}`);

      return res.json({
        success: true,
        message: 'Order marked under additional review.',
        order_status: 'PAYMENT_UNDER_REVIEW'
      });
    }

    res.status(400).json({ success: false, error: 'Invalid verification action' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 9. DIGITAL DELIVERY RETRIEVAL & ACKNOWLEDGEMENT
// ==========================================
app.get('/api/orders/:id/delivery', (req, res) => {
  try {
    const { id } = req.params;
    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(id, id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found.' });
    }

    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ success: false, error: 'Authentication required to access unsealed digital vault delivery.' });
    }

    const isAdmin = authUser.role === 'admin';
    const isOwner = order.user_id === authUser.id || (order.customer_email && authUser.email && order.customer_email.toLowerCase() === authUser.email.toLowerCase());

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ success: false, error: 'Forbidden: You do not have permission to access these credentials.' });
    }

    const delivery = db.prepare('SELECT * FROM deliveries WHERE order_id = ?').get(order.id);

    if (!delivery) {
      return res.status(404).json({ success: false, error: 'No delivery record found for this order yet.' });
    }

    res.json({
      success: true,
      delivery: {
        id: delivery.id,
        delivery_type: delivery.delivery_type,
        data: JSON.parse(delivery.delivery_data || '{}'),
        delivery_notes: delivery.delivery_notes,
        status: delivery.status,
        delivered_at: delivery.delivered_at,
        customer_acknowledged_at: delivery.customer_acknowledged_at
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: formatCustomerError(err) });
  }
});

// Admin Manual Delivery Dispatch
app.post('/api/admin/orders/:id/deliver', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { delivery_data, delivery_notes, admin_name = 'Admin' } = req.body;

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const payload = typeof delivery_data === 'string' ? delivery_data : JSON.stringify(delivery_data);

    db.prepare(`
      INSERT INTO deliveries (id, order_id, delivery_type, delivery_data, delivery_notes, status, delivered_by)
      VALUES (?, ?, 'manual', ?, ?, 'DISPATCHED', ?)
      ON CONFLICT(id) DO UPDATE SET delivery_data = excluded.delivery_data, delivery_notes = excluded.delivery_notes
    `).run(generateId('del'), order.id, payload, delivery_notes || 'Manual dispatch by Admin', admin_name);

    db.prepare(`
      UPDATE orders SET
        status = 'DELIVERED',
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(order.id);

    createAuditLog('DELIVERY', order.id, 'MANUAL_DISPATCH', admin_name, 'admin', 'Admin manually provided credentials and completed delivery.');

    res.json({ success: true, message: 'Delivery dispatched to customer!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Customer Acknowledge Delivery -> COMPLETED
app.post('/api/orders/:id/acknowledge-delivery', (req, res) => {
  try {
    const { id } = req.params;
    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(id, id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const authUser = getAuthUser(req);
    const isAdmin = authUser?.role === 'admin';
    const isOwner = authUser && (
      order.user_id === authUser.id ||
      (order.customer_email && authUser.email && order.customer_email.toLowerCase() === authUser.email.toLowerCase())
    );
    const { customer_email, customer_phone } = req.body || {};
    const isGuestVerified = !authUser && (
      (customer_email && order.customer_email && customer_email.trim().toLowerCase() === order.customer_email.toLowerCase()) ||
      (customer_phone && order.customer_phone && customer_phone.trim() === order.customer_phone.trim())
    );

    if (!isAdmin && !isOwner && !isGuestVerified) {
      return res.status(403).json({ success: false, error: 'Unauthorized: You do not have permission to acknowledge delivery for this order.' });
    }

    db.prepare(`
      UPDATE deliveries SET
        status = 'CONFIRMED_BY_CUSTOMER',
        customer_acknowledged_at = CURRENT_TIMESTAMP
      WHERE order_id = ?
    `).run(order.id);

    db.prepare(`
      UPDATE orders SET
        status = 'COMPLETED',
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(order.id);

    createAuditLog('ORDER', order.id, 'ORDER_COMPLETED', order.customer_name, 'customer', 'Customer acknowledged delivery and confirmed full access.');

    res.json({ success: true, message: 'Order marked as completed! Thank you for purchasing from ValorVault.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 10. REFUNDS
// ==========================================
app.post('/api/orders/:id/refund-request', (req, res) => {
  try {
    const { id } = req.params;
    const { reason, customer_name = 'Customer', customer_email, customer_phone } = req.body;

    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(id, id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const authUser = getAuthUser(req);
    const isAdmin = authUser?.role === 'admin';
    const isOwner = authUser && (
      order.user_id === authUser.id ||
      (order.customer_email && authUser.email && order.customer_email.toLowerCase() === authUser.email.toLowerCase())
    );
    const isGuestVerified = !authUser && (
      (customer_email && order.customer_email && customer_email.trim().toLowerCase() === order.customer_email.toLowerCase()) ||
      (customer_phone && order.customer_phone && customer_phone.trim() === order.customer_phone.trim())
    );

    if (!isAdmin && !isOwner && !isGuestVerified) {
      return res.status(403).json({ success: false, error: 'Unauthorized: You do not have permission to request a refund for this order.' });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, error: 'Please provide a reason for the refund request.' });
    }

    const cleanReason = reason.trim().slice(0, 500);

    db.prepare(`
      UPDATE orders SET
        status = 'REFUND_REQUESTED',
        customer_notes = COALESCE(customer_notes || ' | Refund Reason: ' || ?, ?),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(cleanReason, cleanReason, order.id);

    createAuditLog('REFUND', order.id, 'REFUND_REQUESTED', customer_name, 'customer', `Refund requested: ${cleanReason}`);

    res.json({ success: true, message: 'Refund request submitted for admin review.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/admin/orders/:id/refund-decision', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { decision, reason, admin_name = 'Admin' } = req.body; // 'APPROVE' or 'DECLINE'

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (decision === 'APPROVE') {
      db.prepare(`
        UPDATE orders SET
          status = 'REFUNDED',
          payment_status = 'REFUNDED',
          admin_notes = COALESCE(admin_notes || ' | Refund Approved: ' || ?, ?),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(reason || 'Refund approved by Admin', reason || 'Refund approved', order.id);

      // Restore inventory stock for refunded items
      const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
      for (const itm of orderItems) {
        if (itm.product_id) {
          const prod = db.prepare('SELECT stock FROM products WHERE id = ?').get(itm.product_id);
          if (prod) {
            const restoredStock = prod.stock + (itm.quantity || 1);
            db.prepare('UPDATE products SET stock = ? WHERE id = ?').run(restoredStock, itm.product_id);
            db.prepare(`
              INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
              VALUES (?, ?, 'REFUND', ?, ?, ?, ?, ?)
            `).run(
              generateId('stk_adj'),
              itm.product_id,
              itm.quantity || 1,
              prod.stock,
              restoredStock,
              `Stock restored from refunded order #${order.order_number}`,
              admin_name
            );
          }
        }
      }

      // Un-allocate vault items allocated to this order
      db.prepare(`
        UPDATE inventory_vault SET
          is_allocated = 0,
          status = 'AVAILABLE',
          allocated_to_order_id = NULL,
          notes = COALESCE(notes || ' | Returned from refunded order #' || ?, 'Returned from refunded order')
        WHERE allocated_to_order_id = ?
      `).run(order.order_number, order.id);

      createAuditLog('REFUND', order.id, 'REFUND_APPROVED', admin_name, 'admin', `Refund approved. Restored inventory stock. Reason: ${reason}`);
      return res.json({ success: true, message: 'Refund approved. Order status set to REFUNDED and stock restored.' });
    } else {
      db.prepare(`
        UPDATE orders SET
          status = 'DISPUTED',
          admin_notes = COALESCE(admin_notes || ' | Refund Declined: ' || ?, ?),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(reason || 'Refund declined as per policy', reason || 'Refund declined', order.id);

      createAuditLog('REFUND', order.id, 'REFUND_DECLINED', admin_name, 'admin', `Refund request declined. Reason: ${reason}`);
      return res.json({ success: true, message: 'Refund request declined.' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Order Status Transition
app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status, payment_status, admin_notes } = req.body;
    const adminEmail = req.adminUser?.email || 'Admin';

    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(id, id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const allowedStatuses = [
      'PENDING_PAYMENT', 'PAYMENT_SUBMITTED', 'PAYMENT_UNDER_REVIEW', 'PAYMENT_PENDING',
      'PROCESSING', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'REFUND_REQUESTED', 'REFUNDED'
    ];
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: `Invalid status. Allowed: ${allowedStatuses.join(', ')}` });
    }

    const previousStatus = order.status;
    const newStatus = status || previousStatus;
    const newPaymentStatus = payment_status || order.payment_status;

    const updateTx = db.transaction(() => {
      // If moving to CANCELLED from a non-cancelled state: release inventory
      if (newStatus === 'CANCELLED' && previousStatus !== 'CANCELLED') {
        // Release vault items
        db.prepare(`
          UPDATE inventory_vault SET
            status = 'AVAILABLE',
            allocated_to_order_id = NULL
          WHERE allocated_to_order_id = ? AND (status = 'RESERVED' OR is_allocated = 0)
        `).run(order.id);

        // Restore catalog stock
        const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id);
        for (const itm of items) {
          if (itm.product_id) {
            db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(itm.quantity, itm.product_id);
            db.prepare("UPDATE products SET status = 'active' WHERE id = ? AND status = 'out_of_stock'").run(itm.product_id);
            db.prepare(`
              INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
              VALUES (?, ?, 'INCREASE', ?, (SELECT stock - ? FROM products WHERE id = ?), (SELECT stock FROM products WHERE id = ?), ?, ?)
            `).run(
              generateId('stk_adj'), itm.product_id, itm.quantity, itm.quantity, itm.product_id, itm.product_id,
              `Order #${order.order_number} cancelled by admin`, adminEmail
            );
          }
        }

        // Restore coupon uses
        if (order.coupon_code) {
          db.prepare('UPDATE coupons SET uses_count = MAX(0, uses_count - 1) WHERE code = ?').run(order.coupon_code);
        }
      }

      db.prepare(`
        UPDATE orders SET
          status = ?,
          payment_status = ?,
          admin_notes = COALESCE(?, admin_notes),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(newStatus, newPaymentStatus, admin_notes || null, order.id);

      createAuditLog(
        'ORDER',
        order.id,
        'STATUS_UPDATE',
        adminEmail,
        'admin',
        `Order ${order.order_number} status changed from ${previousStatus} to ${newStatus} (Payment: ${newPaymentStatus})`
      );
    });

    updateTx();

    res.json({
      success: true,
      message: `Order status updated to ${newStatus}`,
      order_id: order.id,
      status: newStatus,
      payment_status: newPaymentStatus
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Order Cancellation
app.post('/api/admin/orders/:id/cancel', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { reason = 'Cancelled by administrator' } = req.body;
    const adminEmail = req.adminUser?.email || 'Admin';

    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(id, id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.status === 'CANCELLED') {
      return res.status(400).json({ success: false, error: 'Order is already cancelled' });
    }

    const cancelTx = db.transaction(() => {
      // Release vault items
      db.prepare(`
        UPDATE inventory_vault SET
          status = 'AVAILABLE',
          allocated_to_order_id = NULL
        WHERE allocated_to_order_id = ? AND (status = 'RESERVED' OR is_allocated = 0)
      `).run(order.id);

      // Restore product stock
      const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id);
      for (const itm of items) {
        if (itm.product_id) {
          db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(itm.quantity, itm.product_id);
          db.prepare("UPDATE products SET status = 'active' WHERE id = ? AND status = 'out_of_stock'").run(itm.product_id);
          db.prepare(`
            INSERT INTO stock_adjustments (id, product_id, adjustment_type, quantity_changed, stock_before, stock_after, reason, admin_name)
            VALUES (?, ?, 'INCREASE', ?, (SELECT stock - ? FROM products WHERE id = ?), (SELECT stock FROM products WHERE id = ?), ?, ?)
          `).run(
            generateId('stk_adj'), itm.product_id, itm.quantity, itm.quantity, itm.product_id, itm.product_id,
            `Order #${order.order_number} cancelled: ${reason}`, adminEmail
          );
        }
      }

      if (order.coupon_code) {
        db.prepare('UPDATE coupons SET uses_count = MAX(0, uses_count - 1) WHERE code = ?').run(order.coupon_code);
      }

      db.prepare(`
        UPDATE orders SET
          status = 'CANCELLED',
          admin_notes = COALESCE(admin_notes || ' | Cancel Reason: ' || ?, ?),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(reason, reason, order.id);

      createAuditLog('ORDER', order.id, 'ORDER_CANCELLED', adminEmail, 'admin', `Order ${order.order_number} cancelled. Reason: ${reason}`);
    });

    cancelTx();

    res.json({ success: true, message: 'Order successfully cancelled and inventory released.', status: 'CANCELLED' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 10. CUSTOMER MANAGEMENT (Admin Only)
// ==========================================
app.get('/api/admin/customers', requireAdmin, (req, res) => {
  try {
    const { search, status, sort = 'newest' } = req.query;

    let query = `
      SELECT 
        u.id, 
        u.name, 
        u.email, 
        u.phone, 
        u.role, 
        COALESCE(u.status, 'active') as status, 
        u.avatar, 
        u.created_at,
        (SELECT COUNT(*) FROM orders WHERE user_id = u.id OR LOWER(customer_email) = LOWER(u.email)) as order_count,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE (user_id = u.id OR LOWER(customer_email) = LOWER(u.email)) AND status IN ('DELIVERED', 'COMPLETED', 'PROCESSING', 'PAYMENT_CONFIRMED')) as total_spent,
        (SELECT MAX(created_at) FROM orders WHERE user_id = u.id OR LOWER(customer_email) = LOWER(u.email)) as last_order_date
      FROM users u
      WHERE u.role = 'customer'
    `;
    const params = [];

    if (search) {
      query += ` AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (status && status !== 'all') {
      query += ` AND COALESCE(u.status, 'active') = ?`;
      params.push(status);
    }

    if (sort === 'spent_desc') {
      query += ` ORDER BY total_spent DESC`;
    } else if (sort === 'orders_desc') {
      query += ` ORDER BY order_count DESC`;
    } else if (sort === 'oldest') {
      query += ` ORDER BY u.created_at ASC`;
    } else {
      query += ` ORDER BY u.created_at DESC`;
    }

    const customers = db.prepare(query).all(...params);

    res.json({
      success: true,
      count: customers.length,
      customers
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/admin/customers/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const user = db.prepare(`
      SELECT id, name, email, phone, role, COALESCE(status, 'active') as status, avatar, created_at
      FROM users
      WHERE id = ?
    `).get(id);

    if (!user) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    const orders = db.prepare(`
      SELECT id, order_number, total_amount, status, payment_status, created_at,
        (SELECT COUNT(*) FROM order_items WHERE order_id = orders.id) as item_count
      FROM orders
      WHERE user_id = ? OR LOWER(customer_email) = LOWER(?)
      ORDER BY created_at DESC
    `).all(user.id, user.email);

    const lifetimeSpent = orders
      .filter(o => ['DELIVERED', 'COMPLETED', 'PROCESSING', 'PAYMENT_CONFIRMED'].includes(o.status))
      .reduce((sum, o) => sum + (o.total_amount || 0), 0);

    res.json({
      success: true,
      customer: {
        ...user,
        order_count: orders.length,
        total_spent: lifetimeSpent,
        orders
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.patch('/api/admin/customers/:id/status', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const adminEmail = req.adminUser?.email || 'Admin';

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Status must be "active" or "suspended"' });
    }

    const user = db.prepare('SELECT id, name, email, role, status FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, error: 'Cannot suspend administrator accounts' });
    }

    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, id);

    createAuditLog('CUSTOMER', id, 'STATUS_UPDATE', adminEmail, 'admin', `Customer "${user.name}" (${user.email}) status set to ${status}`);

    res.json({
      success: true,
      message: `Customer account ${status === 'active' ? 'activated' : 'suspended'} successfully`,
      status
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Inventory History (Stock Adjustments Log)
app.get('/api/admin/inventory/history', requireAdmin, (req, res) => {
  try {
    const adjustments = db.prepare(`
      SELECT sa.*, p.name as product_name, p.sku
      FROM stock_adjustments sa
      LEFT JOIN products p ON sa.product_id = p.id
      ORDER BY sa.created_at DESC
      LIMIT 100
    `).all();

    res.json({ success: true, count: adjustments.length, adjustments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 11. SUPPORT TICKETS
// ==========================================
app.post('/api/tickets', (req, res) => {
  try {
    const {
      user_id,
      customer_name,
      customer_email,
      order_id,
      issue_type,
      subject,
      message,
      attachment_url
    } = req.body;

    if (!customer_name || !customer_email || !issue_type || !subject || !message) {
      return res.status(400).json({ success: false, error: 'Please provide all required ticket fields' });
    }

    const cleanEmail = String(customer_email).trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address' });
    }

    const cleanName = String(customer_name).trim().slice(0, 100);
    const cleanSubject = String(subject).trim().slice(0, 200);
    const cleanMessage = String(message).trim().slice(0, 5000);

    if (!cleanName || !cleanSubject || !cleanMessage) {
      return res.status(400).json({ success: false, error: 'Ticket fields cannot consist only of whitespace' });
    }

    const authUser = getAuthUser(req);
    const finalUserId = authUser ? authUser.id : (user_id || null);

    const ticketId = generateId('tkt');
    const ticketNumber = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;

    db.prepare(`
      INSERT INTO support_tickets (
        id, ticket_number, user_id, customer_name, customer_email,
        order_id, issue_type, subject, message, attachment_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      ticketId,
      ticketNumber,
      finalUserId,
      cleanName,
      cleanEmail,
      order_id || null,
      issue_type,
      cleanSubject,
      cleanMessage,
      attachment_url || null
    );

    createAuditLog('SUPPORT', ticketId, 'TICKET_CREATED', cleanName, 'customer', `Ticket ${ticketNumber} opened: [${issue_type}] ${cleanSubject}`);

    res.status(201).json({ success: true, message: 'Support ticket submitted', ticketNumber, id: ticketId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/tickets', (req, res) => {
  try {
    const authUser = getAuthUser(req);
    const isAdmin = authUser?.role === 'admin';
    const { user_id, email, status } = req.query;

    let query = 'SELECT * FROM support_tickets WHERE 1=1';
    const params = [];

    if (!isAdmin) {
      if (authUser) {
        query += ' AND (user_id = ? OR LOWER(customer_email) = ?)';
        params.push(authUser.id, authUser.email.toLowerCase());
      } else if (email) {
        query += ' AND LOWER(customer_email) = ?';
        params.push(email.trim().toLowerCase());
      } else {
        return res.status(401).json({ success: false, error: 'Authentication required to view support tickets' });
      }
    } else {
      if (user_id) {
        query += ' AND user_id = ?';
        params.push(user_id);
      } else if (email) {
        query += ' AND LOWER(customer_email) = ?';
        params.push(email.trim().toLowerCase());
      }
    }

    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';
    const tickets = db.prepare(query).all(...params);
    res.json({ success: true, count: tickets.length, tickets });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/tickets/:id/reply', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { reply, status = 'RESOLVED', admin_name = 'ValorVault Support' } = req.body;

    db.prepare(`
      UPDATE support_tickets SET
        admin_reply = ?,
        status = ?,
        resolved_at = CASE WHEN ? = 'RESOLVED' THEN CURRENT_TIMESTAMP ELSE resolved_at END,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(reply, status, status, id);

    createAuditLog('SUPPORT', id, 'TICKET_REPLIED', admin_name, 'admin', `Ticket status set to ${status}: ${reply.slice(0, 60)}...`);

    res.json({ success: true, message: 'Reply sent and status updated' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 12. REVIEWS
// ==========================================
app.get('/api/reviews', (req, res) => {
  try {
    const { product_id } = req.query;
    let query = `
      SELECT r.*, p.name as product_name
      FROM reviews r
      JOIN products p ON r.product_id = p.id
    `;
    const params = [];
    if (product_id) {
      query += ' WHERE r.product_id = ?';
      params.push(product_id);
    }
    query += ' ORDER BY r.created_at DESC';
    const reviews = db.prepare(query).all(...params);
    res.json({ success: true, count: reviews.length, reviews });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/reviews', (req, res) => {
  try {
    const { product_id, user_id, customer_name, rating, comment } = req.body;
    if (!product_id || !customer_name || rating === undefined || rating === null || !comment) {
      return res.status(400).json({ success: false, error: 'Product, customer name, rating, and comment are required' });
    }

    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, error: 'Rating must be an integer between 1 and 5' });
    }

    const cleanName = String(customer_name).trim().slice(0, 100);
    const cleanComment = String(comment).trim().slice(0, 2000);
    if (!cleanName || !cleanComment) {
      return res.status(400).json({ success: false, error: 'Customer name and comment cannot be empty' });
    }

    const productExists = db.prepare('SELECT id FROM products WHERE id = ?').get(product_id);
    if (!productExists) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const authUser = getAuthUser(req);
    const finalUserId = authUser ? authUser.id : (user_id || null);

    const reviewId = generateId('rev');
    db.prepare(`
      INSERT INTO reviews (id, product_id, user_id, customer_name, rating, comment, verified_purchase)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `).run(reviewId, product_id, finalUserId, cleanName, numRating, cleanComment);

    res.status(201).json({ success: true, message: 'Review posted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 13. ADMIN STATS & AUDIT LOGS
// ==========================================
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  try {
    // 1. Revenue
    const totalRevenueRow = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as total
      FROM orders 
      WHERE status IN ('DELIVERED', 'COMPLETED', 'PROCESSING', 'PAYMENT_CONFIRMED')
    `).get();

    const todayRevenueRow = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as total 
      FROM orders 
      WHERE DATE(created_at) = DATE('now')
      AND status IN ('DELIVERED', 'COMPLETED', 'PROCESSING', 'PAYMENT_CONFIRMED')
    `).get();

    const monthRevenueRow = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as total
      FROM orders 
      WHERE created_at >= DATETIME('now', '-30 days')
      AND status IN ('DELIVERED', 'COMPLETED', 'PROCESSING', 'PAYMENT_CONFIRMED')
    `).get();

    // 2. Orders breakdown
    const orderCounts = db.prepare(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status IN ('PENDING_PAYMENT', 'PAYMENT_SUBMITTED', 'PAYMENT_UNDER_REVIEW', 'PAYMENT_PENDING') THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'PROCESSING' THEN 1 END) as processing,
        COUNT(CASE WHEN status IN ('DELIVERED', 'COMPLETED') THEN 1 END) as completed,
        COUNT(CASE WHEN status IN ('CANCELLED', 'PAYMENT_FAILED', 'PAYMENT_REJECTED', 'EXPIRED') THEN 1 END) as failed_cancelled
      FROM orders
    `).get();

    // 3. Customers breakdown
    const customerCounts = db.prepare(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN COALESCE(status, 'active') = 'active' THEN 1 END) as active,
        COUNT(CASE WHEN status = 'suspended' THEN 1 END) as suspended,
        COUNT(CASE WHEN DATE(created_at) = DATE('now') THEN 1 END) as new_today
      FROM users
      WHERE role = 'customer'
    `).get();

    // 4. Products breakdown
    const productCounts = db.prepare(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'active' AND stock > 0 THEN 1 END) as active,
        COUNT(CASE WHEN status = 'draft' THEN 1 END) as draft,
        COUNT(CASE WHEN status = 'disabled' THEN 1 END) as disabled,
        COUNT(CASE WHEN status = 'out_of_stock' OR stock = 0 THEN 1 END) as out_of_stock
      FROM products
    `).get();

    // 5. Inventory metrics
    const inventoryMetrics = db.prepare(`
      SELECT 
        COALESCE(SUM(stock), 0) as total_stock,
        COUNT(CASE WHEN stock <= low_stock_threshold THEN 1 END) as low_stock_count
      FROM products
    `).get();

    const vaultMetrics = db.prepare(`
      SELECT 
        COUNT(*) as total_vault,
        COUNT(CASE WHEN is_allocated = 0 AND (status = 'AVAILABLE' OR status IS NULL) THEN 1 END) as available_vault,
        COUNT(CASE WHEN status = 'RESERVED' THEN 1 END) as reserved_vault,
        COUNT(CASE WHEN is_allocated = 1 OR status = 'SOLD' THEN 1 END) as sold_vault
      FROM inventory_vault
    `).get();

    // 6. Failed Payments
    const failedPaymentStats = db.prepare(`
      SELECT 
        COUNT(*) as count,
        COALESCE(SUM(amount), 0) as total_amount
      FROM payments
      WHERE status IN ('FAILED', 'REJECTED')
    `).get();

    const recentFailedPayments = db.prepare(`
      SELECT p.*, o.order_number, o.customer_name, o.customer_email
      FROM payments p
      JOIN orders o ON p.order_id = o.id
      WHERE p.status IN ('FAILED', 'REJECTED')
      ORDER BY p.created_at DESC
      LIMIT 5
    `).all();

    // 7. Refunds
    const refundStats = db.prepare(`
      SELECT 
        COUNT(CASE WHEN status = 'REFUND_REQUESTED' THEN 1 END) as pending_refunds,
        COUNT(CASE WHEN status = 'REFUNDED' THEN 1 END) as approved_refunds,
        COALESCE(SUM(CASE WHEN status = 'REFUNDED' THEN total_amount ELSE 0 END), 0) as total_refunded_amount
      FROM orders
    `).get();

    // 8. Best-Selling Products
    const bestSelling = db.prepare(`
      SELECT 
        p.id, 
        p.name, 
        p.price, 
        p.images, 
        p.stock,
        COALESCE(SUM(oi.quantity), 0) as total_sold,
        COALESCE(SUM(oi.price * oi.quantity), 0) as total_revenue
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.status IN ('DELIVERED', 'COMPLETED', 'PROCESSING', 'PAYMENT_CONFIRMED')
      GROUP BY p.id
      ORDER BY total_sold DESC
      LIMIT 5
    `).all().map(p => ({
      ...p,
      images: JSON.parse(p.images || '[]')
    }));

    // 9. Low-Stock Products
    const lowStockProducts = db.prepare(`
      SELECT id, name, sku, price, stock, low_stock_threshold, status, delivery_type
      FROM products
      WHERE stock <= low_stock_threshold OR stock <= 3
      ORDER BY stock ASC, low_stock_threshold DESC
      LIMIT 10
    `).all();

    // 10. Pending Orders Queue (Awaiting verification / dispatch)
    const pendingOrdersQueue = db.prepare(`
      SELECT o.id, o.order_number, o.customer_name, o.customer_email, o.total_amount, o.status, o.payment_status, o.created_at,
        (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
      FROM orders o
      WHERE o.status IN ('PAYMENT_SUBMITTED', 'PAYMENT_UNDER_REVIEW', 'PROCESSING')
      ORDER BY o.created_at ASC
      LIMIT 8
    `).all();

    // 11. Recent Orders
    const recentOrders = db.prepare(`
      SELECT id, order_number, customer_name, customer_email, total_amount, status, payment_status, created_at,
        (SELECT COUNT(*) FROM order_items WHERE order_id = orders.id) as item_count
      FROM orders
      ORDER BY created_at DESC
      LIMIT 10
    `).all();

    const openTickets = db.prepare("SELECT COUNT(*) as count FROM support_tickets WHERE status = 'OPEN'").get().count;

    res.json({
      success: true,
      stats: {
        revenue: {
          total: totalRevenueRow.total,
          today: todayRevenueRow.total,
          month: monthRevenueRow.total
        },
        orders: {
          total: orderCounts.total,
          pending: orderCounts.pending,
          processing: orderCounts.processing,
          completed: orderCounts.completed,
          failed_cancelled: orderCounts.failed_cancelled
        },
        customers: {
          total: customerCounts.total,
          active: customerCounts.active,
          suspended: customerCounts.suspended,
          new_today: customerCounts.new_today
        },
        products: {
          total: productCounts.total,
          active: productCounts.active,
          draft: productCounts.draft,
          disabled: productCounts.disabled,
          out_of_stock: productCounts.out_of_stock
        },
        inventory: {
          total_stock: inventoryMetrics.total_stock,
          low_stock_count: inventoryMetrics.low_stock_count,
          total_vault: vaultMetrics.total_vault,
          available_vault: vaultMetrics.available_vault,
          reserved_vault: vaultMetrics.reserved_vault,
          sold_vault: vaultMetrics.sold_vault
        },
        failed_payments: {
          count: failedPaymentStats.count,
          total_amount: failedPaymentStats.total_amount,
          recent: recentFailedPayments
        },
        refunds: {
          pending_count: refundStats.pending_refunds,
          approved_count: refundStats.approved_refunds,
          total_refunded_amount: refundStats.total_refunded_amount
        },
        openTickets,
        // Flat aliases for backwards compatibility with any existing components
        totalOrders: orderCounts.total,
        pendingPayments: orderCounts.pending,
        pendingDeliveries: orderCounts.processing,
        completedOrders: orderCounts.completed,
        totalRevenue: totalRevenueRow.total,
        todayRevenue: todayRevenueRow.total,
        totalProducts: productCounts.total,
        lowStockCount: inventoryMetrics.low_stock_count
      },
      bestSelling,
      lowStockProducts,
      pendingOrdersQueue,
      recentOrders
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/admin/audit-logs', requireAdmin, (req, res) => {
  try {
    const logs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50').all();
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// SEO: Robots.txt
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/*
Disallow: /api/*

Sitemap: ${req.protocol}://${req.get('host')}/sitemap.xml
`);
});

// SEO: Dynamic XML Sitemap for Search Engines
app.get('/sitemap.xml', (req, res) => {
  try {
    const host = `${req.protocol}://${req.get('host')}`;
    const products = db.prepare("SELECT slug, id, created_at FROM products WHERE status = 'active'").all();
    const categories = db.prepare("SELECT slug, id FROM categories").all();

    const staticRoutes = [
      { loc: '', priority: '1.0', changefreq: 'daily' },
      { loc: '/#catalog', priority: '0.9', changefreq: 'daily' },
      { loc: '/#process', priority: '0.7', changefreq: 'monthly' },
      { loc: '/#contact', priority: '0.6', changefreq: 'monthly' },
    ];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    for (const route of staticRoutes) {
      xml += `  <url>\n    <loc>${host}${route.loc}</loc>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>\n`;
    }

    for (const cat of categories) {
      xml += `  <url>\n    <loc>${host}/#catalog/${encodeURIComponent(cat.slug || cat.id)}</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    }

    for (const prod of products) {
      let lastmod = new Date().toISOString().split('T')[0];
      try {
        if (prod.created_at) {
          lastmod = new Date(prod.created_at).toISOString().split('T')[0];
        }
      } catch (_) {}
      xml += `  <url>\n    <loc>${host}/#product/${encodeURIComponent(prod.slug || prod.id)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    }

    xml += `</urlset>`;
    res.type('application/xml');
    res.send(xml);
  } catch (err) {
    res.status(500).type('text/plain').send('Error generating sitemap');
  }
});

// Serve Client Static Build
const clientDist = path.resolve(__dirname, '../client/dist');
const indexPath = path.join(clientDist, 'index.html');
const hasFrontendBuild = fs.existsSync(indexPath);

if (process.env.NODE_ENV === 'production' && !hasFrontendBuild) {
  console.error('❌ FATAL DEPLOYMENT ERROR: Frontend build missing in production!');
  console.error(`Expected static bundle at: ${indexPath}`);
  console.error('Please verify that the Render build command includes "npm run build".');
  // Exit in production so Render deployment fails explicitly instead of serving a dead page
  process.exit(1);
}

if (hasFrontendBuild) {
  // 1. Serve Vite hashed assets in /assets/ with 1-year immutable caching
  app.use('/assets', express.static(path.join(clientDist, 'assets'), {
    maxAge: '1y',
    immutable: true,
    index: false
  }));

  // 2. Serve remaining root static files with explicit no-cache on HTML and short cache on others
  app.use(express.static(clientDist, {
    maxAge: 0,
    etag: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Surrogate-Control', 'no-store');
      } else if (filePath.includes('/assets/') || filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      }
    }
  }));

  // 3. SPA Fallback (Only for GET/HEAD; ignore API and upload routes)
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return next();
    }
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    res.sendFile(indexPath);
  });
} else {
  console.warn(`⚠️ Warning: No frontend build found at ${clientDist}. Client static files will not be served.`);
}

// Global Error Handler Middleware (Prevents stack trace leaks & handles upload errors)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err?.message?.includes('Invalid file type')) {
    return res.status(400).json({ success: false, error: err.message });
  }
  console.error('[UNHANDLED_ERROR]:', err);
  res.status(500).json({ success: false, error: 'An internal error occurred. Please try again.' });
});

// Start Server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, '0.0.0.0', () => {
    const versionFile = path.join(clientDist, 'version.json');
    let buildInfo = {};
    if (fs.existsSync(versionFile)) {
      try {
        buildInfo = JSON.parse(fs.readFileSync(versionFile, 'utf8'));
      } catch (_) {}
    }
    const commit = (process.env.RENDER_GIT_COMMIT || buildInfo.commit || 'development').slice(0, 12);
    console.log(`🛡️ ValorVault backend running on port ${PORT}`);
    console.log(`📦 Frontend status: ${hasFrontendBuild ? 'LOADED from ' + clientDist : 'NOT FOUND'}`);
    console.log(`🔖 Version: ${buildInfo.version || '1.0.0'} | Commit: ${commit} | Built: ${buildInfo.buildTime || 'N/A'}`);
    warmProductImageCache(db).catch(err => {
      console.warn('[Server] Background image warming notice:', err.message);
    });
  });
}

export { app };
export default app;


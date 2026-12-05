import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { getDatabase } from '@netlify/database';
import { getStore } from '@netlify/blobs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT || 4000);
const DATA_DIR = path.join(__dirname, 'data');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const MEETINGS_FILE = path.join(DATA_DIR, 'meetings.json');
const CLIENT_DIST = path.join(__dirname, '../client/dist');
const isNetlifyRuntime = Boolean(process.env.NETLIFY || process.env.NETLIFY_DEV || process.env.NETLIFY_DB_URL || process.env.NETLIFY_SITE_ID);
const db = isNetlifyRuntime ? getDatabase() : null;
const uploadStore = isNetlifyRuntime ? getStore('mahmood-ceramics-uploads') : null;

if (!isNetlifyRuntime) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'wasm-unsafe-eval'"],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
    imgSrc: ["'self'", 'data:', 'blob:'],
    connectSrc: ["'self'", 'blob:', 'data:'],
    workerSrc: ["'self'", 'blob:'],
    mediaSrc: ["'self'", 'blob:'],
    objectSrc: ["'none'"],
    frameAncestors: ["'self'"]
  } }
}));

// Small built-in gzip layer for text assets (no extra dependency). Pre-compressed once, then cached in memory.
const GZIP_TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.gltf': 'model/gltf+json', '.txt': 'text/plain; charset=utf-8' };
const gzipCache = new Map();
function serveGzipped(req, res, next) {
  if (isNetlifyRuntime) return next();
  if (req.method !== 'GET' || !/\bgzip\b/.test(req.headers['accept-encoding'] || '')) return next();
  const ext = path.extname(req.path).toLowerCase();
  const type = GZIP_TYPES[ext];
  if (!type) return next();
  let rel;
  try { rel = decodeURIComponent(req.path); } catch { return next(); }
  const root = rel.startsWith('/uploads/') ? UPLOAD_DIR : CLIENT_DIST;
  const file = path.join(root, rel.startsWith('/uploads/') ? rel.slice('/uploads/'.length) : rel);
  if (!file.startsWith(root + path.sep)) return next();
  let stat;
  try { stat = fs.statSync(file); } catch { return next(); }
  if (!stat.isFile() || stat.size < 1024) return next();
  const key = `${file}:${stat.mtimeMs}:${stat.size}`;
  let entry = gzipCache.get(key);
  if (!entry) {
    if (gzipCache.size > 200) gzipCache.clear();
    entry = zlib.gzipSync(fs.readFileSync(file), { level: 9 });
    gzipCache.set(key, entry);
  }
  const hashed = rel.startsWith('/assets/');
  res.setHeader('Content-Type', type);
  res.setHeader('Content-Encoding', 'gzip');
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader('Content-Length', entry.length);
  res.setHeader('Cache-Control', hashed ? 'public, max-age=31536000, immutable' : (rel.startsWith('/uploads/') ? 'public, max-age=604800' : 'public, max-age=0, must-revalidate'));
  res.end(entry);
}
app.use(serveGzipped);
app.use(express.json({ limit: '2mb' }));
if (!isNetlifyRuntime) app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

if (isNetlifyRuntime) {
  app.get('/uploads/:filename', async (req, res, next) => {
    try {
      const filename = path.basename(String(req.params.filename || ''));
      if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return res.status(400).end();
      const entry = await uploadStore.getWithMetadata(filename, { type: 'arrayBuffer' });
      if (!entry) return res.status(404).end();
      const extension = path.extname(filename).toLowerCase();
      const types = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json' };
      res.setHeader('Content-Type', entry.metadata?.contentType || types[extension] || 'application/octet-stream');
      res.setHeader('Cache-Control', 'public, max-age=604800');
      res.send(Buffer.from(entry.data));
    } catch (error) { next(error); }
  });
}

const revokedTokens = new Set();
const adminPassword = process.env.ADMIN_PASSWORD || 'local-demo-password';
const isProduction = process.env.NODE_ENV === 'production';
const jwtSecret = process.env.JWT_SECRET || (!isProduction ? crypto.randomBytes(48).toString('hex') : '');
if (!jwtSecret) throw new Error('JWT_SECRET is required in production. Add a long random secret to server/.env.');
if (!process.env.JWT_SECRET) console.warn('[FORMA] JWT_SECRET is temporary for this development run. Set JWT_SECRET in server/.env so tokens remain valid after server restarts.');
if (!process.env.ADMIN_PASSWORD) {
  if (isProduction) throw new Error('ADMIN_PASSWORD is required in production.');
  console.warn('[FORMA] Using demo admin password: local-demo-password. Set ADMIN_PASSWORD in server/.env before deploying.');
}

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return fallback; }
}
function writeJson(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2), 'utf8');
}
const PRODUCT_FIELDS = ['name', 'category', 'dimensions', 'material', 'description', 'image', 'tag', 'model'];
function sanitizeProduct(product) {
  const clean = {};
  for (const key of PRODUCT_FIELDS) clean[key] = String(product?.[key] ?? '').trim();
  // Extra gallery photos (the main photo stays in `image`). Local uploads or bundled images only.
  const extra = Array.isArray(product?.images) ? product.images : [];
  clean.images = [...new Set(extra.map(url => String(url ?? '').trim()))]
    .filter(url => url && url !== clean.image && /^\/(?:uploads\/[a-zA-Z0-9._-]+|images\/(?:[a-zA-Z0-9_-]+\/)?[a-zA-Z0-9._-]+)\.(png|jpe?g|webp|avif|gif|svg)$/i.test(url))
    .slice(0, 8);
  return clean;
}
async function readProducts() {
  if (isNetlifyRuntime) {
    const rows = await db.sql`SELECT id, data FROM products ORDER BY sort_order DESC, id ASC`;
    return rows.map(row => ({ ...sanitizeProduct(row.data), id: row.id }));
  }
  const products = readJson(PRODUCTS_FILE, []);
  return Array.isArray(products) ? products.map(product => ({ ...sanitizeProduct(product), id: product.id })) : [];
}

async function readSettings() {
  if (isNetlifyRuntime) {
    const rows = await db.sql`SELECT data FROM site_settings WHERE id = 1 LIMIT 1`;
    return rows[0]?.data || {};
  }
  return readJson(SETTINGS_FILE, {});
}

async function writeSettings(settings) {
  if (isNetlifyRuntime) {
    await db.sql`INSERT INTO site_settings (id, data) VALUES (1, ${JSON.stringify(settings)}::jsonb) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
    return;
  }
  writeJson(SETTINGS_FILE, settings);
}

async function readMeetings() {
  if (isNetlifyRuntime) {
    const rows = await db.sql`SELECT data FROM meetings ORDER BY created_at DESC`;
    return rows.map(row => row.data);
  }
  const meetings = readJson(MEETINGS_FILE, []);
  return Array.isArray(meetings) ? meetings : [];
}

const MEETING_STATUSES = ['Pending', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled'];
function publicMeeting(meeting) {
  return {
    trackingId: meeting.trackingId,
    meetingType: meeting.meetingType,
    date: meeting.date,
    time: meeting.time,
    status: meeting.status,
    createdAt: meeting.createdAt,
    updatedAt: meeting.updatedAt
  };
}

function validModelUrl(url) {
  if (!url) return true;
  if (['/models/cup.glb', '/models/mug.glb', '/models/teapot.glb'].includes(url)) return true;
  return /^\/uploads\/[a-zA-Z0-9._-]+\.(glb|gltf)$/i.test(url);
}

function validProduct(product) {
  const clean = sanitizeProduct(product);
  return Boolean(clean.name) &&
    ['Cups', 'Mugs', 'Teaware'].includes(clean.category) &&
    Boolean(clean.dimensions) && Boolean(clean.image) &&
    validModelUrl(clean.model);
}

function sanitizeHeroSlides(slides) {
  if (!Array.isArray(slides)) return [];
  return slides.slice(0, 5).map(slide => ({
    eyebrow: String(slide?.eyebrow ?? '').trim().slice(0, 80),
    title: String(slide?.title ?? '').trim().slice(0, 120),
    body: String(slide?.body ?? '').trim().slice(0, 320),
    cta: String(slide?.cta ?? '').trim().slice(0, 48),
    note: String(slide?.note ?? '').trim().slice(0, 48),
    model: validModelUrl(String(slide?.model ?? '').trim()) ? String(slide?.model ?? '').trim() : '',
    image: String(slide?.image ?? '').trim().slice(0, 300)
  })).filter(slide => slide.title || slide.model || slide.image);
}

function requireAdmin(req, res, next) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  if (!token) return res.status(401).json({ error: 'Your admin session has expired. Please sign in again.' });
  try {
    const claims = jwt.verify(token, jwtSecret, { issuer: 'forma-store-api', audience: 'forma-admin', algorithms: ['HS256'] });
    if (claims.sub !== 'admin' || claims.role !== 'admin' || revokedTokens.has(claims.jti)) {
      return res.status(401).json({ error: 'Your admin session is invalid. Please sign in again.' });
    }
    req.adminToken = token;
    req.adminClaims = claims;
    next();
  } catch {
    return res.status(401).json({ error: 'Your admin session has expired. Please sign in again.' });
  }
}

const storage = isNetlifyRuntime ? multer.memoryStorage() : multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.jpg';
    cb(null, `product-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${extension}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 7 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image uploads are supported.'));
    cb(null, true);
  }
});
const modelStorage = isNetlifyRuntime ? multer.memoryStorage() : multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase() === '.gltf' ? '.gltf' : '.glb';
    cb(null, `model-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${extension}`);
  }
});
const uploadModel = multer({
  storage: modelStorage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!['.glb', '.gltf'].includes(ext)) return cb(new Error('Only .glb and .gltf 3D models are supported.'));
    cb(null, true);
  }
});

async function persistUploadedFile(file, prefix) {
  if (!isNetlifyRuntime) return file.filename;
  const extension = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '') || (prefix === 'model' ? '.glb' : '.jpg');
  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extension}`;
  await uploadStore.set(filename, file.buffer, { metadata: { contentType: file.mimetype } });
  return filename;
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'forma-store-api' }));
app.post('/api/meetings', async (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 80);
  const phone = String(req.body?.phone || '').trim().slice(0, 40);
  const meetingType = String(req.body?.meetingType || '').trim().slice(0, 80);
  const date = String(req.body?.date || '').trim();
  const time = String(req.body?.time || '').trim().slice(0, 30);
  const notes = String(req.body?.notes || '').trim().slice(0, 1200);
  const parsedDate = new Date(`${date}T00:00:00Z`);
  const validDate = /^\\d{4}-\\d{2}-\\d{2}$/.test(date) && !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
  const validPhone = phone.replace(/\\D/g, '').length >= 7;

  if (!name || !validPhone || !meetingType || !validDate || !time) {
    return res.status(400).json({ error: 'Please provide a valid name, phone number, meeting type, date and time.' });
  }

  const trackingId = `MC-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
  const now = new Date().toISOString();
  const meeting = {
    id: crypto.randomUUID(), trackingId, name, phone, meetingType, date, time, notes,
    status: 'Pending', createdAt: now, updatedAt: now,
    statusHistory: [{ status: 'Pending', updatedAt: now }]
  };
  if (isNetlifyRuntime) {
    await db.sql`INSERT INTO meetings (id, tracking_id, created_at, data) VALUES (${meeting.id}, ${trackingId}, ${now}, ${JSON.stringify(meeting)}::jsonb)`;
  } else {
    const meetings = readJson(MEETINGS_FILE, []);
    meetings.unshift(meeting);
    writeJson(MEETINGS_FILE, meetings);
  }
  res.status(201).json({ meeting: publicMeeting(meeting) });
});

app.get('/api/meetings/:trackingId', async (req, res) => {
  const trackingId = String(req.params.trackingId || '').trim().toUpperCase();
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  let meeting;
  if (isNetlifyRuntime) {
    const rows = await db.sql`SELECT data FROM meetings WHERE tracking_id = ${trackingId} LIMIT 1`;
    meeting = rows[0]?.data;
  } else {
    meeting = readJson(MEETINGS_FILE, []).find(item => item.trackingId === trackingId);
  }
  if (!meeting) return res.status(404).json({ error: 'We could not find a meeting with that tracking code. Please check the code and try again.' });
  res.json({ meeting: publicMeeting(meeting) });
});

app.get('/api/products', async (_req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.json({ products: await readProducts() });
});
app.get('/api/settings', async (_req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const settings = await readSettings();
  res.json({
    brandName: settings.brandName || '',
    logoUrl: settings.logoUrl || '',
    whatsappNumber: settings.whatsappNumber || '',
    announcementText: settings.announcementText || '',
    heroTitle: settings.heroTitle || '',
    heroDescription: settings.heroDescription || '',
    storyTitle: settings.storyTitle || '',
    storyText: settings.storyText || '',
    contactEmail: settings.contactEmail || '',
    seoTitle: settings.seoTitle || '',
    seoDescription: settings.seoDescription || '',
    heroSlides: Array.isArray(settings.heroSlides) ? settings.heroSlides : []
  });
});

app.post('/api/admin/login', (req, res) => {
  const supplied = String(req.body?.password || '');
  const expected = Buffer.from(adminPassword);
  const candidate = Buffer.from(supplied);
  const valid = candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
  if (!valid) return res.status(401).json({ error: 'Incorrect admin password.' });
  const token = jwt.sign(
    { role: 'admin' },
    jwtSecret,
    { algorithm: 'HS256', subject: 'admin', issuer: 'forma-store-api', audience: 'forma-admin', jwtid: crypto.randomUUID(), expiresIn: '8h' }
  );
  res.json({ token, tokenType: 'Bearer', expiresIn: 8 * 60 * 60 });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  if (req.adminClaims?.jti) revokedTokens.add(req.adminClaims.jti);
  res.json({ ok: true });
});
app.get('/api/admin/meetings', requireAdmin, async (_req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.json({ meetings: await readMeetings() });
});

app.patch('/api/admin/meetings/:id/status', requireAdmin, async (req, res) => {
  const status = String(req.body?.status || '').trim();
  if (!MEETING_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Choose a valid status: ${MEETING_STATUSES.join(', ')}.` });
  }
  const meetings = await readMeetings();
  const meeting = meetings.find(item => item.id === req.params.id);
  if (!meeting) return res.status(404).json({ error: 'Meeting request not found.' });
  const now = new Date().toISOString();
  const updated = {
    ...meeting,
    status,
    updatedAt: now,
    statusHistory: [...(Array.isArray(meeting.statusHistory) ? meeting.statusHistory : []), { status, updatedAt: now }]
  };
  if (isNetlifyRuntime) {
    await db.sql`UPDATE meetings SET data = ${JSON.stringify(updated)}::jsonb WHERE id = ${req.params.id}`;
  } else {
    const all = readJson(MEETINGS_FILE, []);
    const index = all.findIndex(item => item.id === req.params.id);
    all[index] = updated;
    writeJson(MEETINGS_FILE, all);
  }
  res.json({ meeting: updated });
});

app.get('/api/admin/settings', requireAdmin, async (_req, res) => res.json(await readSettings()));
app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const current = await readSettings();
  const limits = {
    brandName: 40, logoUrl: 300, whatsappNumber: 20, announcementText: 140,
    heroTitle: 120, heroDescription: 320, storyTitle: 120,
    storyText: 1000, contactEmail: 160, seoTitle: 90, seoDescription: 320
  };
  const settings = { ...current };
  for (const [key, maxLength] of Object.entries(limits)) {
    const value = String(req.body?.[key] ?? current[key] ?? '').trim().slice(0, maxLength);
    settings[key] = key === 'whatsappNumber' ? value.replace(/\\D/g, '') : value;
  }
  if (req.body?.heroSlides !== undefined) settings.heroSlides = sanitizeHeroSlides(req.body.heroSlides);
  const required = ['brandName', 'announcementText', 'heroTitle', 'heroDescription', 'storyTitle', 'storyText', 'contactEmail', 'seoTitle', 'seoDescription'];
  if (required.some(key => !settings[key])) return res.status(400).json({ error: 'Please complete the required website and SEO settings.' });
  await writeSettings(settings);
  res.json({ settings });
});

app.post('/api/admin/upload', requireAdmin, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please choose an image to upload.' });
  const filename = await persistUploadedFile(req.file, 'product');
  res.status(201).json({ url: `/uploads/${filename}` });
});

app.post('/api/admin/upload-model', requireAdmin, uploadModel.single('model'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please choose a .glb or .gltf 3D model to upload.' });
  const filename = await persistUploadedFile(req.file, 'model');
  res.status(201).json({ url: `/uploads/${filename}` });
});

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  if (!validProduct(req.body)) return res.status(400).json({ error: 'Please complete the required product fields.' });
  const product = { ...sanitizeProduct(req.body), id: `p-${crypto.randomBytes(6).toString('hex')}` };
  if (isNetlifyRuntime) {
    await db.sql`INSERT INTO products (id, sort_order, data) VALUES (${product.id}, ${Date.now()}, ${JSON.stringify(product)}::jsonb)`;
  } else {
    const products = await readProducts();
    products.unshift(product);
    writeJson(PRODUCTS_FILE, products);
  }
  res.status(201).json({ product, products: await readProducts() });
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  if (!validProduct(req.body)) return res.status(400).json({ error: 'Please complete the required product fields.' });
  const product = { ...sanitizeProduct(req.body), id: req.params.id };
  if (isNetlifyRuntime) {
    const rows = await db.sql`UPDATE products SET data = ${JSON.stringify(product)}::jsonb WHERE id = ${req.params.id} RETURNING id`;
    if (!rows.length) return res.status(404).json({ error: 'Product not found.' });
  } else {
    const products = await readProducts();
    const index = products.findIndex(item => item.id === req.params.id);
    if (index < 0) return res.status(404).json({ error: 'Product not found.' });
    products[index] = product;
    writeJson(PRODUCTS_FILE, products);
  }
  res.json({ product, products: await readProducts() });
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  if (isNetlifyRuntime) {
    await db.sql`DELETE FROM products WHERE id = ${req.params.id}`;
  } else {
    const products = (await readProducts()).filter(item => item.id !== req.params.id);
    writeJson(PRODUCTS_FILE, products);
  }
  res.json({ products: await readProducts() });
});

// Demo knowledge replies. Replace this route with your chosen AI provider to enable a real AI assistant.
app.post('/api/chat', async (req, res) => {
  const question = String(req.body?.question || '').toLowerCase().trim();
  const products = await readProducts();
  let answer;
  if (/product|cup|mug|teaware|tea|catalog|collection/.test(question)) {
    const names = products.slice(0, 5).map(item => `${item.name} (${item.category})`).join(', ');
    answer = products.length ? `Our current collection includes ${names}. You can browse all products in the shop section. For availability and product details, message the studio on WhatsApp.` : 'Our product catalogue is being updated. Please message the studio on WhatsApp for current availability.';
  } else if (/meeting|visit|schedule|appointment|book/.test(question)) {
    answer = 'You can schedule a studio visit from the “Plan a visit” button in the navigation. Submit your details to receive a tracking code, then use that code on the booking page to check your meeting status.';
  } else if (/dimension|size|measure/.test(question)) {
    answer = 'Each product page lists its dimensions and material. Open a product card and choose “Quick view” to see those details.';
  } else if (/order|buy|checkout|delivery|shipping|payment/.test(question)) {
    answer = 'Open a product to review its dimensions and details, then use “Ask about this object” to contact the studio on WhatsApp. Our team will confirm availability, delivery and payment details with you.';
  } else if (/story|studio|office|who/.test(question)) {
    answer = 'You can learn about the studio in the “Our story” section. We are preparing the studio video for the full website launch.';
  } else {
    answer = 'I can help with product categories, dimensions, orders and studio visits. For a specific question, please contact the team on WhatsApp. This is currently a demo assistant, not a connected AI model.';
  }
  res.json({ answer, mode: 'demo' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err instanceof multer.MulterError ? 400 : 500;
  res.status(status).json({ error: err.message || 'Something went wrong.' });
});

// Serve the built React app when deployed from the same Node.js server.
app.use(express.static(CLIENT_DIST, {
  etag: true,
  setHeaders: (res, filePath) => {
    if (filePath.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    else if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    else res.setHeader('Cache-Control', 'public, max-age=86400');
  }
}));
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const indexFile = path.join(CLIENT_DIST, 'index.html');
  if (!fs.existsSync(indexFile)) return res.status(404).send('Frontend build not found. Run npm run build from the project root.');
  const routePath = req.path.replace(/\/+$/, '') || '/';
  const knownPage = ['/', '/shop', '/our-story', '/book-meeting', '/favorites', '/privacy-policy', '/admin', '/admin/products', '/admin/settings', '/admin/meetings'].includes(routePath) || routePath.startsWith('/admin/') || routePath.startsWith('/product/');
  return res.status(knownPage ? 200 : 404).sendFile(indexFile);
});

app.listen(PORT, () => console.log(`[FORMA] API and web server listening on http://localhost:${PORT}`));

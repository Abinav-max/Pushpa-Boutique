'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT_DIR = __dirname;
const DB_PATH = path.join(ROOT_DIR, 'data', 'db.json');
const SEED_DB_PATH = path.join(ROOT_DIR, 'data', 'db.seed.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function readDb() {
  if (!fs.existsSync(DB_PATH) && fs.existsSync(SEED_DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.copyFileSync(SEED_DB_PATH, DB_PATH);
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const db = JSON.parse(raw);
  if (!Array.isArray(db.users)) db.users = [];
  if (!db.sessions || typeof db.sessions !== 'object') db.sessions = {};
  if (!Array.isArray(db.orders)) db.orders = [];
  return db;
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function appendCookie(res, cookieStr) {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', [cookieStr]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', existing.concat(cookieStr));
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieStr]);
  }
}

function hashPassword(password, salt) {
  const resolvedSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), resolvedSalt, 64).toString('hex');
  return { salt: resolvedSalt, hash };
}

function verifyPassword(password, hash, salt) {
  if (!hash || !salt) return false;
  const computed = crypto.scryptSync(String(password), salt, 64);
  const stored = Buffer.from(hash, 'hex');
  if (computed.length !== stored.length) return false;
  return crypto.timingSafeEqual(computed, stored);
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    fitPreference: user.fitPreference || 'Custom Studio Fit',
    measurements: user.measurements || {
      bust: '',
      waist: '',
      hip: '',
      kurtaLength: '',
      sleeveLength: '',
      tailoringNote: ''
    },
    addresses: Array.isArray(user.addresses) ? user.addresses : [],
    wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
    createdAt: user.createdAt
  };
}

function getAuthenticatedSession(req, db) {
  const cookies = parseCookies(req);
  const uid = cookies.pushpa_uid;
  if (!uid || !/^[a-f0-9]{32}$/.test(uid)) return { token: null, user: null };
  const userId = db.sessions[uid];
  if (!userId) return { token: null, user: null };
  const user = db.users.find((u) => u.id === userId) || null;
  return { token: user ? uid : null, user };
}

function setAuthSession(res, db, userId) {
  const token = crypto.randomBytes(16).toString('hex');
  db.sessions[token] = userId;
  appendCookie(
    res,
    `pushpa_uid=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
  );
  return token;
}

function buildAccountPayload(db, user) {
  if (!user) {
    return { authenticated: false, user: null, orders: [], wishlistProducts: [] };
  }
  const emailLower = (user.email || '').toLowerCase();
  const orders = db.orders.filter(
    (o) => o.userId === user.id || (o.customer && (o.customer.email || '').toLowerCase() === emailLower)
  );
  const wishlistSet = new Set(Array.isArray(user.wishlist) ? user.wishlist : []);
  const wishlistProducts = db.products.filter((p) => wishlistSet.has(p.handle));
  return {
    authenticated: true,
    user: sanitizeUser(user),
    orders,
    wishlistProducts
  };
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  });
  return out;
}

function ensureCartSession(req, res, db) {
  const cookies = parseCookies(req);
  let sid = cookies.pushpa_sid;
  if (!sid || !/^[a-f0-9]{24}$/.test(sid)) {
    sid = crypto.randomBytes(12).toString('hex');
    appendCookie(
      res,
      `pushpa_sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
    );
  }
  if (!db.carts[sid]) {
    db.carts[sid] = { items: [], note: '', updatedAt: new Date().toISOString() };
  }
  return { sid, cart: db.carts[sid] };
}

function computeCartPayload(cart, db) {
  const enrichedItems = [];
  let totalQuantity = 0;
  let subtotal = 0;

  for (const item of cart.items || []) {
    const product = db.products.find((p) => p.handle === item.handle);
    if (!product) continue;
    const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    const lineTotal = product.price * qty;
    totalQuantity += qty;
    subtotal += lineTotal;
    enrichedItems.push({
      key: `${product.handle}::${item.size || 'M'}`,
      id: product.id,
      handle: product.handle,
      title: product.title,
      size: item.size || (product.sizes && product.sizes[0]) || 'M',
      color: product.color,
      price: product.price,
      quantity: qty,
      lineTotal
    });
  }

  const threshold = db.studio.freeShippingThreshold || 9999;
  const shippingFee = subtotal === 0 || subtotal >= threshold ? 0 : 250;

  return {
    items: enrichedItems,
    note: cart.note || '',
    totalQuantity,
    subtotal,
    shippingFee,
    freeShippingThreshold: threshold,
    freeShippingRemaining: Math.max(0, threshold - subtotal),
    total: subtotal + shippingFee
  };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req, maxBytes = 1024 * 256) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function filterProducts(products, { category, q, sort, available }) {
  let list = products.slice();
  if (category && category !== 'shop-all' && category !== 'all') {
    list = list.filter(
      (p) => p.category === category || (Array.isArray(p.tags) && p.tags.includes(category))
    );
  }
  if (available === 'true' || available === '1') {
    list = list.filter((p) => Boolean(p.available));
  }
  if (q) {
    const term = q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.color.toLowerCase().includes(term) ||
        p.fabric.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
  }
  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (sort === 'title-asc') list.sort((a, b) => a.title.localeCompare(b.title));
  return list;
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;

  if (req.method === 'GET' && pathname === '/api/health') {
    const db = readDb();
    return sendJson(res, 200, {
      ok: true,
      brand: db.studio.brandName,
      productsCount: db.products.length,
      timestamp: new Date().toISOString()
    });
  }

  if (req.method === 'GET' && pathname === '/api/products') {
    const db = readDb();
    const filtered = filterProducts(db.products, {
      category: urlObj.searchParams.get('category'),
      q: urlObj.searchParams.get('q'),
      sort: urlObj.searchParams.get('sort'),
      available: urlObj.searchParams.get('available')
    });
    return sendJson(res, 200, { products: filtered, total: filtered.length });
  }

  if (req.method === 'GET' && pathname.startsWith('/api/products/')) {
    const handle = decodeURIComponent(pathname.replace('/api/products/', ''));
    const db = readDb();
    const product = db.products.find((p) => p.handle === handle || p.id === handle);
    if (!product) return sendJson(res, 404, { error: 'Product not found' });
    return sendJson(res, 200, { product });
  }

  if (req.method === 'GET' && pathname === '/api/collections') {
    const db = readDb();
    return sendJson(res, 200, { collections: db.collections });
  }

  if (req.method === 'GET' && pathname === '/api/search/suggest') {
    const q = (urlObj.searchParams.get('q') || '').trim();
    const limit = Math.max(1, Math.min(12, Number(urlObj.searchParams.get('limit')) || 4));
    const db = readDb();
    const matches = q ? filterProducts(db.products, { q }).slice(0, limit) : [];
    return sendJson(res, 200, { query: q, results: matches });
  }

  if (req.method === 'GET' && pathname === '/api/reviews') {
    const db = readDb();
    return sendJson(res, 200, { reviews: db.reviews });
  }

  if (req.method === 'POST' && pathname === '/api/reviews') {
    const body = await readBody(req);
    const author = String(body.author || '').trim();
    const quote = String(body.quote || '').trim();
    if (!author || !quote) {
      return sendJson(res, 400, { error: 'Author and review text are required.' });
    }
    const db = readDb();
    const entry = {
      id: `rev-${Date.now()}`,
      author,
      quote: quote.startsWith('"') ? quote : `"${quote}"`,
      rating: Math.max(1, Math.min(5, Number(body.rating) || 5)),
      createdAt: new Date().toISOString()
    };
    db.reviews.unshift(entry);
    writeDb(db);
    return sendJson(res, 201, { review: entry });
  }

  if (req.method === 'GET' && pathname === '/api/cart') {
    const db = readDb();
    const { cart } = ensureCartSession(req, res, db);
    writeDb(db);
    return sendJson(res, 200, computeCartPayload(cart, db));
  }

  if (req.method === 'POST' && pathname === '/api/cart/add') {
    const body = await readBody(req);
    const handle = String(body.handle || '').trim();
    const quantity = Math.max(1, Math.min(20, Number(body.quantity) || 1));
    const db = readDb();
    const product = db.products.find((p) => p.handle === handle);
    if (!product) return sendJson(res, 404, { error: 'Product not found.' });
    if (!product.available) {
      return sendJson(res, 409, { error: `${product.title} is currently sold out.` });
    }
    const size = String(body.size || (product.sizes && product.sizes[0]) || 'M');
    const { cart } = ensureCartSession(req, res, db);
    const existing = cart.items.find((i) => i.handle === handle && i.size === size);
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + quantity);
    } else {
      cart.items.push({ handle, size, quantity });
    }
    cart.updatedAt = new Date().toISOString();
    writeDb(db);
    const payload = computeCartPayload(cart, db);
    const addedItem = payload.items.find((i) => i.handle === handle && i.size === size);
    return sendJson(res, 200, { ...payload, addedItem });
  }

  if (req.method === 'POST' && pathname === '/api/cart/change') {
    const body = await readBody(req);
    const key = String(body.key || '').trim();
    const quantity = Number(body.quantity);
    const db = readDb();
    const { cart } = ensureCartSession(req, res, db);
    const idx = cart.items.findIndex((i) => `${i.handle}::${i.size}` === key);
    if (idx === -1) return sendJson(res, 404, { error: 'Cart line not found.' });
    if (!Number.isFinite(quantity) || quantity <= 0) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].quantity = Math.min(20, Math.floor(quantity));
    }
    cart.updatedAt = new Date().toISOString();
    writeDb(db);
    return sendJson(res, 200, computeCartPayload(cart, db));
  }

  if (req.method === 'POST' && pathname === '/api/cart/update') {
    const body = await readBody(req);
    const db = readDb();
    const { cart } = ensureCartSession(req, res, db);
    if (typeof body.note === 'string') {
      cart.note = body.note.slice(0, 500);
    }
    cart.updatedAt = new Date().toISOString();
    writeDb(db);
    return sendJson(res, 200, computeCartPayload(cart, db));
  }

  if (req.method === 'POST' && pathname === '/api/cart/clear') {
    const db = readDb();
    const { cart } = ensureCartSession(req, res, db);
    cart.items = [];
    cart.note = '';
    cart.updatedAt = new Date().toISOString();
    writeDb(db);
    return sendJson(res, 200, computeCartPayload(cart, db));
  }

  if (req.method === 'POST' && pathname === '/api/orders') {
    const body = await readBody(req);
    const customerName = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const address = String(body.address || '').trim();
    if (!customerName || !email || !phone || !address) {
      return sendJson(res, 400, { error: 'Please provide name, email, phone, and delivery address.' });
    }
    const db = readDb();
    const { cart } = ensureCartSession(req, res, db);
    const { user } = getAuthenticatedSession(req, db);
    const summary = computeCartPayload(cart, db);
    if (!summary.items.length) {
      return sendJson(res, 400, { error: 'Your shopping bag is empty.' });
    }
    const orderNumber = `PDS-2026-${String(db.orders.length + 1001).padStart(4, '0')}`;
    const order = {
      orderNumber,
      userId: user ? user.id : null,
      customer: { name: customerName, email, phone, address },
      paymentMethod: String(body.paymentMethod || 'UPI / Card / Studio Pickup'),
      items: summary.items,
      note: summary.note,
      subtotal: summary.subtotal,
      shippingFee: summary.shippingFee,
      total: summary.total,
      timelineStage: 1,
      status: 'Confirmed — Preparing at Bangalore Atelier',
      createdAt: new Date().toISOString()
    };
    db.orders.unshift(order);
    cart.items = [];
    cart.note = '';
    cart.updatedAt = new Date().toISOString();
    writeDb(db);
    return sendJson(res, 201, { order });
  }

  if (req.method === 'GET' && pathname === '/api/orders') {
    const orderNumber = (urlObj.searchParams.get('orderNumber') || '').trim().toUpperCase();
    const email = (urlObj.searchParams.get('email') || '').trim().toLowerCase();
    const mine = urlObj.searchParams.get('mine') === '1';
    const db = readDb();
    const { user } = getAuthenticatedSession(req, db);
    if (mine) {
      if (!user) return sendJson(res, 200, { orders: [] });
      const userEmail = (user.email || '').toLowerCase();
      const myOrders = db.orders.filter(
        (o) => o.userId === user.id || (o.customer && (o.customer.email || '').toLowerCase() === userEmail)
      );
      return sendJson(res, 200, { orders: myOrders });
    }
    if (!orderNumber && !email) {
      return sendJson(res, 400, { error: 'Provide orderNumber or email to look up orders.' });
    }
    const matches = db.orders.filter((o) => {
      const matchNum = orderNumber ? o.orderNumber.toUpperCase() === orderNumber : true;
      const matchEmail = email ? o.customer.email.toLowerCase() === email : true;
      return matchNum && matchEmail;
    });
    return sendJson(res, 200, { orders: matches });
  }

  /* ---- Account Authentication, Profile, Addresses & Wishlist ---- */
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    if (name.length < 2 || !email.includes('@') || password.length < 6) {
      return sendJson(res, 400, { error: 'Enter full name, valid email, and password (at least 6 characters).' });
    }
    const db = readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return sendJson(res, 409, { error: 'An account with this email already exists. Please sign in.' });
    }
    if (phone && db.users.some((u) => u.phone && u.phone === phone)) {
      return sendJson(res, 409, { error: 'This mobile number is already linked to another account.' });
    }
    const { salt, hash } = hashPassword(password);
    const newUser = {
      id: `usr-${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      phone,
      fitPreference: String(body.fitPreference || 'Custom Studio Fit').trim(),
      measurements: {
        bust: '',
        waist: '',
        hip: '',
        kurtaLength: '',
        sleeveLength: '',
        tailoringNote: ''
      },
      addresses: [],
      wishlist: Array.isArray(body.wishlist) ? body.wishlist.slice(0, 30) : [],
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    // Attach any prior guest orders placed with this email
    db.orders.forEach((o) => {
      if (!o.userId && o.customer && (o.customer.email || '').toLowerCase() === email) {
        o.userId = newUser.id;
      }
    });
    setAuthSession(res, db, newUser.id);
    writeDb(db);
    return sendJson(res, 201, buildAccountPayload(db, newUser));
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const body = await readBody(req);
    const identifier = String(body.identifier || body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!identifier || !password) {
      return sendJson(res, 400, { error: 'Please enter your email or mobile number and password.' });
    }
    const db = readDb();
    const cleanDigits = identifier.replace(/\D/g, '');
    const user = db.users.find((u) => {
      if (u.email.toLowerCase() === identifier) return true;
      if (u.phone && u.phone.toLowerCase() === identifier) return true;
      if (cleanDigits.length >= 10 && u.phone && u.phone.replace(/\D/g, '') === cleanDigits) return true;
      return false;
    });
    if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
      return sendJson(res, 401, { error: 'Invalid credentials. Please check your email/mobile or password.' });
    }
    setAuthSession(res, db, user.id);
    writeDb(db);
    return sendJson(res, 200, buildAccountPayload(db, user));
  }

  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const db = readDb();
    const { token } = getAuthenticatedSession(req, db);
    if (token) {
      delete db.sessions[token];
      writeDb(db);
    }
    appendCookie(res, 'pushpa_uid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    return sendJson(res, 200, { authenticated: false, user: null });
  }

  if (req.method === 'GET' && pathname === '/api/account') {
    const db = readDb();
    const { user } = getAuthenticatedSession(req, db);
    return sendJson(res, 200, buildAccountPayload(db, user));
  }

  if (req.method === 'PATCH' && pathname === '/api/account/profile') {
    const body = await readBody(req);
    const db = readDb();
    const { user } = getAuthenticatedSession(req, db);
    if (!user) return sendJson(res, 401, { error: 'Please sign in to update your profile.' });

    if (typeof body.name === 'string' && body.name.trim().length >= 2) {
      user.name = body.name.trim().slice(0, 80);
    }
    if (typeof body.phone === 'string') {
      user.phone = body.phone.trim().slice(0, 24);
    }
    if (typeof body.fitPreference === 'string' && body.fitPreference.trim()) {
      user.fitPreference = body.fitPreference.trim().slice(0, 80);
    }
    if (body.measurements && typeof body.measurements === 'object') {
      const m = body.measurements;
      user.measurements = {
        bust: String(m.bust || '').trim().slice(0, 24),
        waist: String(m.waist || '').trim().slice(0, 24),
        hip: String(m.hip || '').trim().slice(0, 24),
        kurtaLength: String(m.kurtaLength || '').trim().slice(0, 24),
        sleeveLength: String(m.sleeveLength || '').trim().slice(0, 24),
        tailoringNote: String(m.tailoringNote || '').trim().slice(0, 300)
      };
    }
    writeDb(db);
    return sendJson(res, 200, buildAccountPayload(db, user));
  }

  if (req.method === 'POST' && pathname === '/api/account/addresses') {
    const body = await readBody(req);
    const db = readDb();
    const { user } = getAuthenticatedSession(req, db);
    if (!user) return sendJson(res, 401, { error: 'Please sign in to save addresses.' });

    const street = String(body.street || '').trim();
    const city = String(body.city || '').trim();
    const pincode = String(body.pincode || '').trim();
    if (!street || !city || !pincode) {
      return sendJson(res, 400, { error: 'Street address, city, and pincode are required.' });
    }
    if (!Array.isArray(user.addresses)) user.addresses = [];
    const makeDefault = Boolean(body.isDefault) || user.addresses.length === 0;
    if (makeDefault) user.addresses.forEach((a) => { a.isDefault = false; });

    const addr = {
      id: `addr-${crypto.randomBytes(4).toString('hex')}`,
      label: String(body.label || 'Home').trim().slice(0, 32),
      fullName: String(body.fullName || user.name).trim().slice(0, 80),
      phone: String(body.phone || user.phone || '').trim().slice(0, 24),
      street: street.slice(0, 200),
      city: city.slice(0, 60),
      state: String(body.state || 'Karnataka').trim().slice(0, 60),
      pincode: pincode.slice(0, 12),
      isDefault: makeDefault
    };
    user.addresses.unshift(addr);
    writeDb(db);
    return sendJson(res, 201, buildAccountPayload(db, user));
  }

  if (req.method === 'PATCH' && pathname.startsWith('/api/account/addresses/')) {
    const id = decodeURIComponent(pathname.replace('/api/account/addresses/', ''));
    const body = await readBody(req);
    const db = readDb();
    const { user } = getAuthenticatedSession(req, db);
    if (!user) return sendJson(res, 401, { error: 'Please sign in.' });

    const list = Array.isArray(user.addresses) ? user.addresses : [];
    const target = list.find((a) => a.id === id);
    if (!target) return sendJson(res, 404, { error: 'Address not found.' });
    if (body.isDefault) {
      list.forEach((a) => { a.isDefault = a.id === id; });
    }
    ['label', 'fullName', 'phone', 'street', 'city', 'state', 'pincode'].forEach((k) => {
      if (typeof body[k] === 'string' && body[k].trim()) target[k] = body[k].trim();
    });
    writeDb(db);
    return sendJson(res, 200, buildAccountPayload(db, user));
  }

  if (req.method === 'DELETE' && pathname.startsWith('/api/account/addresses/')) {
    const id = decodeURIComponent(pathname.replace('/api/account/addresses/', ''));
    const db = readDb();
    const { user } = getAuthenticatedSession(req, db);
    if (!user) return sendJson(res, 401, { error: 'Please sign in.' });

    user.addresses = (user.addresses || []).filter((a) => a.id !== id);
    if (user.addresses.length && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    writeDb(db);
    return sendJson(res, 200, buildAccountPayload(db, user));
  }

  if (req.method === 'POST' && pathname === '/api/wishlist/toggle') {
    const body = await readBody(req);
    const handle = String(body.handle || '').trim();
    if (!handle) return sendJson(res, 400, { error: 'Product handle required.' });
    const db = readDb();
    if (!db.products.some((p) => p.handle === handle)) {
      return sendJson(res, 404, { error: 'Product not found.' });
    }
    const { user } = getAuthenticatedSession(req, db);
    if (!user) {
      return sendJson(res, 200, { authenticated: false, requiresAuth: true });
    }
    if (!Array.isArray(user.wishlist)) user.wishlist = [];
    const idx = user.wishlist.indexOf(handle);
    let saved = false;
    if (idx === -1) {
      user.wishlist.unshift(handle);
      saved = true;
    } else {
      user.wishlist.splice(idx, 1);
      saved = false;
    }
    writeDb(db);
    return sendJson(res, 200, { ...buildAccountPayload(db, user), saved });
  }

  if (req.method === 'POST' && pathname === '/api/contact') {
    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const message = String(body.message || '').trim();
    if (!name || !email || !message) {
      return sendJson(res, 400, { error: 'Name, email, and message are required.' });
    }
    const db = readDb();
    const inquiry = {
      id: `INQ-${Date.now()}`,
      name,
      email,
      phone: String(body.phone || '').trim(),
      visitDate: String(body.visitDate || '').trim(),
      interest: String(body.interest || 'Bespoke Consultation').trim(),
      message,
      createdAt: new Date().toISOString()
    };
    db.inquiries.unshift(inquiry);
    writeDb(db);
    return sendJson(res, 201, {
      ok: true,
      inquiryId: inquiry.id,
      message: 'Thank you! Our Electronic City design studio will respond shortly.'
    });
  }

  if (req.method === 'POST' && pathname === '/api/newsletter') {
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    }
    const db = readDb();
    if (!db.newsletter.some((n) => n.email === email)) {
      db.newsletter.push({ email, subscribedAt: new Date().toISOString() });
      writeDb(db);
    }
    return sendJson(res, 201, { ok: true, message: 'Subscribed to PUSHPA studio previews.' });
  }

  return sendJson(res, 404, { error: 'API endpoint not found' });
}

function resolveStaticPath(pathname) {
  if (pathname === '/' || pathname === '') return 'index.html';
  if (pathname === '/cart') return 'cart.html';
  if (pathname === '/search') return 'search.html';
  if (pathname === '/account') return 'account.html';
  if (pathname === '/pages/about-us' || pathname === '/about') return 'about.html';
  if (pathname === '/pages/contact' || pathname === '/contact') return 'contact.html';
  if (pathname.startsWith('/collections/')) return 'collection.html';
  if (pathname.startsWith('/products/')) return 'product.html';
  if (pathname.startsWith('/policies/')) return 'policies.html';
  return pathname.replace(/^\/+/, '');
}

function serveStatic(req, res, urlObj) {
  const relPath = resolveStaticPath(decodeURIComponent(urlObj.pathname));
  const safePath = path.normalize(path.join(ROOT_DIR, relPath));

  // Security guard: stay strictly inside workspace root and block db files from direct reads
  if (
    !safePath.startsWith(ROOT_DIR) ||
    safePath === DB_PATH ||
    safePath === SEED_DB_PATH ||
    safePath.includes(`${path.sep}reference-site${path.sep}`)
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  fs.stat(safePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1>404 — Page Not Found</h1><p><a href="/index.html">Return to PUSHPA — The Design Studio</a></p>');
    }
    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(safePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
    if (urlObj.pathname.startsWith('/api/')) {
      return await handleApi(req, res, urlObj);
    }
    return serveStatic(req, res, urlObj);
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`PUSHPA — The Design Studio running at http://${HOST}:${PORT}`);
});

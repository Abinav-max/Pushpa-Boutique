/* ==========================================================================
   PUSHPA — The Design Studio | Dual-Mode Storefront API & Cart State Client
   - When served from server.js (http/https), syncs live with /api/* endpoints.
   - When opened via file://, operates seamlessly with PUSHPA_CATALOG + localStorage.
   ========================================================================== */

(function (global) {
  'use strict';

  var CART_KEY = 'pushpa_cart_v1';
  var ORDERS_KEY = 'pushpa_orders_v1';
  var INQUIRIES_KEY = 'pushpa_inquiries_v1';
  var GUEST_WISHLIST_KEY = 'pushpa_wishlist_guest_v1';
  var USERS_KEY = 'pushpa_users_v1';
  var CURRENT_UID_KEY = 'pushpa_uid_local_v1';

  var cachedAccount = null;

  function updateAccountIndicators(account) {
    cachedAccount = account || { authenticated: false, user: null, orders: [], wishlistProducts: [] };
    var isSignedIn = Boolean(cachedAccount.authenticated && cachedAccount.user);
    var dot = document.getElementById('header-account-dot');
    var accountLink = document.querySelector('.header__icon--account');
    if (dot) dot.classList.toggle('hidden', !isSignedIn);
    if (accountLink) {
      accountLink.title = isSignedIn ? ('Signed in as ' + cachedAccount.user.name) : 'Sign In / My Account';
    }
    var drawerAcc = document.querySelector('.menu-drawer__account');
    if (drawerAcc) {
      var textNode = drawerAcc.lastChild;
      var label = isSignedIn ? ('Hello, ' + cachedAccount.user.name.split(' ')[0] + ' · Account') : 'Sign In / My Account';
      if (textNode && textNode.nodeType === 3) textNode.nodeValue = ' ' + label;
    }
    syncWishlistButtons();
  }

  function getGuestWishlist() {
    try {
      var raw = JSON.parse(global.localStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function setGuestWishlist(list) {
    try { global.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function getActiveWishlistHandles() {
    if (cachedAccount && cachedAccount.authenticated && cachedAccount.user) {
      return cachedAccount.user.wishlist || [];
    }
    return getGuestWishlist();
  }

  function syncWishlistButtons() {
    var set = getActiveWishlistHandles();
    document.querySelectorAll('[data-wishlist-handle]').forEach(function (btn) {
      var handle = btn.getAttribute('data-wishlist-handle');
      var saved = set.indexOf(handle) !== -1;
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      if (btn.id === 'product-wishlist-btn') {
        btn.textContent = saved ? 'Saved in Wishlist ♥' : 'Save to Wishlist ♡';
      }
    });
  }

  function isHttpMode() {
    return global.location && (global.location.protocol === 'http:' || global.location.protocol === 'https:');
  }

  function readLocalCart() {
    try {
      var raw = global.localStorage.getItem(CART_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return parsed && Array.isArray(parsed.items) ? parsed : { items: [], note: '' };
    } catch (e) {
      return { items: [], note: '' };
    }
  }

  function writeLocalCart(cart) {
    try {
      global.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {}
  }

  function computeLocalPayload(cart) {
    var catalog = global.PUSHPA_CATALOG;
    var items = [];
    var totalQuantity = 0;
    var subtotal = 0;

    (cart.items || []).forEach(function (item) {
      var prod = catalog.findProduct(item.handle);
      if (!prod) return;
      var qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      var lineTotal = prod.price * qty;
      totalQuantity += qty;
      subtotal += lineTotal;
      items.push({
        key: prod.handle + '::' + (item.size || 'M'),
        id: prod.id,
        handle: prod.handle,
        title: prod.title,
        size: item.size || prod.sizes[0] || 'M',
        color: prod.color,
        price: prod.price,
        quantity: qty,
        lineTotal: lineTotal
      });
    });

    var threshold = 9999;
    var shippingFee = subtotal === 0 || subtotal >= threshold ? 0 : 250;
    return {
      items: items,
      note: cart.note || '',
      totalQuantity: totalQuantity,
      subtotal: subtotal,
      shippingFee: shippingFee,
      freeShippingThreshold: threshold,
      freeShippingRemaining: Math.max(0, threshold - subtotal),
      total: subtotal + shippingFee
    };
  }

  function updateCartBubbles(totalQuantity) {
    document.querySelectorAll('.cart-count-bubble').forEach(function (el) {
      if (totalQuantity > 0) {
        el.innerHTML = '<span aria-hidden="true">' + totalQuantity + '</span><span class="visually-hidden">' + totalQuantity + ' items</span>';
        el.classList.remove('hidden');
      } else {
        el.innerHTML = '';
        el.classList.add('hidden');
      }
    });
  }

  async function apiFetch(url, options) {
    var resp = await fetch(url, Object.assign({
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin'
    }, options || {}));
    var data = {};
    try { data = await resp.json(); } catch (e) {}
    if (!resp.ok) {
      var err = new Error(data.error || 'Request failed');
      err.status = resp.status;
      throw err;
    }
    return data;
  }

  function readLocalUsers() {
    try {
      var list = JSON.parse(global.localStorage.getItem(USERS_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeLocalUsers(list) {
    try { global.localStorage.setItem(USERS_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function buildLocalAccountPayload(user) {
    if (!user) return { authenticated: false, user: null, orders: [], wishlistProducts: [] };
    var orders = [];
    try { orders = JSON.parse(global.localStorage.getItem(ORDERS_KEY) || '[]'); } catch (e) {}
    var emailLower = (user.email || '').toLowerCase();
    var userOrders = orders.filter(function (o) {
      return o.customer && (o.customer.email || '').toLowerCase() === emailLower;
    });
    var wish = user.wishlist || [];
    var wishProds = global.PUSHPA_CATALOG.products.filter(function (p) { return wish.indexOf(p.handle) !== -1; });
    return { authenticated: true, user: user, orders: userOrders, wishlistProducts: wishProds };
  }

  function getLocalCurrentUser() {
    var uid = '';
    try { uid = global.localStorage.getItem(CURRENT_UID_KEY) || ''; } catch (e) {}
    if (!uid) return null;
    return readLocalUsers().find(function (u) { return u.id === uid; }) || null;
  }

  var Store = {
    isBackendAvailable: async function () {
      if (!isHttpMode()) return false;
      try {
        var res = await apiFetch('/api/health');
        return Boolean(res && res.ok);
      } catch (e) {
        return false;
      }
    },

    getCart: async function () {
      if (isHttpMode()) {
        try {
          var data = await apiFetch('/api/cart');
          updateCartBubbles(data.totalQuantity);
          return data;
        } catch (e) {
          // Fallback to localStorage if static server has no /api
        }
      }
      var local = computeLocalPayload(readLocalCart());
      updateCartBubbles(local.totalQuantity);
      return local;
    },

    addToCart: async function (handle, size, quantity) {
      var qty = Math.max(1, Number(quantity) || 1);
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/cart/add', {
            method: 'POST',
            body: JSON.stringify({ handle: handle, size: size, quantity: qty })
          });
          updateCartBubbles(res.totalQuantity);
          return res;
        } catch (e) {
          if (e.message && e.message.indexOf('sold out') !== -1) throw e;
        }
      }
      var prod = global.PUSHPA_CATALOG.findProduct(handle);
      if (!prod.available) throw new Error(prod.title + ' is currently sold out.');
      var resolvedSize = size || prod.sizes[0] || 'M';
      var cart = readLocalCart();
      var existing = cart.items.find(function (i) { return i.handle === handle && i.size === resolvedSize; });
      if (existing) {
        existing.quantity = Math.min(20, existing.quantity + qty);
      } else {
        cart.items.push({ handle: handle, size: resolvedSize, quantity: qty });
      }
      writeLocalCart(cart);
      var payload = computeLocalPayload(cart);
      updateCartBubbles(payload.totalQuantity);
      payload.addedItem = payload.items.find(function (i) { return i.handle === handle && i.size === resolvedSize; });
      return payload;
    },

    changeQuantity: async function (key, quantity) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/cart/change', {
            method: 'POST',
            body: JSON.stringify({ key: key, quantity: quantity })
          });
          updateCartBubbles(res.totalQuantity);
          return res;
        } catch (e) {}
      }
      var cart = readLocalCart();
      var idx = cart.items.findIndex(function (i) { return (i.handle + '::' + i.size) === key; });
      if (idx !== -1) {
        if (quantity <= 0) cart.items.splice(idx, 1);
        else cart.items[idx].quantity = Math.min(20, quantity);
        writeLocalCart(cart);
      }
      var payload = computeLocalPayload(cart);
      updateCartBubbles(payload.totalQuantity);
      return payload;
    },

    saveNote: async function (note) {
      if (isHttpMode()) {
        try {
          return await apiFetch('/api/cart/update', {
            method: 'POST',
            body: JSON.stringify({ note: note })
          });
        } catch (e) {}
      }
      var cart = readLocalCart();
      cart.note = note || '';
      writeLocalCart(cart);
      return computeLocalPayload(cart);
    },

    placeOrder: async function (customer) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/orders', {
            method: 'POST',
            body: JSON.stringify(customer)
          });
          updateCartBubbles(0);
          return res.order;
        } catch (e) {
          if (e.message && e.message.indexOf('Failed to fetch') === -1) throw e;
        }
      }
      var cart = readLocalCart();
      var summary = computeLocalPayload(cart);
      if (!summary.items.length) throw new Error('Your shopping bag is empty.');
      var orders = [];
      try { orders = JSON.parse(global.localStorage.getItem(ORDERS_KEY) || '[]'); } catch (e) {}
      var order = {
        orderNumber: 'PDS-2026-' + String(1001 + orders.length).padStart(4, '0'),
        customer: customer,
        paymentMethod: customer.paymentMethod || 'UPI / Card / Studio Pickup',
        items: summary.items,
        note: summary.note,
        subtotal: summary.subtotal,
        shippingFee: summary.shippingFee,
        total: summary.total,
        status: 'Confirmed — Preparing at Bangalore Atelier',
        createdAt: new Date().toISOString()
      };
      orders.unshift(order);
      try { global.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch (e) {}
      writeLocalCart({ items: [], note: '' });
      updateCartBubbles(0);
      return order;
    },

    lookupOrders: async function (orderNumber, email) {
      if (isHttpMode()) {
        try {
          var qs = new URLSearchParams();
          if (orderNumber) qs.set('orderNumber', orderNumber);
          if (email) qs.set('email', email);
          var res = await apiFetch('/api/orders?' + qs.toString());
          return res.orders || [];
        } catch (e) {}
      }
      var orders = [];
      try { orders = JSON.parse(global.localStorage.getItem(ORDERS_KEY) || '[]'); } catch (e) {}
      return orders.filter(function (o) {
        var mNum = orderNumber ? o.orderNumber.toUpperCase() === orderNumber.trim().toUpperCase() : true;
        var mEmail = email ? (o.customer.email || '').toLowerCase() === email.trim().toLowerCase() : true;
        return mNum && mEmail;
      });
    },

    submitContact: async function (payload) {
      if (isHttpMode()) {
        try {
          return await apiFetch('/api/contact', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        } catch (e) {}
      }
      var list = [];
      try { list = JSON.parse(global.localStorage.getItem(INQUIRIES_KEY) || '[]'); } catch (e) {}
      var rec = Object.assign({ id: 'INQ-' + Date.now(), createdAt: new Date().toISOString() }, payload);
      list.unshift(rec);
      try { global.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list)); } catch (e) {}
      return {
        ok: true,
        inquiryId: rec.id,
        message: 'Thank you! Your consultation request has been saved for our Electronic City studio.'
      };
    },

    suggestProducts: async function (query, limit) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/search/suggest?q=' + encodeURIComponent(query) + '&limit=' + (limit || 4));
          return res.results || [];
        } catch (e) {}
      }
      return global.PUSHPA_CATALOG.filterProducts(null, query).slice(0, limit || 4);
    },

    getCachedAccount: function () {
      return cachedAccount;
    },

    syncWishlistButtons: syncWishlistButtons,

    getAccount: async function () {
      if (isHttpMode()) {
        try {
          var data = await apiFetch('/api/account');
          updateAccountIndicators(data);
          return data;
        } catch (e) {
          if (e && e.status && e.status !== 404) throw e;
        }
      }
      var payload = buildLocalAccountPayload(getLocalCurrentUser());
      updateAccountIndicators(payload);
      return payload;
    },

    register: async function (formPayload) {
      var guestWish = getGuestWishlist();
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(Object.assign({ wishlist: guestWish }, formPayload))
          });
          setGuestWishlist([]);
          updateAccountIndicators(res);
          return res;
        } catch (e) {
          if (!e || (e.status && e.status !== 404)) throw e;
        }
      }
      var name = String(formPayload.name || '').trim();
      var email = String(formPayload.email || '').trim().toLowerCase();
      var phone = String(formPayload.phone || '').trim();
      var password = String(formPayload.password || '');
      if (name.length < 2 || !email.includes('@') || password.length < 6) {
        throw new Error('Enter full name, valid email, and password (at least 6 characters).');
      }
      var users = readLocalUsers();
      if (users.some(function (u) { return u.email.toLowerCase() === email; })) {
        throw new Error('An account with this email already exists. Please sign in.');
      }
      var newUser = {
        id: 'usr-' + Date.now(),
        name: name,
        email: email,
        phone: phone,
        password: password,
        fitPreference: 'Custom Studio Fit',
        measurements: { bust: '', waist: '', hip: '', kurtaLength: '', sleeveLength: '', tailoringNote: '' },
        addresses: [],
        wishlist: guestWish.slice(),
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      writeLocalUsers(users);
      try { global.localStorage.setItem(CURRENT_UID_KEY, newUser.id); } catch (e) {}
      setGuestWishlist([]);
      var payload = buildLocalAccountPayload(newUser);
      updateAccountIndicators(payload);
      return payload;
    },

    login: async function (identifier, password) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ identifier: identifier, password: password })
          });
          updateAccountIndicators(res);
          return res;
        } catch (e) {
          if (!e || (e.status && e.status !== 404)) throw e;
        }
      }
      var idLower = String(identifier || '').trim().toLowerCase();
      var user = readLocalUsers().find(function (u) {
        return (u.email.toLowerCase() === idLower || (u.phone && u.phone.toLowerCase() === idLower)) && u.password === password;
      });
      if (!user) throw new Error('Invalid credentials. Please check your email/mobile or password.');
      try { global.localStorage.setItem(CURRENT_UID_KEY, user.id); } catch (e) {}
      var payload = buildLocalAccountPayload(user);
      updateAccountIndicators(payload);
      return payload;
    },

    logout: async function () {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/auth/logout', { method: 'POST', body: '{}' });
          updateAccountIndicators(res);
          return res;
        } catch (e) {
          if (!e || (e.status && e.status !== 404)) throw e;
        }
      }
      try { global.localStorage.removeItem(CURRENT_UID_KEY); } catch (e) {}
      var payload = { authenticated: false, user: null, orders: [], wishlistProducts: [] };
      updateAccountIndicators(payload);
      return payload;
    },

    updateProfile: async function (profileData) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/account/profile', {
            method: 'PATCH',
            body: JSON.stringify(profileData)
          });
          updateAccountIndicators(res);
          return res;
        } catch (e) {
          if (!e || (e.status && e.status !== 404)) throw e;
        }
      }
      var users = readLocalUsers();
      var current = getLocalCurrentUser();
      if (!current) throw new Error('Please sign in first.');
      var target = users.find(function (u) { return u.id === current.id; });
      if (profileData.name) target.name = profileData.name;
      if (typeof profileData.phone === 'string') target.phone = profileData.phone;
      if (profileData.fitPreference) target.fitPreference = profileData.fitPreference;
      if (profileData.measurements) target.measurements = Object.assign({}, target.measurements || {}, profileData.measurements);
      writeLocalUsers(users);
      var payload = buildLocalAccountPayload(target);
      updateAccountIndicators(payload);
      return payload;
    },

    addAddress: async function (addrData) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/account/addresses', {
            method: 'POST',
            body: JSON.stringify(addrData)
          });
          updateAccountIndicators(res);
          return res;
        } catch (e) {
          if (!e || (e.status && e.status !== 404)) throw e;
        }
      }
      var users = readLocalUsers();
      var current = getLocalCurrentUser();
      if (!current) throw new Error('Please sign in first.');
      var target = users.find(function (u) { return u.id === current.id; });
      target.addresses = target.addresses || [];
      var isDef = Boolean(addrData.isDefault) || target.addresses.length === 0;
      if (isDef) target.addresses.forEach(function (a) { a.isDefault = false; });
      target.addresses.unshift(Object.assign({ id: 'addr-' + Date.now() }, addrData, { isDefault: isDef }));
      writeLocalUsers(users);
      var payload = buildLocalAccountPayload(target);
      updateAccountIndicators(payload);
      return payload;
    },

    updateAddress: async function (id, addrData) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/account/addresses/' + encodeURIComponent(id), {
            method: 'PATCH',
            body: JSON.stringify(addrData)
          });
          updateAccountIndicators(res);
          return res;
        } catch (e) {
          if (!e || (e.status && e.status !== 404)) throw e;
        }
      }
      var users = readLocalUsers();
      var current = getLocalCurrentUser();
      var target = current && users.find(function (u) { return u.id === current.id; });
      if (!target) throw new Error('Please sign in first.');
      (target.addresses || []).forEach(function (a) {
        if (addrData.isDefault) a.isDefault = a.id === id;
      });
      writeLocalUsers(users);
      var payload = buildLocalAccountPayload(target);
      updateAccountIndicators(payload);
      return payload;
    },

    deleteAddress: async function (id) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/account/addresses/' + encodeURIComponent(id), {
            method: 'DELETE'
          });
          updateAccountIndicators(res);
          return res;
        } catch (e) {
          if (!e || (e.status && e.status !== 404)) throw e;
        }
      }
      var users = readLocalUsers();
      var current = getLocalCurrentUser();
      var target = current && users.find(function (u) { return u.id === current.id; });
      if (!target) throw new Error('Please sign in first.');
      target.addresses = (target.addresses || []).filter(function (a) { return a.id !== id; });
      writeLocalUsers(users);
      var payload = buildLocalAccountPayload(target);
      updateAccountIndicators(payload);
      return payload;
    },

    toggleWishlist: async function (handle) {
      if (isHttpMode()) {
        try {
          var res = await apiFetch('/api/wishlist/toggle', {
            method: 'POST',
            body: JSON.stringify({ handle: handle })
          });
          if (res.authenticated) {
            updateAccountIndicators(res);
            return res;
          }
        } catch (e) {}
      }
      var current = getLocalCurrentUser();
      if (current) {
        var users = readLocalUsers();
        var target = users.find(function (u) { return u.id === current.id; });
        target.wishlist = target.wishlist || [];
        var uidx = target.wishlist.indexOf(handle);
        var uSaved = uidx === -1;
        if (uSaved) target.wishlist.unshift(handle);
        else target.wishlist.splice(uidx, 1);
        writeLocalUsers(users);
        var uPayload = buildLocalAccountPayload(target);
        updateAccountIndicators(uPayload);
        return Object.assign({}, uPayload, { saved: uSaved });
      }
      var list = getGuestWishlist();
      var idx = list.indexOf(handle);
      var saved = false;
      if (idx === -1) {
        list.unshift(handle);
        saved = true;
      } else {
        list.splice(idx, 1);
      }
      setGuestWishlist(list);
      syncWishlistButtons();
      return { authenticated: false, saved: saved, wishlist: list };
    }
  };

  if (global.document) {
    global.document.addEventListener('DOMContentLoaded', function () {
      setTimeout(function () { Store.getAccount(); }, 0);
    });
  }

  global.PUSHPA_STORE = Store;
})(window);

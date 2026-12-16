/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — FRONTEND REACTIVE STATE STORE
 * File: frontend/js/state.js
 * ============================================================================
 */

import { FRONTEND_CONFIG } from './config.js';

const listeners = {
  cart: new Set(),
  bootstrap: new Set(),
  admin: new Set()
};

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(FRONTEND_CONFIG.STORAGE_KEYS.CART);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function loadAdminSession() {
  try {
    const raw = sessionStorage.getItem(FRONTEND_CONFIG.STORAGE_KEYS.ADMIN_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export const appState = {
  bootstrapLoaded: false,
  bootstrapLoading: false,
  bootstrapError: '',
  products: [],
  bundles: [],
  collections: [],
  services: {},
  innerCircleAuthorized: false,
  innerCircleToken: '',
  settings: {
    business_name: 'Garia Green Hub',
    business_city_pin: 'Garia, Patuli & EM Bypass, Kolkata 700084',
    business_whatsapp: '',
    delivery_fee: 79,
    free_delivery_threshold: 600,
    cutoff_time: '16:00',
    delivery_window_label: 'Same-evening delivery by 7:00 PM',
    guarantee_window_text: '7-Day Plant Guarantee for transit damage or unhealthy arrival',
    serviceable_complexes: [
      'Sugam Habitat',
      'Southwinds',
      'Sherwood Estate',
      'Acropolis',
      'Urbana Residences',
      'Other (Garia / Patuli / EM Bypass 700084)'
    ],
    rare_hold_minutes: 10,
    corporate_bulk_min_qty: 10,
    corporate_bulk_discount_pct: 10,
    social_instagram_url: '',
    social_facebook_url: '',
    social_youtube_url: ''
  },

  cart: loadInitialCart(),
  adminSession: loadAdminSession(),
  adminOverview: null,
  adminTheme: localStorage.getItem(FRONTEND_CONFIG.STORAGE_KEYS.THEME_OVERRIDE) || 'obsidian',
  referralSource: sessionStorage.getItem(FRONTEND_CONFIG.STORAGE_KEYS.REFERRAL_CODE) || ''
};

export function subscribeState(channel, fn) {
  if (listeners[channel]) listeners[channel].add(fn);
  return () => {
    if (listeners[channel]) listeners[channel].delete(fn);
  };
}

function emit(channel) {
  if (!listeners[channel]) return;
  listeners[channel].forEach((fn) => {
    try {
      fn(appState);
    } catch (e) {
      console.error('State listener error:', e);
    }
  });
}

export function setBootstrapData(data) {
  appState.products = Array.isArray(data.products) ? data.products : [];
  appState.bundles = Array.isArray(data.bundles) ? data.bundles : [];
  appState.collections = Array.isArray(data.collections) ? data.collections : [];
  appState.services = data.services || {};
  appState.innerCircleAuthorized = Boolean(data.innerCircleAuthorized);
  if (data.settings) {
    appState.settings = { ...appState.settings, ...data.settings };
  }
  appState.bootstrapLoaded = true;
  appState.bootstrapError = '';
  emit('bootstrap');
}

export function setBootstrapError(msg) {
  appState.bootstrapError = String(msg || 'Failed to load catalogue.');
  appState.bootstrapLoaded = false;
  emit('bootstrap');
}

export function setReferralSource(code) {
  const clean = String(code || '').trim().slice(0, 32);
  if (clean) {
    appState.referralSource = clean;
    try {
      sessionStorage.setItem(FRONTEND_CONFIG.STORAGE_KEYS.REFERRAL_CODE, clean);
    } catch (e) {
      // Ignore storage error
    }
  }
}

/* --------------------------------------------------------------------------
 * CART OPERATIONS
 * -------------------------------------------------------------------------- */
function persistCart() {
  try {
    localStorage.setItem(FRONTEND_CONFIG.STORAGE_KEYS.CART, JSON.stringify(appState.cart));
  } catch (e) {
    // Non-fatal
  }
  emit('cart');
}

export function addToCart({ itemType, itemId, name, price, rareFlag = false, qty = 1 }) {
  const existing = appState.cart.find((c) => c.itemType === itemType && c.itemId === itemId);
  if (existing) {
    if (rareFlag) {
      // Rule 5: Strictly 1 unit per rare reservation
      existing.qty = 1;
    } else {
      existing.qty = Math.min(25, existing.qty + Math.max(1, Number(qty || 1)));
    }
    existing.price = Number(price);
    existing.name = name;
  } else {
    appState.cart.push({
      itemType,
      itemId,
      name,
      price: Number(price),
      rareFlag: Boolean(rareFlag),
      qty: rareFlag ? 1 : Math.max(1, Number(qty || 1))
    });
  }
  persistCart();
}

export function updateCartQty(itemType, itemId, delta) {
  const idx = appState.cart.findIndex((c) => c.itemType === itemType && c.itemId === itemId);
  if (idx === -1) return;
  const item = appState.cart[idx];
  const nextQty = item.rareFlag ? (delta < 0 ? 0 : 1) : (item.qty + delta);
  if (nextQty <= 0) {
    appState.cart.splice(idx, 1);
  } else {
    item.qty = Math.min(25, nextQty);
  }
  persistCart();
}

export function clearCart() {
  appState.cart = [];
  persistCart();
}

export function getCartTotals() {
  const itemCount = appState.cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const subtotal = appState.cart.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.qty || 0)), 0);
  const threshold = Number(appState.settings.free_delivery_threshold ?? 600);
  const feeSetting = Number(appState.settings.delivery_fee ?? 79);
  const deliveryFee = subtotal === 0 ? 0 : (subtotal >= threshold ? 0 : feeSetting);
  return {
    itemCount,
    subtotal,
    deliveryFee,
    freeDeliveryRemaining: Math.max(0, threshold - subtotal),
    total: subtotal + deliveryFee
  };
}

/* --------------------------------------------------------------------------
 * ADMIN SESSION & THEME
 * -------------------------------------------------------------------------- */
export function setAdminSession(sessionObj) {
  appState.adminSession = sessionObj || null;
  try {
    if (sessionObj) {
      sessionStorage.setItem(FRONTEND_CONFIG.STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(sessionObj));
    } else {
      sessionStorage.removeItem(FRONTEND_CONFIG.STORAGE_KEYS.ADMIN_SESSION);
    }
  } catch (e) {
    // Non-fatal
  }
  emit('admin');
}

export function toggleAdminTheme() {
  appState.adminTheme = appState.adminTheme === 'obsidian' ? 'bio-light' : 'obsidian';
  try {
    localStorage.setItem(FRONTEND_CONFIG.STORAGE_KEYS.THEME_OVERRIDE, appState.adminTheme);
  } catch (e) {
    // Non-fatal
  }
  return appState.adminTheme;
}

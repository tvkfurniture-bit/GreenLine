/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — FRONTEND CONFIGURATION
 * File: frontend/js/config.js
 * ============================================================================
 * IMPORTANT: Never place passwords, private tokens, ADMIN_EMAIL, or API keys
 * in this file. Only public Web App URL and public OAuth Client ID belong here.
 */

export const FRONTEND_CONFIG = Object.freeze({
  APP_NAME: 'Garia Green Hub',
  TAGLINE: 'Zero-Inventory Botanical Studio • Kolkata 700084',

  // Paste your deployed Google Apps Script Web App "/exec" URL here:
  API_BASE_URL: 'REPLACE_WITH_YOUR_APPS_SCRIPT_WEB_APP_URL',

  // Paste your free Google Cloud OAuth 2.0 Web Client ID here (for Admin Sign-In):
  GOOGLE_CLIENT_ID: 'REPLACE_WITH_YOUR_GOOGLE_OAUTH_CLIENT_ID',

  TIMEZONE: 'Asia/Kolkata',
  CURRENCY_SYMBOL: '₹',

  ROUTES: Object.freeze({
    HOME: 'home',
    CATALOGUE: 'catalogue',
    PLANT: 'plant',
    SERVICES: 'services',
    CORPORATE: 'corporate',
    INNER_CIRCLE: 'inner-circle',
    CARE: 'care',
    MY_ORDERS: 'my-orders',
    ABOUT: 'about',
    LEGAL: 'legal',
    DRIVER: 'driver',
    HELPER: 'helper',
    ADMIN: 'admin'
  }),

  ORDER_PIPELINE: [
    'New',
    'Awaiting Payment',
    'Payment Claimed',
    'Payment Verified',
    'Sourcing',
    'Purchased',
    'Out for Delivery',
    'Delivered',
    'Follow-up Active',
    'Closed',
    'Substitute / Refund',
    'Replacement',
    'Cancelled'
  ],

  STATUS_BADGE_CLASS: Object.freeze({
    'New': 'pill-info',
    'Awaiting Payment': 'pill-amber',
    'Payment Claimed': 'pill-amber',
    'Payment Verified': 'pill-verified',
    'Sourcing': 'pill-verified',
    'Purchased': 'pill-verified',
    'Out for Delivery': 'pill-purple',
    'Delivered': 'pill-verified',
    'Follow-up Active': 'pill-info',
    'Closed': 'pill',
    'Substitute / Refund': 'pill-danger',
    'Replacement': 'pill-amber',
    'Cancelled': 'pill-danger'
  }),

  STORAGE_KEYS: Object.freeze({
    CART: 'ggh_cart_v1',
    ADMIN_SESSION: 'ggh_admin_sess_v1',
    THEME_OVERRIDE: 'ggh_admin_theme_v1',
    REFERRAL_CODE: 'ggh_ref_v1',
    PUBLIC_CACHE: 'ggh_public_cache_v1'
  })
});

/**
 * Checks whether the Apps Script backend Web App URL has been configured.
 */
export function isBackendConfigured() {
  const url = String(FRONTEND_CONFIG.API_BASE_URL || '').trim();
  return url.startsWith('https://script.google.com/') && !url.includes('REPLACE_WITH_');
}

/**
 * Checks whether the public Google OAuth Client ID has been configured.
 */
export function isGoogleClientConfigured() {
  const cid = String(FRONTEND_CONFIG.GOOGLE_CLIENT_ID || '').trim();
  return cid.length > 15 && !cid.includes('REPLACE_WITH_');
}

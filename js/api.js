/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — APPS SCRIPT API CLIENT
 * File: frontend/js/api.js
 * ============================================================================
 */

import { FRONTEND_CONFIG, isBackendConfigured } from './config.js';
import { appState, setAdminSession, setBootstrapData, setBootstrapError } from './state.js';

export class ApiError extends Error {
  constructor(code, message) {
    super(message || 'Request failed.');
    this.code = code || 'API_ERROR';
  }
}

function assertBackendConfigured() {
  if (!isBackendConfigured()) {
    throw new ApiError(
      'BACKEND_NOT_CONFIGURED',
      'Apps Script backend URL is not configured yet in frontend/js/config.js.'
    );
  }
}

/**
 * Performs a read-only GET call to Apps Script Web App.
 */
export async function apiGet(action, params = {}) {
  assertBackendConfigured();
  const url = new URL(FRONTEND_CONFIG.API_BASE_URL);
  url.searchParams.set('action', action);

  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, String(v));
    }
  });

  const resp = await fetch(url.toString(), {
    method: 'GET',
    redirect: 'follow'
  });

  const json = await resp.json();
  if (!json || !json.ok) {
    const code = json?.error?.code || 'API_ERROR';
    const msg = json?.error?.message || 'Unexpected server error.';
    if (code === 'UNAUTHORIZED' && appState.adminSession) {
      setAdminSession(null);
    }
    throw new ApiError(code, msg);
  }
  return json.data;
}

/**
 * Performs a CORS-safe POST call using text/plain JSON body (avoids preflight on Apps Script).
 */
export async function apiPost(action, data = {}, { token = '', skipAdminToken = false } = {}) {
  assertBackendConfigured();

  const authToken = (!skipAdminToken && appState.adminSession?.sessionToken)
    ? appState.adminSession.sessionToken
    : '';

  const resp = await fetch(FRONTEND_CONFIG.API_BASE_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify({
      action,
      authToken,
      token,
      data
    })
  });

  const json = await resp.json();
  if (!json || !json.ok) {
    const code = json?.error?.code || 'API_ERROR';
    const msg = json?.error?.message || 'Unexpected server error.';
    if (code === 'UNAUTHORIZED' && !token && appState.adminSession) {
      setAdminSession(null);
    }
    throw new ApiError(code, msg);
  }
  return json.data;
}

/**
 * Loads public catalogue, bundles, and settings (with 60s sessionStorage cache for speed).
 */
export async function loadPublicBootstrap({ innerCircleToken = '', forceRefresh = false } = {}) {
  const effectiveToken = innerCircleToken || appState.innerCircleToken || '';

  if (!forceRefresh && !effectiveToken && !appState.adminSession) {
    try {
      const cachedRaw = sessionStorage.getItem(FRONTEND_CONFIG.STORAGE_KEYS.PUBLIC_CACHE);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.ts && (Date.now() - cached.ts < 60000) && cached.data) {
          setBootstrapData(cached.data);
          return cached.data;
        }
      }
    } catch (e) {
      // Ignore corrupt cache
    }
  }

  appState.bootstrapLoading = true;
  try {
    const data = await apiGet('getPublicBootstrap', {
      innerCircleToken: effectiveToken,
      authToken: appState.adminSession?.sessionToken || ''
    });
    if (effectiveToken) {
      appState.innerCircleToken = effectiveToken;
    }
    setBootstrapData(data);

    if (!effectiveToken && !appState.adminSession) {
      try {
        sessionStorage.setItem(
          FRONTEND_CONFIG.STORAGE_KEYS.PUBLIC_CACHE,
          JSON.stringify({ ts: Date.now(), data })
        );
      } catch (e) {
        // Non-fatal
      }
    }
    return data;
  } catch (err) {
    setBootstrapError(err.message);
    throw err;
  } finally {
    appState.bootstrapLoading = false;
  }
}

export function clearPublicCache() {
  try {
    sessionStorage.removeItem(FRONTEND_CONFIG.STORAGE_KEYS.PUBLIC_CACHE);
  } catch (e) {
    // Ignore
  }
}

/* --------------------------------------------------------------------------
 * PUBLIC & CUSTOMER API CALLS
 * -------------------------------------------------------------------------- */
export const gghApi = {
  submitOrder: (payload) => apiPost('submitOrder', payload, { skipAdminToken: true }),
  logQRScan: (payload) => apiPost('logQRScan', payload, { skipAdminToken: true }),
  lookupCustomerOrders: (phone, last4) => apiPost('lookupCustomerOrders', { phone, last4 }, { skipAdminToken: true }),
  submitServiceRequest: (payload) => apiPost('submitServiceRequest', payload, { skipAdminToken: true }),
  submitBalconyEnquiry: (payload) => apiPost('submitBalconyEnquiry', payload, { skipAdminToken: true }),
  submitCorporateLead: (payload) => apiPost('submitCorporateLead', payload, { skipAdminToken: true }),

  // Driver Portal
  getDriverManifest: (driverToken) => apiGet('getDriverManifest', { token: driverToken }),
  driverMarkDelivered: (driverToken, payload) => apiPost('driverMarkDelivered', payload, { token: driverToken, skipAdminToken: true }),

  // Helper Portal
  getHelperWorkspace: (helperToken) => apiGet('getHelperWorkspace', { token: helperToken }),
  helperLogSighting: (helperToken, payload) => apiPost('helperLogSighting', payload, { token: helperToken, skipAdminToken: true }),

  // Admin Auth (Zero-OAuth Gmail 6-Digit OTP)
  requestAdminOtp: (email) => apiPost('requestAdminOtp', { email }, { skipAdminToken: true }),
  verifyAdminOtp: (email, otp) => apiPost('verifyAdminOtp', { email, otp }, { skipAdminToken: true }),
  adminLogout: () => apiPost('adminLogout', {}),

  // Admin Operations
  getAdminCommandOverview: () => apiPost('getAdminCommandOverview', {}),
  getAdminOrdersBoard: () => apiPost('getAdminOrdersBoard', {}),
  verifyOrderPayment: (payload) => apiPost('verifyOrderPayment', payload),
  transitionOrderStatus: (payload) => apiPost('transitionOrderStatus', payload),
  createReplacementOrder: (payload) => apiPost('createReplacementOrder', payload),
  getAdminSourcingList: () => apiPost('getAdminSourcingList', {}),
  recordItemPurchase: (payload) => apiPost('recordItemPurchase', payload),
  markItemUnavailable: (payload) => apiPost('markItemUnavailable', payload),
  getDispatchBoard: () => apiPost('getDispatchBoard', {}),
  assignDriverToOrders: (payload) => apiPost('assignDriverToOrders', payload),
  rotateDriverToken: (driverId) => apiPost('rotateDriverToken', { driverId }),
  saveDriver: (payload) => apiPost('saveDriver', payload),

  // Admin CRM, Growth & Follow-Ups
  getTodaysFollowUps: () => apiPost('getTodaysFollowUps', {}),
  markFollowUpDone: (payload) => apiPost('markFollowUpDone', payload),
  getTemplates: () => apiPost('getTemplates', {}),
  saveTemplate: (payload) => apiPost('saveTemplate', payload),
  getCustomers: () => apiPost('getCustomers', {}),
  updateCustomer: (payload) => apiPost('updateCustomer', payload),
  getGrowthPipelines: () => apiPost('getGrowthPipelines', {}),
  verifyServiceBooking: (payload) => apiPost('verifyServiceBooking', payload),
  updateSubscription: (payload) => apiPost('updateSubscription', payload),
  saveBalconyProject: (payload) => apiPost('saveBalconyProject', payload),
  saveCorporateLead: (payload) => apiPost('saveCorporateLead', payload),

  // Admin Nurseries, Catalogue, Finance & Settings
  getNurseriesHub: () => apiPost('getNurseriesHub', {}),
  saveNursery: (payload) => apiPost('saveNursery', payload),
  getNurseryStatement: (nurseryId, month) => apiPost('getNurseryStatement', { nurseryId, month }),
  adminLogSighting: (payload) => apiPost('adminLogSighting', payload),
  exportSightingsCsv: () => apiPost('exportSightingsCsv', {}),
  getAdminCatalogue: () => apiPost('getAdminCatalogue', {}),
  saveProduct: async (payload) => {
    const res = await apiPost('saveProduct', payload);
    clearPublicCache();
    return res;
  },
  saveBundle: async (payload) => {
    const res = await apiPost('saveBundle', payload);
    clearPublicCache();
    return res;
  },
  getFinanceDashboard: () => apiPost('getFinanceDashboard', {}),
  addExpense: (payload) => apiPost('addExpense', payload),
  getAdminSettingsBundle: () => apiPost('getAdminSettingsBundle', {}),
  saveSettings: async (settingsObj) => {
    const res = await apiPost('saveSettings', { settings: settingsObj });
    clearPublicCache();
    return res;
  },
  issueHelperToken: (name, validDays) => apiPost('issueHelperToken', { name, validDays }),
  generateGeminiCopy: (payload) => apiPost('generateGeminiCopy', payload),
  runManualBackup: () => apiPost('runManualBackup', {})
};

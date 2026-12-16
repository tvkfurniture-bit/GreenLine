/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — APPLICATION BOOTSTRAP & ROUTER
 * File: frontend/js/app.js
 * ============================================================================
 */

import { FRONTEND_CONFIG, isBackendConfigured } from './config.js';
import {
  appState,
  subscribeState,
  getCartTotals,
  toggleAdminTheme,
  setReferralSource
} from './state.js';
import { loadPublicBootstrap } from './api.js';
import {
  escapeHtml,
  formatINR,
  getISTCutoffStatus,
  closeModal,
  buildShareableRouteUrl,
  shareLinkWithFallback
} from './utils.js';
import { renderHomePage, renderAboutPage, renderLegalPage } from './pages/home.js';
import {
  renderCataloguePage,
  renderPlantDetailPage,
  renderInnerCirclePage,
  renderCartDrawerContent
} from './pages/catalogue.js';
import { renderCarePage } from './pages/care.js';
import {
  renderServicesPage,
  renderCorporatePage,
  renderCustomerOrdersPage
} from './pages/customerPortal.js';
import { renderDriverPortalPage } from './pages/driverPortal.js';
import { renderHelperPortalPage } from './pages/helperPortal.js';
import { renderAdminDashboardPage } from './pages/adminDashboard.js';

const DATA_FIRST_ROUTES = new Set([
  FRONTEND_CONFIG.ROUTES.CATALOGUE,
  FRONTEND_CONFIG.ROUTES.PLANT,
  FRONTEND_CONFIG.ROUTES.CARE,
  FRONTEND_CONFIG.ROUTES.INNER_CIRCLE
]);

function parseHashRoute() {
  const rawHash = window.location.hash.replace(/^#/, '') || 'home';
  const [pathPart, queryPart] = rawHash.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const route = segments[0] || 'home';
  const param = segments[1] || '';

  const queryParams = {};
  if (queryPart) {
    new URLSearchParams(queryPart).forEach((val, key) => {
      queryParams[key] = val;
    });
  }
  return { route, param, queryParams };
}

function syncCartIndicators() {
  const totals = getCartTotals();
  const badge = document.getElementById('cartCountBadge');
  const dock = document.getElementById('mobileStickyCart');
  const dockCount = document.getElementById('mobileDockCount');
  const dockTotal = document.getElementById('mobileDockTotal');

  if (badge) badge.textContent = String(totals.itemCount);
  const { route } = parseHashRoute();
  const hideDockOnRoute = ['driver', 'helper', 'admin'].includes(route);

  if (dock && dockCount && dockTotal) {
    if (totals.itemCount > 0 && !hideDockOnRoute) {
      dock.classList.remove('hidden');
      dockCount.textContent = `${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`;
      dockTotal.textContent = formatINR(totals.total);
    } else {
      dock.classList.add('hidden');
    }
  }
}

function syncThemeForRoute(route) {
  const isRoleWorkspace = ['admin', 'driver', 'helper'].includes(route);
  const sunlightBtn = document.getElementById('btnSunlightToggle');
  const sunlightIcon = document.getElementById('sunlightToggleIcon');

  if (isRoleWorkspace) {
    document.documentElement.setAttribute('data-theme', appState.adminTheme);
    sunlightBtn?.classList.remove('hidden');
    if (sunlightIcon) {
      sunlightIcon.textContent = appState.adminTheme === 'obsidian' ? '☀' : '☾';
    }
  } else {
    document.documentElement.setAttribute('data-theme', 'bio-light');
    sunlightBtn?.classList.add('hidden');
  }
}

function syncFooterFromSettings() {
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const s = appState.settings;
  const chipsEl = document.getElementById('footerComplexChips');
  if (chipsEl && Array.isArray(s.serviceable_complexes)) {
    chipsEl.innerHTML = s.serviceable_complexes
      .slice(0, 6)
      .map((c) => `<span class="chip">${escapeHtml(c)}</span>`)
      .join('');
  }

  const hoursEl = document.getElementById('footerHoursText');
  if (hoursEl) {
    hoursEl.textContent = `Same-evening Toto dispatch: ${s.cutoff_time || '16:00'} IST cut-off (${s.delivery_window_label}).`;
  }

  const socialEl = document.getElementById('footerSocialLinks');
  if (socialEl) {
    const links = [
      { label: 'Instagram', url: s.social_instagram_url },
      { label: 'Facebook', url: s.social_facebook_url },
      { label: 'YouTube', url: s.social_youtube_url }
    ].filter((l) => l.url && String(l.url).startsWith('http'));

    socialEl.innerHTML = links.length > 0
      ? links.map((l) => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener" class="chip">${escapeHtml(l.label)} ↗</a>`).join('')
      : '<span class="text-xs text-muted">Configure social links in Admin → Settings</span>';
  }
}

function updateTelemetryCountdown() {
  const el = document.getElementById('telemetryCutoffText');
  if (!el) return;
  const cutoff = appState.settings.cutoff_time || '16:00';
  const st = getISTCutoffStatus(cutoff);
  el.textContent = st.isBeforeCutoff
    ? `Order within ${st.countdownLabel} (before ${cutoff} IST) for same-evening Toto delivery by 7 PM`
    : `Past ${cutoff} IST cut-off — orders placed now deliver tomorrow evening by 7 PM`;
}

function openCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartBackdrop');
  const body = document.getElementById('cartDrawerBody');
  if (!drawer || !backdrop || !body) return;

  renderCartDrawerContent(body, { onCloseCart: closeCartDrawer });
  drawer.classList.remove('hidden');
  backdrop.classList.remove('hidden');
}

function closeCartDrawer() {
  document.getElementById('cartDrawer')?.classList.add('hidden');
  document.getElementById('cartBackdrop')?.classList.add('hidden');
}

async function renderCurrentRoute() {
  const mountEl = document.getElementById('appMain');
  if (!mountEl) return;

  const { route, param, queryParams } = parseHashRoute();
  if (queryParams.ref) setReferralSource(queryParams.ref);

  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('data-nav') === route);
  });

  document.getElementById('mobileNavDrawer')?.classList.add('hidden');
  document.getElementById('btnMobileMenu')?.setAttribute('aria-expanded', 'false');

  syncThemeForRoute(route);
  syncCartIndicators();

  const ctx = { onOpenCart: openCartDrawer };

  switch (route) {
    case FRONTEND_CONFIG.ROUTES.HOME:
      renderHomePage(mountEl, ctx);
      break;
    case FRONTEND_CONFIG.ROUTES.CATALOGUE:
      renderCataloguePage(mountEl, queryParams, ctx);
      break;
    case FRONTEND_CONFIG.ROUTES.PLANT:
      renderPlantDetailPage(mountEl, param || queryParams.id || '', ctx);
      break;
    case FRONTEND_CONFIG.ROUTES.INNER_CIRCLE:
      await renderInnerCirclePage(mountEl, queryParams, ctx);
      break;
    case FRONTEND_CONFIG.ROUTES.CARE:
      renderCarePage(mountEl, queryParams);
      break;
    case FRONTEND_CONFIG.ROUTES.SERVICES:
      renderServicesPage(mountEl, queryParams);
      break;
    case FRONTEND_CONFIG.ROUTES.CORPORATE:
      renderCorporatePage(mountEl);
      break;
    case FRONTEND_CONFIG.ROUTES.MY_ORDERS:
      renderCustomerOrdersPage(mountEl);
      break;
    case FRONTEND_CONFIG.ROUTES.ABOUT:
      renderAboutPage(mountEl);
      break;
    case FRONTEND_CONFIG.ROUTES.LEGAL:
      renderLegalPage(mountEl);
      break;
    case FRONTEND_CONFIG.ROUTES.DRIVER:
      await renderDriverPortalPage(mountEl, queryParams);
      break;
    case FRONTEND_CONFIG.ROUTES.HELPER:
      await renderHelperPortalPage(mountEl, queryParams);
      break;
    case FRONTEND_CONFIG.ROUTES.ADMIN:
      await renderAdminDashboardPage(mountEl, queryParams);
      break;
    default:
      renderHomePage(mountEl, ctx);
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

async function initApp() {
  const rootParams = new URLSearchParams(window.location.search);
  if (rootParams.get('ref')) {
    setReferralSource(rootParams.get('ref'));
  }

  document.getElementById('btnOpenCart')?.addEventListener('click', openCartDrawer);
  document.getElementById('btnMobileDockCheckout')?.addEventListener('click', openCartDrawer);
  document.getElementById('btnCloseCart')?.addEventListener('click', closeCartDrawer);
  document.getElementById('cartBackdrop')?.addEventListener('click', closeCartDrawer);

  document.getElementById('btnCloseModal')?.addEventListener('click', closeModal);
  document.getElementById('modalBackdrop')?.addEventListener('click', closeModal);

  // Track open modal state on body for clean print isolation (DEF-005)
  const modalRoot = document.getElementById('modalRoot');
  if (modalRoot && typeof MutationObserver !== 'undefined') {
    const obs = new MutationObserver(() => {
      document.body.classList.toggle('modal-is-open', !modalRoot.classList.contains('hidden'));
    });
    obs.observe(modalRoot, { attributes: true, attributeFilter: ['class'] });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeCartDrawer();
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const cmdBtn = document.getElementById('btnCmdSearch');
      if (cmdBtn) {
        e.preventDefault();
        cmdBtn.click();
      }
    }
  });

  document.getElementById('btnMobileMenu')?.addEventListener('click', (e) => {
    const drawer = document.getElementById('mobileNavDrawer');
    if (!drawer) return;
    const willOpen = drawer.classList.contains('hidden');
    drawer.classList.toggle('hidden', !willOpen);
    e.currentTarget.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  });

  document.getElementById('btnSunlightToggle')?.addEventListener('click', () => {
    toggleAdminTheme();
    syncThemeForRoute(parseHashRoute().route);
  });

  document.getElementById('btnShareGGH')?.addEventListener('click', () => {
    const shareUrl = buildShareableRouteUrl('catalogue');
    shareLinkWithFallback(
      'Garia Green Hub — Fresh Plants in South Kolkata',
      'Order apartment-ready indoor & balcony plants delivered same evening by Toto across 700084:',
      shareUrl
    );
  });

  subscribeState('cart', syncCartIndicators);
  subscribeState('bootstrap', syncFooterFromSettings);
  subscribeState('admin', () => {
    const lbl = document.getElementById('navAdminLabel');
    if (lbl) lbl.textContent = appState.adminSession ? 'Command' : 'Admin';
  });

  syncCartIndicators();
  syncFooterFromSettings();
  updateTelemetryCountdown();
  window.setInterval(updateTelemetryCountdown, 1000);

  window.addEventListener('hashchange', renderCurrentRoute);

  const initial = parseHashRoute();
  const waitDataFirst = isBackendConfigured() && DATA_FIRST_ROUTES.has(initial.route);

  if (waitDataFirst) {
    syncThemeForRoute(initial.route);
    const mountEl = document.getElementById('appMain');
    if (mountEl) {
      mountEl.innerHTML = '<div class="container section-pad"><div class="skeleton-hero"></div></div>';
    }
    try {
      await loadPublicBootstrap({
        innerCircleToken: initial.route === 'inner-circle' ? (initial.queryParams.token || '') : ''
      });
    } catch (e) {
      // Handled gracefully by route view
    }
    await renderCurrentRoute();
    return;
  }

  await renderCurrentRoute();

  if (isBackendConfigured() && !['driver', 'helper', 'admin'].includes(initial.route)) {
    try {
      await loadPublicBootstrap({ innerCircleToken: '' });
      if (parseHashRoute().route === 'home') {
        await renderCurrentRoute();
      }
    } catch (e) {
      // Error surfaced cleanly by views
    }
  }
}

document.addEventListener('DOMContentLoaded', initApp);

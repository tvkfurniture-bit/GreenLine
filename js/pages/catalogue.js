/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — CATALOGUE, PLANT DETAIL, INNER CIRCLE & CART
 * File: frontend/js/pages/catalogue.js
 * ============================================================================
 */

import { appState, addToCart, updateCartQty, clearCart, getCartTotals } from '../state.js';
import { gghApi, loadPublicBootstrap } from '../api.js';
import {
  escapeHtml,
  formatINR,
  getISTCutoffStatus,
  getCountdownToIso,
  buildShareableRouteUrl,
  shareLinkWithFallback,
  showToast
} from '../utils.js';
import { renderBotanicalFallbackSvg } from '../illustrations.js';

let activeTimers = [];
function clearActiveTimers() {
  activeTimers.forEach((id) => window.clearInterval(id));
  activeTimers = [];
}

function petSafeBadgeHtml(petSafe) {
  if (petSafe === 'Yes') return '<span class="pill pill-verified">Pet-Safe: Yes</span>';
  if (petSafe === 'No') return '<span class="pill pill-danger">Pet-Safe: No</span>';
  return '<span class="pill pill-amber">Pet-Safe: Unverified</span>';
}

function getEffectivePlantPrice(p) {
  if (p.flash_sale_price && Number(p.flash_sale_price) > 0 && Number(p.flash_qty_cap || 0) > 0) {
    return Number(p.flash_sale_price);
  }
  return Number(p.retail_price || 0);
}

function renderPlantCardHtml(p) {
  const effectivePrice = getEffectivePlantPrice(p);
  const hasFlash = effectivePrice < Number(p.retail_price);

  return `
    <article class="plant-card">
      <a href="#plant/${escapeHtml(p.id)}" class="plant-media" aria-label="View ${escapeHtml(p.name_en)}">
        ${p.photo_wide_url
          ? `<img src="${escapeHtml(p.photo_wide_url)}" alt="${escapeHtml(p.name_en)}" loading="lazy" />`
          : renderBotanicalFallbackSvg(p.collection, p.name_en)}
        <div class="plant-media-badges">
          ${petSafeBadgeHtml(p.pet_safe)}
          ${hasFlash ? `<span class="pill pill-amber">Flash: ${escapeHtml(p.flash_qty_cap)} left</span>` : `<span class="pill">${escapeHtml(p.care_level)}</span>`}
        </div>
      </a>
      <div class="plant-body">
        <div class="text-xs text-muted">${escapeHtml(p.collection)}</div>
        <a href="#plant/${escapeHtml(p.id)}">
          <h3 class="plant-title">${escapeHtml(p.name_en)}</h3>
        </a>
        <div class="plant-bn">${escapeHtml(p.name_bn)}</div>
        <p class="plant-benefit">${escapeHtml(p.benefit)}</p>
        <div class="plant-footer">
          <div>
            <span class="price-tag">${formatINR(effectivePrice)}</span>
            ${hasFlash ? `<span class="price-strike">${formatINR(p.retail_price)}</span>` : ''}
          </div>
          <div style="display:flex;gap:6px;">
            <a href="#plant/${escapeHtml(p.id)}" class="btn btn-outline btn-sm">Details</a>
            <button type="button" class="btn btn-primary btn-sm" data-add-plant="${escapeHtml(p.id)}" ${p.is_reserved ? 'disabled' : ''}>
              ${p.is_reserved ? 'Held' : '+ Bag'}
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

/**
 * 1. PUBLIC 100-PLANT & BUNDLE CATALOGUE
 * (Non-destructive search filtering protects mobile virtual keyboard focus)
 */
export function renderCataloguePage(mountEl, queryParams = {}, { onOpenCart } = {}) {
  clearActiveTimers();
  let selectedCollection = queryParams.collection || 'ALL';
  let searchQuery = queryParams.q || '';
  let petSafeOnly = queryParams.petSafe === '1';
  let careFilter = 'ALL';

  const collections = ['ALL', ...(appState.collections.length ? appState.collections : [
    'Starter', 'Air-Purifying', 'Pet-Safe', 'Medicinal & Wellness', 'Balcony & Outdoor',
    'Corporate Gifting', 'Indoor Flowering', 'Bonsai & Specialty', 'Subscription Heroes'
  ])].filter((c) => c !== 'Premium & Rare' || appState.innerCircleAuthorized);

  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container">
        <div class="section-header" style="margin-bottom:var(--space-6);">
          <span class="eyebrow">100-Plant Curated Catalogue</span>
          <h1>Explore Apartment-Ready Plants &amp; Starter Kits</h1>
          <p class="text-muted">Every plant shows verified pet-safety, Bengali name, care level, and transparent UPI pricing.</p>
        </div>

        <!-- Filter & Search Control Bar (Mounted ONCE) -->
        <div class="bento-card mb-6" style="padding:var(--space-4);">
          <div class="form-grid form-grid-2" style="gap:12px;margin-bottom:14px;">
            <input id="catSearchInput" type="search" class="input" placeholder="Search plant name (English / বাংলা), room, or benefit..." value="${escapeHtml(searchQuery)}" aria-label="Search plants" />
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <select id="catCareSelect" class="select" style="flex:1;min-width:140px;" aria-label="Filter by care level">
                <option value="ALL" ${careFilter === 'ALL' ? 'selected' : ''}>All Care Levels</option>
                <option value="Easy" ${careFilter === 'Easy' ? 'selected' : ''}>Easy Care</option>
                <option value="Medium" ${careFilter === 'Medium' ? 'selected' : ''}>Medium Care</option>
                <option value="Expert" ${careFilter === 'Expert' ? 'selected' : ''}>Expert Care</option>
              </select>
              <label class="checkbox-row" style="padding:8px 12px;border:1px solid var(--border-strong);border-radius:10px;background:var(--bg-elevated);">
                <input id="catPetSafeCheck" type="checkbox" ${petSafeOnly ? 'checked' : ''} />
                <span class="text-xs" style="font-weight:700;">Verified Pet-Safe Only</span>
              </label>
            </div>
          </div>

          <div class="chip-scroll" role="tablist" aria-label="Plant collections">
            ${collections.map((col) => `
              <button type="button" class="chip-btn ${selectedCollection === col ? 'active' : ''}" data-col="${escapeHtml(col)}">
                ${col === 'ALL' ? 'All Collections' : escapeHtml(col)}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Bundles Container -->
        <div id="catBundlesSection" class="mb-6"></div>

        <!-- Count & Reset Header -->
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <strong id="catResultCount" class="text-sm text-secondary">0 plants shown</strong>
          <button type="button" id="btnResetFilters" class="btn btn-ghost btn-sm hidden">Clear filters</button>
        </div>

        <!-- Isolated Results Grid (Updated without re-mounting input) -->
        <div id="catResultsContainer"></div>
      </div>
    </section>
  `;

  const bundlesContainer = mountEl.querySelector('#catBundlesSection');
  const resultsContainer = mountEl.querySelector('#catResultsContainer');
  const countEl = mountEl.querySelector('#catResultCount');
  const resetBtn = mountEl.querySelector('#btnResetFilters');

  function updateResultsGrid() {
    const isDefaultFilter = selectedCollection === 'ALL' && !searchQuery && !petSafeOnly && careFilter === 'ALL';
    resetBtn?.classList.toggle('hidden', isDefaultFilter);

    // Show bundles only in default overview mode
    if (isDefaultFilter && appState.bundles.length > 0) {
      bundlesContainer.classList.remove('hidden');
      bundlesContainer.innerHTML = `
        <h2 style="font-size:1.35rem;" class="mb-4">Curated Kits &amp; Bundles</h2>
        <div class="grid-4">
          ${appState.bundles.map((b) => `
            <article class="plant-card">
              <div class="plant-media">
                ${b.photo_url ? `<img src="${escapeHtml(b.photo_url)}" alt="${escapeHtml(b.name_en)}" loading="lazy" />` : renderBotanicalFallbackSvg('Starter', b.name_en)}
                <div class="plant-media-badges">
                  <span class="pill pill-info">Bundle</span>
                  ${b.pet_safe_verified ? '<span class="pill pill-verified">Pet-Safe Verified</span>' : '<span class="pill pill-amber">Includes Non-Pet-Safe</span>'}
                </div>
              </div>
              <div class="plant-body">
                <h3 class="plant-title">${escapeHtml(b.name_en)}</h3>
                <div class="plant-bn">${escapeHtml(b.name_bn)}</div>
                <p class="plant-benefit">${escapeHtml(b.description)}</p>
                <div class="plant-footer">
                  <span class="price-tag">${formatINR(b.price)}</span>
                  <button type="button" class="btn btn-primary btn-sm" data-add-bundle="${escapeHtml(b.id)}">+ Bag</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      `;
    } else {
      bundlesContainer.classList.add('hidden');
      bundlesContainer.innerHTML = '';
    }

    const filtered = appState.products.filter((p) => {
      if (selectedCollection !== 'ALL' && p.collection !== selectedCollection) return false;
      if (petSafeOnly && p.pet_safe !== 'Yes') return false;
      if (careFilter !== 'ALL' && p.care_level !== careFilter) return false;
      if (searchQuery) {
        const hay = `${p.name_en} ${p.name_bn} ${p.benefit} ${p.target_buyer} ${p.collection}`.toLowerCase();
        if (!hay.includes(searchQuery.toLowerCase())) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'plant' : 'plants'} shown`;
    }

    mountEl.querySelectorAll('[data-col]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-col') === selectedCollection);
    });

    if (filtered.length > 0) {
      resultsContainer.innerHTML = `
        <div class="grid-3">
          ${filtered.map(renderPlantCardHtml).join('')}
        </div>
      `;
    } else {
      resultsContainer.innerHTML = `
        <div class="bento-card text-center" style="padding:var(--space-10);">
          <h3>${appState.bootstrapLoaded ? 'No matching plants found' : 'Catalogue waiting for backend connection'}</h3>
          <p class="text-muted text-sm mb-0">
            ${appState.bootstrapLoaded
              ? 'Try clearing filters or searching another keyword.'
              : escapeHtml(appState.bootstrapError || 'Please configure your Apps Script Web App URL in js/config.js.')}
          </p>
        </div>
      `;
    }
  }

  // Non-destructive search input listener
  mountEl.querySelector('#catSearchInput')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    updateResultsGrid();
  });

  mountEl.querySelector('#catCareSelect')?.addEventListener('change', (e) => {
    careFilter = e.target.value;
    updateResultsGrid();
  });

  mountEl.querySelector('#catPetSafeCheck')?.addEventListener('change', (e) => {
    petSafeOnly = e.target.checked;
    updateResultsGrid();
  });

  mountEl.querySelectorAll('[data-col]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCollection = btn.getAttribute('data-col');
      updateResultsGrid();
    });
  });

  resetBtn?.addEventListener('click', () => {
    selectedCollection = 'ALL';
    searchQuery = '';
    petSafeOnly = false;
    careFilter = 'ALL';
    const sInput = mountEl.querySelector('#catSearchInput');
    const cSelect = mountEl.querySelector('#catCareSelect');
    const pCheck = mountEl.querySelector('#catPetSafeCheck');
    if (sInput) sInput.value = '';
    if (cSelect) cSelect.value = 'ALL';
    if (pCheck) pCheck.checked = false;
    updateResultsGrid();
  });

  // Delegated Add to Bag handlers
  mountEl.addEventListener('click', (e) => {
    const plantBtn = e.target.closest('[data-add-plant]');
    if (plantBtn) {
      const pid = plantBtn.getAttribute('data-add-plant');
      const p = appState.products.find((x) => x.id === pid);
      if (!p) return;
      addToCart({
        itemType: 'Plant',
        itemId: p.id,
        name: p.name_en,
        price: getEffectivePlantPrice(p),
        rareFlag: Boolean(p.rare_flag),
        qty: 1
      });
      showToast(`${p.name_en} added to bag.`);
      if (typeof onOpenCart === 'function') onOpenCart();
      return;
    }

    const bundleBtn = e.target.closest('[data-add-bundle]');
    if (bundleBtn) {
      const bid = bundleBtn.getAttribute('data-add-bundle');
      const b = appState.bundles.find((x) => x.id === bid);
      if (!b) return;
      addToCart({
        itemType: 'Bundle',
        itemId: b.id,
        name: b.name_en,
        price: b.price,
        rareFlag: false,
        qty: 1
      });
      showToast(`${b.name_en} added to bag.`);
      if (typeof onOpenCart === 'function') onOpenCart();
    }
  });

  updateResultsGrid();
}

/**
 * 2. SHAREABLE PER-PLANT DETAIL PAGE (#plant/:id)
 */
export function renderPlantDetailPage(mountEl, plantId, { onOpenCart } = {}) {
  clearActiveTimers();
  const plant = appState.products.find((p) => p.id === plantId);

  if (!plant) {
    mountEl.innerHTML = `
      <section class="section-pad">
        <div class="container text-center">
          <div class="bento-card" style="max-width:520px;margin:0 auto;">
            <h2>Plant Not Found or Private Drop</h2>
            <p class="text-muted text-sm">This plant may be an Inner Circle exclusive or inactive item.</p>
            <a href="#catalogue" class="btn btn-primary">Back to Catalogue</a>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const effectivePrice = getEffectivePlantPrice(plant);
  const shareUrl = buildShareableRouteUrl(`plant/${plant.id}`);
  const related = appState.products
    .filter((p) => p.collection === plant.collection && p.id !== plant.id)
    .slice(0, 3);

  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container">
        <div class="mb-4">
          <a href="#catalogue?collection=${encodeURIComponent(plant.collection)}" class="btn btn-ghost btn-sm">← Back to ${escapeHtml(plant.collection)}</a>
        </div>

        <div class="story-split" style="align-items:start;">
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="bento-card" style="padding:12px;">
              <div class="plant-media" style="border-radius:14px;">
                ${plant.photo_wide_url
                  ? `<img src="${escapeHtml(plant.photo_wide_url)}" alt="${escapeHtml(plant.name_en)} full view" />`
                  : renderBotanicalFallbackSvg(plant.collection, plant.name_en)}
                <div class="plant-media-badges">
                  <span class="pill">Wide View</span>
                  ${plant.rare_flag ? '<span class="pill pill-purple">Inner Circle • 1 Unit Only</span>' : ''}
                </div>
              </div>
            </div>

            <div class="bento-card" style="padding:12px;">
              <div class="plant-media" style="border-radius:14px;aspect-ratio:16/9;">
                ${plant.photo_closeup_url
                  ? `<img src="${escapeHtml(plant.photo_closeup_url)}" alt="${escapeHtml(plant.name_en)} leaf close-up" />`
                  : renderBotanicalFallbackSvg(plant.collection, `${plant.name_en} leaf close-up`)}
                <div class="plant-media-badges">
                  <span class="pill">Leaf Close-Up</span>
                </div>
              </div>
            </div>
          </div>

          <div class="bento-card bento-card--glow">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <span class="pill">${escapeHtml(plant.collection)}</span>
              <span class="pill pill-info">${escapeHtml(plant.care_level)} Care</span>
              ${petSafeBadgeHtml(plant.pet_safe)}
            </div>

            <h1>${escapeHtml(plant.name_en)}</h1>
            <div class="plant-bn" style="font-size:1.05rem;margin-bottom:12px;">${escapeHtml(plant.name_bn)}</div>
            <p class="text-secondary">${escapeHtml(plant.benefit)}</p>

            <div style="display:flex;align-items:baseline;gap:10px;margin:18px 0;">
              <span class="price-tag" style="font-size:2rem;">${formatINR(effectivePrice)}</span>
              ${effectivePrice < Number(plant.retail_price) ? `<span class="price-strike">${formatINR(plant.retail_price)}</span>` : ''}
              <span class="text-xs text-muted">Ideal for: ${escapeHtml(plant.target_buyer)}</span>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px;">
              <button type="button" id="btnDetailAddBag" class="btn btn-primary btn-lg" style="flex:1;min-width:210px;" ${plant.is_reserved ? 'disabled' : ''}>
                ${plant.is_reserved ? 'Currently Reserved (10-min Hold)' : 'Order via WhatsApp / Add to Bag →'}
              </button>
              <button type="button" id="btnDetailShare" class="btn btn-outline btn-lg">
                Share Plant
              </button>
            </div>

            <div class="bento-card" style="background:var(--bg-elevated);padding:14px;">
              <h4 style="margin-bottom:6px;">Included Care &amp; Guarantee</h4>
              <p class="text-xs text-secondary mb-2"><strong>EN:</strong> ${escapeHtml(plant.care_guide_en)}</p>
              <p class="text-xs text-secondary mb-2"><strong>বাংলা:</strong> ${escapeHtml(plant.care_guide_bn)}</p>
              <p class="text-xs text-muted mb-0">${escapeHtml(appState.settings.guarantee_window_text)}</p>
            </div>
          </div>
        </div>

        ${related.length > 0 ? `
          <div class="mt-6" style="padding-top:var(--space-8);">
            <h2 style="font-size:1.35rem;" class="mb-4">More from ${escapeHtml(plant.collection)}</h2>
            <div class="grid-3">${related.map(renderPlantCardHtml).join('')}</div>
          </div>
        ` : ''}
      </div>
    </section>
  `;

  mountEl.querySelector('#btnDetailAddBag')?.addEventListener('click', () => {
    addToCart({
      itemType: 'Plant',
      itemId: plant.id,
      name: plant.name_en,
      price: effectivePrice,
      rareFlag: Boolean(plant.rare_flag),
      qty: 1
    });
    showToast(`${plant.name_en} added to your order bag.`);
    if (typeof onOpenCart === 'function') onOpenCart();
  });

  mountEl.querySelector('#btnDetailShare')?.addEventListener('click', () => {
    shareLinkWithFallback(
      `${plant.name_en} — Garia Green Hub`,
      `Check out ${plant.name_en} (${plant.name_bn}) at ${formatINR(effectivePrice)} with same-evening 700084 Toto delivery:`,
      shareUrl
    );
  });
}

/**
 * 3. PRIVATE INNER CIRCLE RARE & BONSAI DROP (#inner-circle?token=...)
 */
export async function renderInnerCirclePage(mountEl, queryParams = {}, { onOpenCart } = {}) {
  clearActiveTimers();
  const token = queryParams.token || appState.innerCircleToken || '';

  if (token && !appState.innerCircleAuthorized) {
    try {
      await loadPublicBootstrap({ innerCircleToken: token, forceRefresh: true });
    } catch (e) {
      // Handled gracefully below
    }
  }

  if (!appState.innerCircleAuthorized) {
    mountEl.innerHTML = `
      <section class="section-pad">
        <div class="container text-center" style="max-width:560px;">
          <div class="bento-card bento-card--glow">
            <span class="pill pill-purple mb-3">Members-Only Drop</span>
            <h2>Inner Circle Rare &amp; Bonsai Vault</h2>
            <p class="text-sm text-secondary">
              Rare single-specimen plants and bonsai are shared exclusively via private links in our Inner Circle WhatsApp group (unlocked after 3+ orders).
            </p>
            <div class="form-group mt-4" style="text-align:left;">
              <label class="form-label" for="icTokenInput">Have an Inner Circle Passcode?</label>
              <div style="display:flex;gap:8px;">
                <input id="icTokenInput" type="password" class="input" placeholder="Paste private token..." />
                <button type="button" id="btnIcUnlock" class="btn btn-primary">Unlock</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
    mountEl.querySelector('#btnIcUnlock')?.addEventListener('click', async () => {
      const val = mountEl.querySelector('#icTokenInput')?.value.trim();
      if (!val) return;
      window.location.hash = `#inner-circle?token=${encodeURIComponent(val)}`;
    });
    return;
  }

  const rarePlants = appState.products.filter((p) => p.rare_flag);
  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container">
        <div class="section-header">
          <span class="pill pill-purple mb-2">Inner Circle Unlocked • 1-Unit Pre-Paid Reservations</span>
          <h1>Rare Specimens &amp; Bonsai Vault</h1>
          <p class="text-muted">Reserving places a ${escapeHtml(appState.settings.rare_hold_minutes || 10)}-minute hold while you send UPI confirmation on WhatsApp.</p>
        </div>

        <div class="grid-3">
          ${rarePlants.map((p) => `
            <article class="plant-card">
              <div class="plant-media">
                ${p.photo_wide_url ? `<img src="${escapeHtml(p.photo_wide_url)}" alt="${escapeHtml(p.name_en)}" />` : renderBotanicalFallbackSvg(p.collection, p.name_en)}
                <div class="plant-media-badges">
                  <span class="pill pill-purple">1 Unit Only</span>
                  ${petSafeBadgeHtml(p.pet_safe)}
                </div>
              </div>
              <div class="plant-body">
                <h3 class="plant-title">${escapeHtml(p.name_en)}</h3>
                <div class="plant-bn">${escapeHtml(p.name_bn)}</div>
                <p class="plant-benefit">${escapeHtml(p.benefit)}</p>
                ${p.is_reserved ? `
                  <div class="pill pill-amber mb-2" data-rare-timer="${escapeHtml(p.reserved_until)}">
                    Held — releases in ${getCountdownToIso(p.reserved_until).label}
                  </div>
                ` : ''}
                <div class="plant-footer">
                  <span class="price-tag">${formatINR(p.retail_price)}</span>
                  <button type="button" class="btn btn-primary btn-sm" data-reserve-rare="${escapeHtml(p.id)}" ${p.is_reserved ? 'disabled' : ''}>
                    ${p.is_reserved ? 'Reserved' : 'Reserve 1 Unit →'}
                  </button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  const timerId = window.setInterval(() => {
    mountEl.querySelectorAll('[data-rare-timer]').forEach((el) => {
      const iso = el.getAttribute('data-rare-timer');
      const cd = getCountdownToIso(iso);
      el.textContent = cd.expired ? 'Hold expired — refresh' : `Held — releases in ${cd.label}`;
    });
  }, 1000);
  activeTimers.push(timerId);

  mountEl.querySelectorAll('[data-reserve-rare]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-reserve-rare');
      const p = appState.products.find((x) => x.id === pid);
      if (!p) return;
      addToCart({
        itemType: 'Plant',
        itemId: p.id,
        name: p.name_en,
        price: p.retail_price,
        rareFlag: true,
        qty: 1
      });
      showToast(`${p.name_en} added. Complete checkout within ${appState.settings.rare_hold_minutes || 10} minutes.`);
      if (typeof onOpenCart === 'function') onOpenCart();
    });
  });
}

/**
 * 4. SLIDE-OVER CART & SAVE-FIRST WHATSAPP CHECKOUT DRAWER
 */
export function renderCartDrawerContent(bodyEl, { onCloseCart } = {}) {
  const totals = getCartTotals();
  const cutoffInfo = getISTCutoffStatus(appState.settings.cutoff_time || '16:00');
  const complexes = appState.settings.serviceable_complexes || [];

  if (appState.cart.length === 0) {
    bodyEl.innerHTML = `
      <div class="text-center" style="padding:var(--space-8) var(--space-2);">
        <h3>Your Plant Bag is Empty</h3>
        <p class="text-sm text-muted">Pick an indoor plant or curated kit for same-evening Toto delivery across Garia &amp; EM Bypass.</p>
        <a href="#catalogue" id="btnCartBrowse" class="btn btn-primary mt-2">Browse 100 Plants →</a>
      </div>
    `;
    bodyEl.querySelector('#btnCartBrowse')?.addEventListener('click', () => {
      if (typeof onCloseCart === 'function') onCloseCart();
    });
    return;
  }

  bodyEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:18px;">
      ${appState.cart.map((item) => `
        <div class="bento-card" style="padding:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div style="min-width:0;">
            <strong class="text-sm" style="display:block;">${escapeHtml(item.name)}</strong>
            <span class="mono-num text-xs text-muted">${formatINR(item.price)} each ${item.rareFlag ? '• Rare (Max 1)' : ''}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button type="button" class="btn btn-outline btn-sm" style="min-height:32px;padding:0 10px;" data-qty-delta="-1" data-type="${escapeHtml(item.itemType)}" data-id="${escapeHtml(item.itemId)}">−</button>
            <span class="mono-num text-sm" style="min-width:22px;text-align:center;">${item.qty}</span>
            <button type="button" class="btn btn-outline btn-sm" style="min-height:32px;padding:0 10px;" data-qty-delta="1" data-type="${escapeHtml(item.itemType)}" data-id="${escapeHtml(item.itemId)}" ${item.rareFlag ? 'disabled' : ''}>+</button>
          </div>
        </div>
      `).join('')}
    </div>

    <div class="bento-card" style="background:var(--bg-elevated);padding:14px;margin-bottom:18px;">
      <div style="display:flex;justify-content:space-between;font-size:0.9rem;margin-bottom:4px;">
        <span>Plants Subtotal</span>
        <span class="mono-num">${formatINR(totals.subtotal)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:0.9rem;margin-bottom:6px;">
        <span>Toto Delivery Fee</span>
        <span class="mono-num">${totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}</span>
      </div>
      ${totals.freeDeliveryRemaining > 0
        ? `<div class="text-xs text-brand mb-2">Add ${formatINR(totals.freeDeliveryRemaining)} more for FREE delivery!</div>`
        : `<div class="text-xs text-brand mb-2">Unlocked FREE Toto delivery!</div>`}
      <div style="display:flex;justify-content:space-between;font-weight:700;font-size:1.1rem;border-top:1px solid var(--border-subtle);padding-top:8px;">
        <span>Total Payable (UPI)</span>
        <span class="mono-num">${formatINR(totals.total)}</span>
      </div>
    </div>

    <form id="checkoutForm" class="form-grid" novalidate>
      <div class="form-group">
        <label class="form-label" for="coName">Your Full Name *</label>
        <input id="coName" type="text" class="input" required placeholder="e.g., Ananya Chatterjee" />
      </div>
      <div class="form-group">
        <label class="form-label" for="coPhone">10-Digit WhatsApp Number *</label>
        <input id="coPhone" type="tel" class="input" required placeholder="98XXXXXXXX" maxlength="13" />
      </div>
      <div class="form-group">
        <label class="form-label" for="coComplex">Apartment Complex *</label>
        <select id="coComplex" class="select" required>
          <option value="">Select complex...</option>
          ${complexes.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
        </select>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group">
          <label class="form-label" for="coTower">Tower / Block</label>
          <input id="coTower" type="text" class="input" placeholder="e.g., Tower 3" />
        </div>
        <div class="form-group">
          <label class="form-label" for="coFlat">Flat No. *</label>
          <input id="coFlat" type="text" class="input" required placeholder="e.g., 8B" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label" for="coDay">Preferred Delivery Evening</label>
        <select id="coDay" class="select">
          <option value="today">
            ${cutoffInfo.isBeforeCutoff
              ? `Same-Evening Today (${cutoffInfo.todayIST}, by 7 PM)`
              : `Next Delivery Evening (Past ${escapeHtml(appState.settings.cutoff_time)} cut-off)`}
          </option>
          <option value="tomorrow">Tomorrow Evening (by 7 PM)</option>
        </select>
        ${!cutoffInfo.isBeforeCutoff
          ? `<small class="text-xs" style="color:var(--accent-amber);">It is past ${escapeHtml(appState.settings.cutoff_time)} IST — orders confirmed now schedule automatically for tomorrow evening.</small>`
          : ''}
      </div>

      <div class="form-group">
        <label class="form-label" for="coNotes">Delivery Note (Optional)</label>
        <input id="coNotes" type="text" class="input" placeholder="Gate security note or gift message" />
      </div>

      <label class="checkbox-row">
        <input id="coConsent" type="checkbox" required checked />
        <span class="text-xs">I consent to receiving WhatsApp order updates &amp; plant care reminders from Garia Green Hub (DPDP Act 2023).</span>
      </label>

      <button type="submit" id="btnSubmitOrder" class="btn btn-primary btn-lg btn-block">
        Save Order &amp; Open WhatsApp →
      </button>
    </form>
  `;

  bodyEl.querySelectorAll('[data-qty-delta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateCartQty(
        btn.getAttribute('data-type'),
        btn.getAttribute('data-id'),
        Number(btn.getAttribute('data-qty-delta'))
      );
      renderCartDrawerContent(bodyEl, { onCloseCart });
    });
  });

  const form = bodyEl.querySelector('#checkoutForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = bodyEl.querySelector('#btnSubmitOrder');
    const payload = {
      name: bodyEl.querySelector('#coName').value.trim(),
      phone: bodyEl.querySelector('#coPhone').value.trim(),
      complex: bodyEl.querySelector('#coComplex').value.trim(),
      tower: bodyEl.querySelector('#coTower').value.trim(),
      flat: bodyEl.querySelector('#coFlat').value.trim(),
      preferred_day: bodyEl.querySelector('#coDay').value,
      notes: bodyEl.querySelector('#coNotes').value.trim(),
      whatsapp_consent: bodyEl.querySelector('#coConsent').checked,
      ref_source: appState.referralSource || '',
      inner_circle_token: appState.innerCircleToken || '',
      items: appState.cart.map((c) => ({
        itemType: c.itemType,
        itemId: c.itemId,
        qty: c.qty
      }))
    };

    btn.classList.add('is-loading');
    btn.disabled = true;

    try {
      const res = await gghApi.submitOrder(payload);
      clearCart();
      bodyEl.innerHTML = `
        <div class="bento-card bento-card--glow text-center">
          <span class="pill pill-verified mb-3">Order Saved Safely</span>
          <h3>Order ${escapeHtml(res.orderId)} Received!</h3>
          <p class="text-sm text-secondary">
            Scheduled Delivery: <strong>${escapeHtml(res.deliveryDate)}</strong>
            ${res.cutoffApplied ? '<br/><span class="text-xs">(Next-day delivery applied past 4 PM cut-off)</span>' : ''}
          </p>
          <p class="mono-num" style="font-size:1.35rem;font-weight:700;">Total: ${formatINR(res.totalAmount)}</p>
          ${res.rareHoldMinutes ? `<p class="text-xs pill pill-purple">1-Unit Rare Hold Active for ${res.rareHoldMinutes} mins</p>` : ''}
          <p class="text-xs text-muted mt-2">
            Tap below to send this order on WhatsApp and receive our UPI payment link.
          </p>
          <a href="${escapeHtml(res.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-lg btn-block mt-3">
            Open WhatsApp to Confirm &amp; Pay →
          </a>
          <a href="#my-orders" class="btn btn-outline btn-sm btn-block mt-3" id="btnTrackAfterOrder">
            Track Order Status
          </a>
        </div>
      `;
      bodyEl.querySelector('#btnTrackAfterOrder')?.addEventListener('click', () => {
        if (typeof onCloseCart === 'function') onCloseCart();
      });
      showToast('Order saved! Tap Open WhatsApp to complete UPI.');
    } catch (err) {
      showToast(err.message || 'Could not submit order.', 'error');
      btn.classList.remove('is-loading');
      btn.disabled = false;
    }
  });
}

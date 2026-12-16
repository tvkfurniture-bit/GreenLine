/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — SERVICES, BALCONY, CORPORATE & ORDER LOOKUP
 * File: frontend/js/pages/customerPortal.js
 * ============================================================================
 */

import { FRONTEND_CONFIG } from '../config.js';
import { appState } from '../state.js';
import { gghApi } from '../api.js';
import { escapeHtml, formatINR, openModal, showToast } from '../utils.js';

const CARE_SERVICES_LIST = [
  { code: 'PLANT_DOCTOR', name: 'Plant Doctor WhatsApp Call', price: 99, unit: '/ session', badge: '1-on-1 Diagnosis', desc: 'Photo & video diagnosis for yellowing leaves, pests, or watering schedule fixes.' },
  { code: 'NUTRIENTS_BOX', name: 'Monthly Nutrients Box', price: 199, unit: '/ month', badge: 'Subscription', desc: 'Pre-measured organic vermicompost, seaweed granules & neem cake delivered monthly.' },
  { code: 'VACATION_SITTING', name: 'Vacation Plant-Sitting', price: 299, unit: '/ week', badge: 'Travel Peace', desc: 'Scheduled balcony check-ins & watering while you travel away from Kolkata.' },
  { code: 'AESTHETIC_REPOTTING', name: 'Aesthetic Repotting', price: 199, unit: '+ pot cost', badge: 'At-Home Service', desc: 'Clean soil refresh, root trim, and upgrade to terracotta or ceramic planters.' },
  { code: 'SEASONAL_REFRESH', name: 'Seasonal Plant Refresh', price: 499, unit: '/ quarter', badge: 'Quarterly', desc: 'Pre-summer / monsoon pruning, soil top-up, and organic pest shield.' },
  { code: 'DRIP_IRRIGATION', name: 'Drip Irrigation Maintenance', price: 399, unit: '/ month', badge: 'Smart Balcony', desc: 'Timer check, emitter cleaning & water-flow balancing for multi-pot balconies.' }
];

function openServiceBookingModal(serviceObj, plantIdHint = '') {
  const complexes = appState.settings.serviceable_complexes || [];
  openModal(`Book: ${serviceObj.name}`, `
    <div class="bento-card mb-4" style="background:var(--bg-elevated);padding:12px 14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${escapeHtml(serviceObj.name)}</strong>
        <span class="mono-num text-brand" style="font-weight:700;">${formatINR(serviceObj.price)} ${escapeHtml(serviceObj.unit)}</span>
      </div>
      <p class="text-xs text-muted mb-0 mt-2">${escapeHtml(serviceObj.desc)}</p>
    </div>
    <form id="serviceBookForm" class="form-grid">
      <div class="form-group">
        <label class="form-label" for="sbName">Your Name *</label>
        <input id="sbName" type="text" class="input" required />
      </div>
      <div class="form-group">
        <label class="form-label" for="sbPhone">10-Digit WhatsApp Number *</label>
        <input id="sbPhone" type="tel" class="input" required maxlength="13" />
      </div>
      <div class="form-group">
        <label class="form-label" for="sbComplex">Apartment Complex *</label>
        <select id="sbComplex" class="select" required>
          <option value="">Select complex...</option>
          ${complexes.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
        </select>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group">
          <label class="form-label" for="sbFlat">Tower / Flat *</label>
          <input id="sbFlat" type="text" class="input" required placeholder="e.g., T2-9A" />
        </div>
        <div class="form-group">
          <label class="form-label" for="sbDate">Preferred Date</label>
          <input id="sbDate" type="date" class="input" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="sbNotes">Notes / Plant Issue</label>
        <input id="sbNotes" type="text" class="input" value="${plantIdHint ? 'Plant ID: ' + escapeHtml(plantIdHint) : ''}" placeholder="Briefly describe plants or timing" />
      </div>
      <button type="submit" id="btnSubmitService" class="btn btn-primary btn-block">
        Save Request &amp; Open WhatsApp →
      </button>
    </form>
  `, (bodyEl) => {
    const form = bodyEl.querySelector('#serviceBookForm');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = bodyEl.querySelector('#btnSubmitService');
      btn.classList.add('is-loading');
      btn.disabled = true;
      try {
        const res = await gghApi.submitServiceRequest({
          serviceCode: serviceObj.code,
          name: bodyEl.querySelector('#sbName').value.trim(),
          phone: bodyEl.querySelector('#sbPhone').value.trim(),
          complex: bodyEl.querySelector('#sbComplex').value.trim(),
          flat: bodyEl.querySelector('#sbFlat').value.trim(),
          scheduled_date: bodyEl.querySelector('#sbDate').value,
          notes: bodyEl.querySelector('#sbNotes').value.trim()
        });
        bodyEl.innerHTML = `
          <div class="text-center">
            <span class="pill pill-verified mb-2">Request Saved (${escapeHtml(res.bookingId)})</span>
            <h4>Confirm via UPI on WhatsApp</h4>
            <p class="text-sm text-muted">Tap below to send your booking details on WhatsApp and receive our UPI ID.</p>
            <a href="${escapeHtml(res.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-lg btn-block mt-3">
              Open WhatsApp to Confirm →
            </a>
          </div>
        `;
        showToast('Service request saved!');
      } catch (err) {
        showToast(err.message || 'Could not save booking.', 'error');
        btn.classList.remove('is-loading');
        btn.disabled = false;
      }
    });
  });
}

/**
 * 1. SERVICES & BALCONY MAKEOVERS (#services)
 */
export function renderServicesPage(mountEl, queryParams = {}) {
  const complexes = appState.settings.serviceable_complexes || [];
  let sliderPct = 55;

  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Act 2 • Ongoing Plant Care &amp; Subscriptions</span>
          <h1>Plant Care Services &amp; Balcony Makeovers</h1>
          <p class="text-muted">Keep every plant thriving year-round with transparent flat-rate care or transform an empty apartment balcony in one weekend.</p>
        </div>

        <div class="grid-3 mb-6">
          ${CARE_SERVICES_LIST.map((svc) => `
            <article class="bento-card" style="display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="pill pill-info">${escapeHtml(svc.badge)}</span>
                <strong class="mono-num text-brand">${formatINR(svc.price)} <span class="text-xs text-muted">${escapeHtml(svc.unit)}</span></strong>
              </div>
              <h3 style="margin:0;font-size:1.1rem;">${escapeHtml(svc.name)}</h3>
              <p class="text-sm text-muted" style="flex:1;margin:0;">${escapeHtml(svc.desc)}</p>
              <button type="button" class="btn btn-primary btn-sm btn-block" data-book-svc="${escapeHtml(svc.code)}">
                Book / Subscribe →
              </button>
            </article>
          `).join('')}
        </div>

        <!-- BALCONY MAKEOVER WORKFLOW & INTERACTIVE SLIDER -->
        <div id="balcony" class="bento-card bento-card--glow mt-6" style="padding:var(--space-6);">
          <div class="story-split" style="align-items:start;">
            <div>
              <span class="pill pill-amber mb-2">Signature Transformation</span>
              <h2>Apartment Balcony Makeovers</h2>
              <p class="text-secondary text-sm">
                Includes 15-minute light &amp; measurement visit, sunlight-matched plant layout, planters, potting mix, and clean installation by our vetted freelance gardening team.
              </p>

              <div class="grid-2 mt-4 mb-4">
                <div class="bento-card" style="background:var(--bg-elevated);">
                  <span class="kpi-label">Basic Package</span>
                  <div class="kpi-value">₹3,999</div>
                  <p class="text-xs text-muted mb-0">6–8 sunlight-matched plants, planters, soil &amp; clean balcony setup.</p>
                </div>
                <div class="bento-card" style="background:var(--bg-elevated);border-color:var(--brand-primary);">
                  <span class="kpi-label text-brand">Premium Package</span>
                  <div class="kpi-value">₹9,999</div>
                  <p class="text-xs text-muted mb-0">15+ layered plants, railing boxes, stand/trellis styling &amp; starter nutrients.</p>
                </div>
              </div>

              <!-- Interactive Illustrative Before / After Preview -->
              <div class="ba-compare" style="padding:14px;">
                <div class="text-xs text-muted mb-2" style="display:flex;justify-content:space-between;">
                  <span>Illustrative Balcony Preview</span>
                  <span id="baLabel" class="mono-num">55% After</span>
                </div>
                <div style="position:relative;height:150px;border-radius:12px;overflow:hidden;border:1px solid var(--border-subtle);">
                  <!-- Bare Concrete Balcony (Before) -->
                  <div style="position:absolute;inset:0;background:linear-gradient(180deg,#CBD5E1,#94A3B8);display:flex;align-items:center;justify-content:center;color:#334155;font-weight:700;font-size:0.85rem;">
                    BEFORE: Bare Concrete Balcony
                  </div>
                  <!-- Lush Green Balcony (After) -->
                  <div id="baAfterLayer" style="position:absolute;inset:0;width:${sliderPct}%;overflow:hidden;background:linear-gradient(135deg,#064E3B,#059669);display:flex;align-items:center;justify-content:center;color:#ECFDF5;font-weight:700;font-size:0.85rem;white-space:nowrap;border-right:3px solid #F59E0B;">
                    AFTER: Lush GGH Balcony Oasis
                  </div>
                </div>
                <input id="baRangeSlider" type="range" min="10" max="90" value="${sliderPct}" class="ba-slider-control" aria-label="Compare before and after balcony preview" />
              </div>
            </div>

            <!-- Site Visit Request Form -->
            <div class="bento-card" style="background:var(--bg-elevated);">
              <h3>Book a Site Visit &amp; Quote</h3>
              <form id="balconyEnquiryForm" class="form-grid">
                <div class="form-group">
                  <label class="form-label" for="balName">Full Name *</label>
                  <input id="balName" type="text" class="input" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="balPhone">10-Digit WhatsApp Number *</label>
                  <input id="balPhone" type="tel" class="input" required maxlength="13" />
                </div>
                <div class="form-grid form-grid-2">
                  <div class="form-group">
                    <label class="form-label" for="balComplex">Complex *</label>
                    <select id="balComplex" class="select" required>
                      <option value="">Select complex...</option>
                      ${complexes.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="balFlat">Flat No. *</label>
                    <input id="balFlat" type="text" class="input" required placeholder="e.g., 11C" />
                  </div>
                </div>
                <div class="form-grid form-grid-2">
                  <div class="form-group">
                    <label class="form-label" for="balTier">Package</label>
                    <select id="balTier" class="select">
                      <option value="Basic 3999">Basic (₹3,999)</option>
                      <option value="Premium 9999">Premium (₹9,999)</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="balLight">Sunlight Direction</label>
                    <select id="balLight" class="select">
                      <option value="East (Morning Sun)">East (Morning Sun)</option>
                      <option value="South (Bright All Day)">South (Bright All Day)</option>
                      <option value="West (Afternoon Sun)">West (Afternoon Sun)</option>
                      <option value="North / Shaded">North / Shaded</option>
                    </select>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="balDim">Approx. Dimensions (Optional)</label>
                  <input id="balDim" type="text" class="input" placeholder="e.g., 10 ft x 4 ft" />
                </div>
                <button type="submit" id="btnSubmitBalcony" class="btn btn-amber btn-block">
                  Schedule Site Visit via WhatsApp →
                </button>
              </form>
              <div id="balconySuccessBox" class="hidden mt-3"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  mountEl.querySelectorAll('[data-book-svc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-book-svc');
      const svc = CARE_SERVICES_LIST.find((x) => x.code === code);
      if (svc) openServiceBookingModal(svc, queryParams.plant || '');
    });
  });

  if (queryParams.book) {
    const autoSvc = CARE_SERVICES_LIST.find((x) => x.code === queryParams.book);
    if (autoSvc) openServiceBookingModal(autoSvc, queryParams.plant || '');
  }

  const slider = mountEl.querySelector('#baRangeSlider');
  const afterLayer = mountEl.querySelector('#baAfterLayer');
  const baLabel = mountEl.querySelector('#baLabel');
  slider?.addEventListener('input', (e) => {
    const v = e.target.value;
    if (afterLayer) afterLayer.style.width = `${v}%`;
    if (baLabel) baLabel.textContent = `${v}% After`;
  });

  const balForm = mountEl.querySelector('#balconyEnquiryForm');
  balForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = mountEl.querySelector('#btnSubmitBalcony');
    const box = mountEl.querySelector('#balconySuccessBox');
    btn.classList.add('is-loading');
    btn.disabled = true;
    try {
      const res = await gghApi.submitBalconyEnquiry({
        name: mountEl.querySelector('#balName').value.trim(),
        phone: mountEl.querySelector('#balPhone').value.trim(),
        complex: mountEl.querySelector('#balComplex').value.trim(),
        flat: mountEl.querySelector('#balFlat').value.trim(),
        package_tier: mountEl.querySelector('#balTier').value,
        light_direction: mountEl.querySelector('#balLight').value,
        dimensions: mountEl.querySelector('#balDim').value.trim()
      });
      box.classList.remove('hidden');
      box.innerHTML = `
        <div class="bento-card" style="background:var(--brand-soft);border-color:var(--border-strong);">
          <strong>Enquiry Saved (${escapeHtml(res.projectId)})</strong>
          <p class="text-xs text-secondary mt-2">Tap below to confirm your site-visit slot on WhatsApp.</p>
          <a href="${escapeHtml(res.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm btn-block">
            Open WhatsApp →
          </a>
        </div>
      `;
      showToast('Balcony enquiry saved!');
    } catch (err) {
      showToast(err.message || 'Could not submit enquiry.', 'error');
    } finally {
      btn.classList.remove('is-loading');
      btn.disabled = false;
    }
  });
}

/**
 * 2. CORPORATE GIFTING QUOTE PORTAL (#corporate)
 */
export function renderCorporatePage(mountEl) {
  const minBulk = Number(appState.settings.corporate_bulk_min_qty ?? 10);
  const discPct = Number(appState.settings.corporate_bulk_discount_pct ?? 10);
  const unitPrice = 499;

  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">B2B &amp; HR Gifting • Diwali • New Year • Onboarding</span>
          <h1>Corporate Desk Plant Boxes</h1>
          <p class="text-muted">Gift-ready ceramic desk plants with your company message and scannable QR Care Card. Automatic ${discPct}% discount at ${minBulk}+ boxes.</p>
        </div>

        <div class="story-split" style="align-items:start;">
          <div class="bento-card bento-card--glow">
            <h3>Live Bulk Quote Calculator</h3>
            <div class="form-group mt-4">
              <label class="form-label" for="corpQtyRange">Number of Gift Boxes: <span id="corpQtyBadge" class="mono-num text-brand">25</span></label>
              <input id="corpQtyRange" type="range" min="1" max="200" value="25" class="ba-slider-control" />
            </div>

            <div class="bento-card mt-4" style="background:var(--bg-elevated);">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span class="text-sm text-muted">Base Price (${formatINR(unitPrice)}/box)</span>
                <span id="corpBaseAmt" class="mono-num">₹12,475</span>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span class="text-sm text-muted">Bulk Discount (${minBulk}+ boxes)</span>
                <span id="corpDiscAmt" class="mono-num text-brand">-₹1,248 (${discPct}%)</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-weight:700;font-size:1.25rem;border-top:1px solid var(--border-subtle);padding-top:10px;">
                <span>Estimated Total</span>
                <span id="corpTotalAmt" class="mono-num text-brand">₹11,228</span>
              </div>
            </div>

            <ul class="text-sm text-secondary mt-4" style="padding-left:18px;line-height:1.8;">
              <li>Custom company welcome/Diwali message on every care card</li>
              <li>Low-maintenance desk plants (Jade, Syngonium, Dwarf Snake, Haworthia)</li>
              <li>Single-point or multi-office delivery across South Kolkata</li>
            </ul>
          </div>

          <div class="bento-card">
            <h3>Request Corporate Quote</h3>
            <form id="corpLeadForm" class="form-grid mt-3">
              <div class="form-group">
                <label class="form-label" for="clCompany">Company Name *</label>
                <input id="clCompany" type="text" class="input" required />
              </div>
              <div class="form-grid form-grid-2">
                <div class="form-group">
                  <label class="form-label" for="clHr">HR / Buyer Name *</label>
                  <input id="clHr" type="text" class="input" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="clPhone">10-Digit Mobile *</label>
                  <input id="clPhone" type="tel" class="input" required maxlength="13" />
                </div>
              </div>
              <div class="form-grid form-grid-2">
                <div class="form-group">
                  <label class="form-label" for="clEmail">Work Email</label>
                  <input id="clEmail" type="email" class="input" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="clQty">Quantity *</label>
                  <input id="clQty" type="number" min="1" max="1000" value="25" class="input" required />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="clDate">Target Delivery Date (Diwali / New Year / Event)</label>
                <input id="clDate" type="date" class="input" />
              </div>
              <div class="form-group">
                <label class="form-label" for="clCardText">Branded Care Card Text</label>
                <input id="clCardText" type="text" class="input" placeholder="e.g., Wishing you a thriving year ahead — Team Acme" />
              </div>
              <button type="submit" id="btnSubmitCorp" class="btn btn-primary btn-block">
                Save Quote &amp; Open WhatsApp →
              </button>
            </form>
            <div id="corpSuccessBox" class="hidden mt-3"></div>
          </div>
        </div>
      </div>
    </section>
  `;

  const rangeEl = mountEl.querySelector('#corpQtyRange');
  const qtyInput = mountEl.querySelector('#clQty');
  function syncCalc(qtyVal) {
    const q = Math.max(1, Math.floor(Number(qtyVal || 1)));
    const base = q * unitPrice;
    const pct = q >= minBulk ? discPct : 0;
    const finalAmt = Math.round(base * (1 - pct / 100));
    const saved = base - finalAmt;
    mountEl.querySelector('#corpQtyBadge').textContent = String(q);
    mountEl.querySelector('#corpBaseAmt').textContent = formatINR(base);
    mountEl.querySelector('#corpDiscAmt').textContent = pct > 0 ? `-${formatINR(saved)} (${pct}%)` : '₹0 (10+ for discount)';
    mountEl.querySelector('#corpTotalAmt').textContent = formatINR(finalAmt);
  }
  rangeEl?.addEventListener('input', (e) => {
    qtyInput.value = e.target.value;
    syncCalc(e.target.value);
  });
  qtyInput?.addEventListener('input', (e) => {
    if (Number(e.target.value) <= 200) rangeEl.value = e.target.value;
    syncCalc(e.target.value);
  });

  mountEl.querySelector('#corpLeadForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = mountEl.querySelector('#btnSubmitCorp');
    const box = mountEl.querySelector('#corpSuccessBox');
    btn.classList.add('is-loading');
    btn.disabled = true;
    try {
      const res = await gghApi.submitCorporateLead({
        company_name: mountEl.querySelector('#clCompany').value.trim(),
        hr_contact_name: mountEl.querySelector('#clHr').value.trim(),
        phone: mountEl.querySelector('#clPhone').value.trim(),
        email: mountEl.querySelector('#clEmail').value.trim(),
        qty: Number(qtyInput.value),
        delivery_date: mountEl.querySelector('#clDate').value,
        branded_card_text: mountEl.querySelector('#clCardText').value.trim()
      });
      box.classList.remove('hidden');
      box.innerHTML = `
        <div class="bento-card" style="background:var(--brand-soft);border-color:var(--border-strong);">
          <strong>Quote Logged (${escapeHtml(res.lead.id)}) — ${formatINR(res.lead.total_quote)}</strong>
          <p class="text-xs text-secondary mt-2">Open WhatsApp to share final logo/delivery details with our team.</p>
          <a href="${escapeHtml(res.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm btn-block">
            Open WhatsApp →
          </a>
        </div>
      `;
      showToast('Corporate quote saved!');
    } catch (err) {
      showToast(err.message || 'Could not submit corporate lead.', 'error');
    } finally {
      btn.classList.remove('is-loading');
      btn.disabled = false;
    }
  });
}

/**
 * 3. CUSTOMER ORDER LOOKUP (#my-orders)
 */
export function renderCustomerOrdersPage(mountEl) {
  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container" style="max-width:780px;">
        <div class="section-header">
          <span class="eyebrow">Privacy-Isolated Order Tracker</span>
          <h1>Track Your Orders &amp; Plant Care Links</h1>
          <p class="text-muted">Verify your 10-digit phone number and last 4 digits to view your delivery status and bilingual care guides.</p>
        </div>

        <div class="bento-card mb-6">
          <form id="custLookupForm" class="form-grid form-grid-2" style="align-items:end;">
            <div class="form-group">
              <label class="form-label" for="luPhone">10-Digit Mobile Number *</label>
              <input id="luPhone" type="tel" class="input" required placeholder="98XXXXXXXX" />
            </div>
            <div class="form-group">
              <label class="form-label" for="luLast4">Confirm Last 4 Digits *</label>
              <input id="luLast4" type="password" inputmode="numeric" maxlength="4" class="input" required placeholder="XXXX" />
            </div>
            <button type="submit" id="btnCustLookup" class="btn btn-primary" style="grid-column:1 / -1;">
              View My Orders →
            </button>
          </form>
        </div>

        <div id="custLookupResults"></div>
      </div>
    </section>
  `;

  mountEl.querySelector('#custLookupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = mountEl.querySelector('#btnCustLookup');
    const out = mountEl.querySelector('#custLookupResults');
    btn.classList.add('is-loading');
    btn.disabled = true;

    try {
      const data = await gghApi.lookupCustomerOrders(
        mountEl.querySelector('#luPhone').value.trim(),
        mountEl.querySelector('#luLast4').value.trim()
      );
      out.innerHTML = `
        <div class="bento-card mb-4" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <h3 style="margin:0;">Welcome back, ${escapeHtml(data.customerName)}</h3>
            <span class="text-xs text-muted">${escapeHtml(data.complex)} • ${data.orderCount} completed deliveries</span>
          </div>
          ${data.innerCircle ? '<span class="pill pill-purple">Inner Circle Member</span>' : ''}
        </div>
        ${data.orders.length === 0 ? '<div class="bento-card text-muted">No orders recorded yet.</div>' : ''}
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${data.orders.map((o) => `
            <article class="order-card">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <strong class="mono-num">${escapeHtml(o.orderId)}</strong>
                <span class="pill ${FRONTEND_CONFIG.STATUS_BADGE_CLASS[o.status] || 'pill'}">${escapeHtml(o.status)}</span>
              </div>
              <div class="text-sm text-secondary">
                Delivery Date: <strong>${escapeHtml(o.deliveryDate)}</strong> • Total: <strong class="mono-num">${formatINR(o.totalAmount)}</strong> (${escapeHtml(o.paymentMethod)})
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                ${o.items.map((it) => `
                  <div class="chip">
                    <span>${it.qty}x ${escapeHtml(it.item_name)}</span>
                    ${it.care_plant_id
                      ? `<a href="#care?plant=${encodeURIComponent(it.care_plant_id)}&order=${encodeURIComponent(o.orderId)}" class="text-brand" style="font-weight:700;margin-left:6px;">Care Guide →</a>`
                      : ''}
                  </div>
                `).join('')}
              </div>
            </article>
          `).join('')}
        </div>
      `;
    } catch (err) {
      out.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
    } finally {
      btn.classList.remove('is-loading');
      btn.disabled = false;
    }
  });
}

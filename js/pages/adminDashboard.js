/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — OBSIDIAN COMMAND CENTRE & FINANCE DASHBOARD
 * File: frontend/js/pages/adminDashboard.js
 * ============================================================================
 */

import { FRONTEND_CONFIG, isBackendConfigured } from '../config.js';
import { appState, setAdminSession } from '../state.js';
import { gghApi } from '../api.js';
import {
  escapeHtml,
  formatINR,
  buildShareableRouteUrl,
  openModal,
  showToast
} from '../utils.js';
import {
  renderAdminOrdersTab,
  renderAdminSourcingAndDispatchTab
} from './adminOperations.js';
import {
  renderAdminCrmAndMessagesTab,
  renderAdminGrowthPipelinesTab,
  renderAdminNurseriesAndCatalogueTab
} from './adminGrowth.js';

const ADMIN_TABS = [
  { id: 'overview', label: 'Command Centre' },
  { id: 'orders', label: 'Order Board' },
  { id: 'dispatch', label: 'Sourcing & Toto' },
  { id: 'crm', label: 'CRM & Messages' },
  { id: 'growth', label: 'Subs, Balcony & Corp' },
  { id: 'nurseries', label: 'Nurseries & Catalogue' },
  { id: 'finance', label: 'Finance & Bands' },
  { id: 'settings', label: 'Settings & Audit' }
];

function renderAdminLoginScreen(mountEl, onAuthenticated) {
  const backendReady = isBackendConfigured();
  let step = 'EMAIL'; // 'EMAIL' | 'OTP'
  let pendingEmail = '';

  function renderStep() {
    mountEl.innerHTML = `
      <section class="section-pad">
        <div class="container" style="max-width:480px;">
          <div class="bento-card bento-card--glow" style="padding:var(--space-8);">
            <div class="text-center mb-4">
              <span class="eyebrow">Founder Command Access</span>
              <h1 style="font-size:1.7rem;">Sign In to GGH Obsidian</h1>
              <p class="text-sm text-muted">
                Zero-OAuth security: a 6-digit login code is emailed directly to the authorised Founder Gmail inbox.
              </p>
            </div>

            ${!backendReady ? `
              <div class="bento-card" style="background:var(--accent-amber-soft);color:#78350F;border-color:var(--accent-amber);">
                <strong>Backend URL Not Set</strong>
                <p class="text-xs mt-2 mb-0">
                  Paste your deployed Apps Script Web App URL into <code>frontend/js/config.js</code> first.
                </p>
              </div>
            ` : step === 'EMAIL' ? `
              <form id="otpRequestForm" class="form-grid">
                <div class="form-group">
                  <label class="form-label" for="admEmailInput">Founder Gmail Address *</label>
                  <input id="admEmailInput" type="email" class="input" required placeholder="founder@gmail.com" value="${escapeHtml(pendingEmail)}" />
                </div>
                <button type="submit" id="btnReqOtp" class="btn btn-primary btn-lg btn-block">
                  Send 6-Digit Login Code →
                </button>
              </form>
            ` : `
              <form id="otpVerifyForm" class="form-grid">
                <div class="bento-card" style="background:var(--bg-elevated);padding:12px;">
                  <div class="text-xs text-muted">Code sent to</div>
                  <strong class="text-sm">${escapeHtml(pendingEmail)}</strong>
                </div>
                <div class="form-group">
                  <label class="form-label" for="admOtpInput">6-Digit Gmail Code *</label>
                  <input id="admOtpInput" type="text" inputmode="numeric" maxlength="6" class="input mono-num" style="font-size:1.4rem;letter-spacing:0.3em;text-align:center;" required placeholder="123456" autofocus />
                </div>
                <button type="submit" id="btnVerifyOtp" class="btn btn-primary btn-lg btn-block">
                  Verify &amp; Enter Obsidian ✓
                </button>
                <button type="button" id="btnOtpBack" class="btn btn-ghost btn-sm btn-block">
                  ← Resend or Change Email
                </button>
              </form>
            `}

            <p class="text-xs text-muted text-center mt-4 mb-0">6-hour secure session stored in browser tab only.</p>
          </div>
        </div>
      </section>
    `;

    mountEl.querySelector('#otpRequestForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = mountEl.querySelector('#btnReqOtp');
      const email = mountEl.querySelector('#admEmailInput').value.trim();
      btn.classList.add('is-loading');
      btn.disabled = true;
      try {
        await gghApi.requestAdminOtp(email);
        pendingEmail = email;
        step = 'OTP';
        showToast('6-digit code sent to your Founder Gmail!');
        renderStep();
      } catch (err) {
        showToast(err.message || 'Could not send login code.', 'error');
        btn.classList.remove('is-loading');
        btn.disabled = false;
      }
    });

    mountEl.querySelector('#otpVerifyForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = mountEl.querySelector('#btnVerifyOtp');
      const otp = mountEl.querySelector('#admOtpInput').value.trim();
      btn.classList.add('is-loading');
      btn.disabled = true;
      try {
        const sess = await gghApi.verifyAdminOtp(pendingEmail, otp);
        setAdminSession(sess);
        showToast('Welcome back, Founder!');
        onAuthenticated();
      } catch (err) {
        showToast(err.message || 'Invalid code.', 'error');
        btn.classList.remove('is-loading');
        btn.disabled = false;
      }
    });

    mountEl.querySelector('#btnOtpBack')?.addEventListener('click', () => {
      step = 'EMAIL';
      renderStep();
    });
  }

  renderStep();
}

function openQuickCommandPalette(overviewData, onNavigateTab) {
  const orders = overviewData?.ordersBoard || [];
  openModal('Quick Command Search', `
    <div class="form-group mb-3">
      <input id="cmdPaletteInput" type="search" class="input" placeholder="Search Order ID, Customer Name, Phone, or Complex..." autofocus />
    </div>
    <div id="cmdPaletteResults" style="display:flex;flex-direction:column;gap:8px;max-height:340px;overflow-y:auto;"></div>
  `, (bodyEl) => {
    const inp = bodyEl.querySelector('#cmdPaletteInput');
    const resEl = bodyEl.querySelector('#cmdPaletteResults');

    function renderHits(q) {
      const term = String(q || '').trim().toLowerCase();
      const hits = orders.filter((row) => {
        if (!term) return true;
        const hay = `${row.order.id} ${row.customer.name} ${row.customer.phone} ${row.customer.complex} ${row.order.status}`.toLowerCase();
        return hay.includes(term);
      }).slice(0, 12);

      resEl.innerHTML = hits.length ? hits.map((row) => `
        <button type="button" class="bento-card" style="text-align:left;padding:10px 14px;cursor:pointer;" data-jump-order="${escapeHtml(row.order.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong class="mono-num text-sm">${escapeHtml(row.order.id)}</strong>
            <span class="pill ${FRONTEND_CONFIG.STATUS_BADGE_CLASS[row.order.status] || 'pill'}">${escapeHtml(row.order.status)}</span>
          </div>
          <div class="text-xs text-muted mt-1">${escapeHtml(row.customer.name)} • ${escapeHtml(row.customer.complex)} • ${formatINR(row.order.amount_collected)}</div>
        </button>
      `).join('') : '<div class="text-sm text-muted">No matching orders.</div>';

      resEl.querySelectorAll('[data-jump-order]').forEach((b) => {
        b.addEventListener('click', () => {
          document.getElementById('btnCloseModal')?.click();
          onNavigateTab('orders');
        });
      });
    }

    renderHits('');
    inp?.addEventListener('input', (e) => renderHits(e.target.value));
  });
}

function renderOverviewTab(el, overview, onNavigateTab) {
  const board = overview.ordersBoard || [];
  const fups = overview.followUps || { dueToday: [] };
  const fin = overview.finance || { weekly: {}, monthly: {}, subscriptionMrr: 0, activeSubCount: 0 };

  const pendingVerify = board.filter((x) => ['New', 'Awaiting Payment', 'Payment Claimed'].includes(x.order.status));
  const readySourcing = board.filter((x) => x.payFirstSatisfied && ['Payment Verified', 'Sourcing'].includes(x.order.status));
  const readyDispatch = board.filter((x) => ['Purchased', 'Out for Delivery'].includes(x.order.status));
  const urgentSla = board.filter((x) => x.order.status === 'Substitute / Refund');

  el.innerHTML = `
    ${urgentSla.length > 0 ? `
      <div class="bento-card mb-5" style="border-color:var(--accent-red);background:var(--accent-red-soft);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <strong style="color:var(--accent-red);">URGENT 10-MIN SLA: ${urgentSla.length} Order(s) in Substitute / Refund</strong>
            <div class="text-xs">Offer backup nursery, similar-value swap, or instant UPI refund immediately.</div>
          </div>
          <button type="button" class="btn btn-danger btn-sm" data-goto-tab="orders">Resolve Now →</button>
        </div>
      </div>
    ` : ''}

    <div class="grid-4 mb-6">
      <div class="kpi-card">
        <span class="kpi-label">Awaiting UPI Verify</span>
        <span class="kpi-value" style="color:var(--accent-amber);">${pendingVerify.length}</span>
        <span class="kpi-sub">Pay-First locked from sourcing</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Sourcing / Purchased</span>
        <span class="kpi-value">${readySourcing.length} / ${readyDispatch.length}</span>
        <span class="kpi-sub">Verified &amp; ready for nursery/Toto</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Today's Follow-Ups</span>
        <span class="kpi-value text-brand">${(fups.dueToday || []).length}</span>
        <span class="kpi-sub">1-tap WhatsApp messages due</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Weekly Net Profit</span>
        <span class="kpi-value text-brand">${formatINR(fin.weekly?.netProfit || 0)}</span>
        <span class="kpi-sub">${fin.weekly?.orderCount || 0} orders • ${fin.weekly?.marginPct || 0}% margin</span>
      </div>
    </div>

    <div class="grid-2">
      <div class="bento-card bento-card--glow">
        <h3>Immediate Action Deck</h3>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
          <button type="button" class="btn btn-primary btn-block" data-goto-tab="orders">
            Verify UPI Payments (${pendingVerify.length} Pending) →
          </button>
          <button type="button" class="btn btn-outline btn-block" data-goto-tab="dispatch">
            Open Nursery Sourcing &amp; Toto Dispatch →
          </button>
          <button type="button" class="btn btn-amber btn-block" data-goto-tab="crm">
            Send Today's WhatsApp Follow-Ups (${(fups.dueToday || []).length} Due) →
          </button>
        </div>
      </div>

      <div class="bento-card">
        <h3>Recurring &amp; Monthly Telemetry</h3>
        <div class="grid-2 mt-3">
          <div class="kpi-card" style="background:var(--bg-elevated);">
            <span class="kpi-label">Monthly Revenue</span>
            <span class="kpi-value">${formatINR(fin.monthly?.revenue || 0)}</span>
            <span class="kpi-sub">Net: ${formatINR(fin.monthly?.netProfit || 0)}</span>
          </div>
          <div class="kpi-card" style="background:var(--bg-elevated);">
            <span class="kpi-label">Active Sub MRR</span>
            <span class="kpi-value">${formatINR(fin.subscriptionMrr || 0)}</span>
            <span class="kpi-sub">${fin.activeSubCount || 0} active subscribers</span>
          </div>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-goto-tab]').forEach((b) => {
    b.addEventListener('click', () => onNavigateTab(b.getAttribute('data-goto-tab')));
  });
}

async function renderFinanceTab(el) {
  el.innerHTML = '<div class="skeleton-card"></div>';
  try {
    const fin = await gghApi.getFinanceDashboard();
    const bands = Object.values(fin.priceBands || {});
    const maxBandProfit = Math.max(1, ...bands.map((b) => Math.max(0, b.avgProfit || 0)));
    const reinvestPctDone = fin.reinvestment.targetAmount > 0
      ? Math.min(100, Math.round((fin.reinvestment.loggedAmount / fin.reinvestment.targetAmount) * 100))
      : 0;

    el.innerHTML = `
      <div class="grid-4 mb-6">
        <div class="kpi-card">
          <span class="kpi-label">Weekly Net Profit</span>
          <span class="kpi-value text-brand">${formatINR(fin.weekly.netProfit)}</span>
          <span class="kpi-sub">Avg ${formatINR(fin.weekly.avgProfitPerDelivery)}/delivery</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Monthly Net Profit</span>
          <span class="kpi-value text-brand">${formatINR(fin.monthly.netProfit)}</span>
          <span class="kpi-sub">${fin.monthly.marginPct}% margin</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Repeat Customer Rate</span>
          <span class="kpi-value">${fin.repeatCustomerRatePct}%</span>
          <span class="kpi-sub">${fin.repeatBuyers} of ${fin.totalBuyers} buyers</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Sub MRR + Services</span>
          <span class="kpi-value">${formatINR(fin.subscriptionMrr)}/mo</span>
          <span class="kpi-sub">Service rev: ${formatINR(fin.verifiedServiceIncome)}</span>
        </div>
      </div>

      <!-- P&L Breakdown Table -->
      <div class="bento-card mb-6">
        <h3 class="mb-3">Deterministic Unit Economics Breakdown</h3>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Orders</th>
                <th>Revenue</th>
                <th>Nursery Cost</th>
                <th>Toto Fare</th>
                <th>Packaging</th>
                <th>Replacement</th>
                <th>Net Profit</th>
                <th>Margin</th>
              </tr>
            </thead>
            <tbody class="mono-num">
              ${[['Last 7 Days', fin.weekly], ['This Month', fin.monthly], ['All Time', fin.allTime]].map(([label, b]) => `
                <tr>
                  <td style="font-family:var(--font-sans);font-weight:600;">${label}</td>
                  <td>${b.orderCount}</td>
                  <td>${formatINR(b.revenue)}</td>
                  <td>${formatINR(b.nurseryCost)}</td>
                  <td>${formatINR(b.totoFare)}</td>
                  <td>${formatINR(b.packaging)}</td>
                  <td>${formatINR(b.replacementCost)}</td>
                  <td class="text-brand" style="font-weight:700;">${formatINR(b.netProfit)}</td>
                  <td>${b.marginPct}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-2 mb-6">
        <!-- Profit by Price Band Proof -->
        <div class="bento-card bento-card--glow">
          <h3>Profit by Price Band (Premium Strategy Proof)</h3>
          <p class="text-xs text-muted mb-4">Compares average net profit per order across Starter (≤₹599) vs Mid vs Premium (₹1,200+) bands.</p>
          ${bands.map((b) => {
            const pct = Math.max(4, Math.round((Math.max(0, b.avgProfit) / maxBandProfit) * 100));
            return `
              <div class="band-bar-row">
                <div style="display:flex;justify-content:space-between;font-size:0.84rem;">
                  <strong>${escapeHtml(b.label)} (${b.count} orders)</strong>
                  <span class="mono-num text-brand">Avg ${formatINR(b.avgProfit)} • Total ${formatINR(b.netProfit)}</span>
                </div>
                <div class="band-bar-track">
                  <div class="band-bar-fill" style="width:${pct}%;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- 50% Reinvestment Rule + Add Expense -->
        <div class="bento-card">
          <h3>Months 1–3 Reinvestment Tracker (${fin.reinvestment.targetPct}% Rule)</h3>
          <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin:10px 0 6px;">
            <span>Target: <strong class="mono-num">${formatINR(fin.reinvestment.targetAmount)}</strong></span>
            <span>Logged: <strong class="mono-num text-brand">${formatINR(fin.reinvestment.loggedAmount)}</strong></span>
          </div>
          <div class="band-bar-track mb-4">
            <div class="band-bar-fill" style="width:${reinvestPctDone}%;"></div>
          </div>

          <h4 class="mt-4">Log Operating or Reinvestment Expense</h4>
          <form id="expenseForm" class="form-grid form-grid-2 mt-2">
            <select id="expCat" class="select">
              <option value="Packaging">Packaging (Bio Bags/QR)</option>
              <option value="Marketing">Marketing / Flyers</option>
              <option value="Reinvestment">Reinvestment (Growth)</option>
              <option value="Misc">Misc</option>
            </select>
            <input id="expAmt" type="number" min="1" class="input" placeholder="Amount ₹" required />
            <input id="expNote" type="text" class="input" placeholder="Note..." style="grid-column:1/-1;" />
            <button type="submit" id="btnAddExp" class="btn btn-primary btn-sm" style="grid-column:1/-1;">Save Expense</button>
          </form>
        </div>
      </div>
    `;

    el.querySelector('#expenseForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = el.querySelector('#btnAddExp');
      btn.classList.add('is-loading');
      try {
        await gghApi.addExpense({
          category: el.querySelector('#expCat').value,
          amount: Number(el.querySelector('#expAmt').value),
          note: el.querySelector('#expNote').value.trim()
        });
        showToast('Expense logged.');
        renderFinanceTab(el);
      } catch (err) {
        showToast(err.message, 'error');
        btn.classList.remove('is-loading');
      }
    });
  } catch (err) {
    el.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
  }
}

async function renderSettingsTab(el) {
  el.innerHTML = '<div class="skeleton-card"></div>';
  try {
    const bundle = await gghApi.getAdminSettingsBundle();
    const s = bundle.settings || {};

    el.innerHTML = `
      <div class="grid-2 mb-6">
        <div class="bento-card">
          <h3>Operational &amp; Policy Settings</h3>
          <p class="text-xs text-muted">All Section A Open Issues (thresholds, cut-off, guarantee copy, UPI ID, complexes) are live-editable here.</p>
          <form id="adminSettingsForm" class="form-grid mt-3">
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Business UPI ID *</label>
                <input name="upi_id" class="input" value="${escapeHtml(s.upi_id)}" placeholder="yourname@okaxis" />
              </div>
              <div class="form-group">
                <label class="form-label">Business WhatsApp (10-digit) *</label>
                <input name="business_whatsapp" class="input" value="${escapeHtml(s.business_whatsapp)}" placeholder="98XXXXXXXX" />
              </div>
            </div>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Same-Day Cut-Off (HH:MM IST)</label>
                <input name="cutoff_time" class="input" value="${escapeHtml(s.cutoff_time || '16:00')}" />
              </div>
              <div class="form-group">
                <label class="form-label">Free Delivery Threshold (₹)</label>
                <input name="free_delivery_threshold" type="number" class="input" value="${escapeHtml(s.free_delivery_threshold)}" />
              </div>
            </div>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Flat Delivery Fee Below Threshold (₹)</label>
                <input name="delivery_fee" type="number" class="input" value="${escapeHtml(s.delivery_fee)}" />
              </div>
              <div class="form-group">
                <label class="form-label">Default Packaging Cost (₹)</label>
                <input name="default_packaging_cost" type="number" class="input" value="${escapeHtml(s.default_packaging_cost)}" />
              </div>
            </div>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Default Toto Fare (₹)</label>
                <input name="default_toto_fare" type="number" class="input" value="${escapeHtml(s.default_toto_fare)}" />
              </div>
              <div class="form-group">
                <label class="form-label">Rare Hold Minutes / COD Cap ₹</label>
                <div style="display:flex;gap:6px;">
                  <input name="rare_hold_minutes" type="number" class="input" value="${escapeHtml(s.rare_hold_minutes)}" title="Rare Hold Minutes" />
                  <input name="cod_max_cap" type="number" class="input" value="${escapeHtml(s.cod_max_cap)}" title="COD Max Cap" />
                </div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Guarantee Wording (Public + QR Pages)</label>
              <textarea name="guarantee_window_text" class="textarea" style="min-height:66px;">${escapeHtml(s.guarantee_window_text)}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Serviceable Complexes (Comma-Separated)</label>
              <input name="serviceable_complexes" class="input" value="${escapeHtml(s.serviceable_complexes)}" />
            </div>
            <div class="form-grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));">
              <div class="form-group">
                <label class="form-label">Instagram URL</label>
                <input name="social_instagram_url" class="input" value="${escapeHtml(s.social_instagram_url)}" placeholder="https://instagram.com/..." />
              </div>
              <div class="form-group">
                <label class="form-label">Facebook URL</label>
                <input name="social_facebook_url" class="input" value="${escapeHtml(s.social_facebook_url)}" placeholder="https://facebook.com/..." />
              </div>
              <div class="form-group">
                <label class="form-label">YouTube URL</label>
                <input name="social_youtube_url" class="input" value="${escapeHtml(s.social_youtube_url)}" placeholder="https://youtube.com/..." />
              </div>
            </div>
            <button type="submit" id="btnSaveSettings" class="btn btn-primary">Save All Settings &amp; Sync Site</button>
          </form>
        </div>

        <div style="display:flex;flex-direction:column;gap:var(--space-5);">
          <div class="bento-card">
            <h3>Toto Drivers &amp; Private Daily Links</h3>
            <div style="display:flex;flex-direction:column;gap:8px;margin:12px 0;">
              ${(bundle.drivers || []).map((d) => `
                <div class="bento-card" style="background:var(--bg-elevated);padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <strong>${escapeHtml(d.name)}</strong> <span class="mono-num text-xs text-muted">(${escapeHtml(d.phone)} • ${formatINR(d.per_delivery_rate)}/trip)</span>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="btn btn-outline btn-sm" data-copy-driver="${escapeHtml(d.access_token)}">Copy Link</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-rotate-driver="${escapeHtml(d.id)}">Rotate Token</button>
                  </div>
                </div>
              `).join('') || '<p class="text-xs text-muted">No drivers added yet.</p>'}
            </div>
            <form id="addDriverForm" class="form-grid form-grid-2" style="gap:8px;">
              <input id="drvName" class="input" placeholder="Driver name" required />
              <input id="drvPhone" class="input" placeholder="10-digit phone" required />
              <input id="drvRate" type="number" class="input" value="60" placeholder="Rate ₹" required />
              <button type="submit" class="btn btn-primary btn-sm">Add Toto Driver</button>
            </form>
          </div>

          <div class="bento-card">
            <h3>Field Helper Links (Nursery Walk Only)</h3>
            <form id="issueHelperForm" class="form-grid form-grid-2" style="gap:8px;margin-bottom:10px;">
              <input id="hlpIssueName" class="input" placeholder="Helper name" required />
              <button type="submit" class="btn btn-outline btn-sm">Generate 7-Day Link</button>
            </form>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${(bundle.helperTokens || []).slice(-4).map((h) => `
                <div class="text-xs" style="display:flex;justify-content:space-between;align-items:center;">
                  <span>${escapeHtml(h.name)} (exp ${escapeHtml(String(h.expires_at).slice(0, 10))})</span>
                  <button type="button" class="btn btn-ghost btn-sm" data-copy-helper="${escapeHtml(h.token)}">Copy Link</button>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bento-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <h4 style="margin:0;">Drive Snapshot Backup</h4>
                <span class="text-xs text-muted">Weekly Sunday trigger active; run anytime.</span>
              </div>
              <button type="button" id="btnRunBackup" class="btn btn-outline btn-sm">Backup Now</button>
            </div>
          </div>
        </div>
      </div>

      <div class="bento-card">
        <h3 class="mb-3">Recent Security &amp; Financial Audit Log</h3>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Time (IST)</th><th>Role / Actor</th><th>Action</th><th>Entity</th><th>Details</th></tr>
            </thead>
            <tbody>
              ${(bundle.auditLogs || []).slice(0, 30).map((a) => `
                <tr>
                  <td class="mono-num text-xs">${escapeHtml(String(a.timestamp).replace('T', ' ').slice(0, 19))}</td>
                  <td class="text-xs">${escapeHtml(a.actor_role)}: ${escapeHtml(a.actor_id)}</td>
                  <td><span class="pill text-xs">${escapeHtml(a.action)}</span></td>
                  <td class="mono-num text-xs">${escapeHtml(a.entity_type)} ${escapeHtml(a.entity_id)}</td>
                  <td class="text-xs text-muted">${escapeHtml(String(a.details_json).slice(0, 90))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    el.querySelector('#adminSettingsForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = el.querySelector('#btnSaveSettings');
      btn.classList.add('is-loading');
      const formData = new FormData(e.target);
      const payload = {};
      formData.forEach((v, k) => { payload[k] = v; });
      try {
        const updated = await gghApi.saveSettings(payload);
        if (updated && typeof updated === 'object') {
          appState.settings = { ...appState.settings, ...updated };
          if (appState.adminOverview) appState.adminOverview.settings = appState.settings;
        }
        showToast('Settings saved & synced with live site!');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        btn.classList.remove('is-loading');
      }
    });

    el.querySelector('#addDriverForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await gghApi.saveDriver({
          name: el.querySelector('#drvName').value.trim(),
          phone: el.querySelector('#drvPhone').value.trim(),
          per_delivery_rate: Number(el.querySelector('#drvRate').value)
        });
        showToast('Driver saved!');
        renderSettingsTab(el);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    el.querySelectorAll('[data-copy-driver]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = buildShareableRouteUrl(`driver?token=${encodeURIComponent(btn.getAttribute('data-copy-driver'))}`);
        await navigator.clipboard.writeText(url);
        showToast('Driver link copied!');
      });
    });

    el.querySelectorAll('[data-rotate-driver]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await gghApi.rotateDriverToken(btn.getAttribute('data-rotate-driver'));
        showToast('Driver token rotated!');
        renderSettingsTab(el);
      });
    });

    el.querySelector('#issueHelperForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const rec = await gghApi.issueHelperToken(el.querySelector('#hlpIssueName').value.trim(), 7);
        const url = buildShareableRouteUrl(`helper?token=${encodeURIComponent(rec.token)}`);
        await navigator.clipboard.writeText(url);
        showToast('7-day Helper link created & copied!');
        renderSettingsTab(el);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    el.querySelectorAll('[data-copy-helper]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = buildShareableRouteUrl(`helper?token=${encodeURIComponent(btn.getAttribute('data-copy-helper'))}`);
        await navigator.clipboard.writeText(url);
        showToast('Helper link copied!');
      });
    });

    el.querySelector('#btnRunBackup')?.addEventListener('click', async () => {
      try {
        const res = await gghApi.runManualBackup();
        showToast(`Backup saved: ${res.backupName}`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  } catch (err) {
    el.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
  }
}

/**
 * MAIN ADMIN WORKSPACE ENTRYPOINT
 */
export async function renderAdminDashboardPage(mountEl, queryParams = {}) {
  let activeTab = queryParams.tab || 'overview';

  if (!appState.adminSession?.sessionToken) {
    renderAdminLoginScreen(mountEl, () => renderAdminDashboardPage(mountEl, queryParams));
    return;
  }

  mountEl.innerHTML = `
    <div class="admin-shell">
      <aside class="admin-sidebar" aria-label="Admin workspaces">
        <nav class="admin-nav-list">
          ${ADMIN_TABS.map((t) => `
            <button type="button" class="admin-nav-btn ${activeTab === t.id ? 'active' : ''}" data-admin-tab="${t.id}">
              ${escapeHtml(t.label)}
            </button>
          `).join('')}
        </nav>
      </aside>
      <div class="admin-content">
        <div class="admin-topbar">
          <div>
            <span class="eyebrow" style="margin-bottom:4px;">Obsidian Command • ${escapeHtml(appState.adminSession.email)}</span>
            <h2 id="adminTabTitle" style="margin:0;">Command Centre</h2>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="btnCmdSearch" class="btn btn-outline btn-sm">Quick Search (Ctrl+K)</button>
            <button type="button" id="btnRefreshAdmin" class="btn btn-outline btn-sm">Refresh</button>
            <button type="button" id="btnAdminLogout" class="btn btn-ghost btn-sm">Sign Out</button>
          </div>
        </div>
        <div id="adminWorkspaceBody"><div class="skeleton-hero"></div></div>
      </div>
    </div>
  `;

  const bodyEl = mountEl.querySelector('#adminWorkspaceBody');
  const titleEl = mountEl.querySelector('#adminTabTitle');

  async function loadTab(tabId) {
    activeTab = tabId;
    mountEl.querySelectorAll('[data-admin-tab]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-admin-tab') === tabId);
    });
    const meta = ADMIN_TABS.find((t) => t.id === tabId);
    if (titleEl && meta) titleEl.textContent = meta.label;

    try {
      if (!appState.adminOverview || tabId === 'overview') {
        bodyEl.innerHTML = '<div class="skeleton-card"></div>';
        appState.adminOverview = await gghApi.getAdminCommandOverview();
      }
      if (tabId === 'overview') renderOverviewTab(bodyEl, appState.adminOverview, loadTab);
      else if (tabId === 'orders') await renderAdminOrdersTab(bodyEl);
      else if (tabId === 'dispatch') await renderAdminSourcingAndDispatchTab(bodyEl);
      else if (tabId === 'crm') await renderAdminCrmAndMessagesTab(bodyEl);
      else if (tabId === 'growth') await renderAdminGrowthPipelinesTab(bodyEl);
      else if (tabId === 'nurseries') await renderAdminNurseriesAndCatalogueTab(bodyEl);
      else if (tabId === 'finance') await renderFinanceTab(bodyEl);
      else if (tabId === 'settings') await renderSettingsTab(bodyEl);
    } catch (err) {
      if (err.code === 'UNAUTHORIZED') {
        renderAdminLoginScreen(mountEl, () => renderAdminDashboardPage(mountEl, queryParams));
        return;
      }
      bodyEl.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
    }
  }

  mountEl.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => loadTab(btn.getAttribute('data-admin-tab')));
  });

  mountEl.querySelector('#btnRefreshAdmin')?.addEventListener('click', async () => {
    appState.adminOverview = null;
    await loadTab(activeTab);
    showToast('Workspace synced with Google Sheets.');
  });

  mountEl.querySelector('#btnCmdSearch')?.addEventListener('click', () => {
    openQuickCommandPalette(appState.adminOverview, loadTab);
  });

  mountEl.querySelector('#btnAdminLogout')?.addEventListener('click', async () => {
    try { await gghApi.adminLogout(); } catch (e) { /* ignore */ }
    setAdminSession(null);
    showToast('Signed out.');
    renderAdminDashboardPage(mountEl, {});
  });

  await loadTab(activeTab);
}

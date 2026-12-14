/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — CRM, FOLLOW-UPS, GROWTH & NURSERY HUB
 * File: frontend/js/pages/adminGrowth.js
 * ============================================================================
 */

import { gghApi } from '../api.js';
import {
  escapeHtml,
  formatINR,
  buildWhatsAppUrl,
  compressImageFile,
  downloadCsvFile,
  openModal,
  closeModal,
  showToast
} from '../utils.js';

function asBool(v) {
  return v === true || v === 1 || String(v).trim().toLowerCase() === 'true';
}

/**
 * 1. CRM, TODAY'S MESSAGES (DAY 1–60) & TEMPLATE EDITOR
 */
export async function renderAdminCrmAndMessagesTab(mountEl) {
  mountEl.innerHTML = '<div class="skeleton-card"></div>';
  let subTab = 'messages';
  let custSearch = '';

  async function refresh() {
    try {
      const [fupData, customers, templates] = await Promise.all([
        gghApi.getTodaysFollowUps(),
        gghApi.getCustomers(),
        gghApi.getTemplates()
      ]);
      render(fupData, customers, templates);
    } catch (err) {
      mountEl.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
    }
  }

  function renderCustomerListHtml(customers) {
    const filteredCusts = customers.filter((c) => {
      if (!custSearch) return true;
      const hay = `${c.name} ${c.phone} ${c.complex} ${c.segment_tags}`.toLowerCase();
      return hay.includes(custSearch.toLowerCase());
    });

    if (filteredCusts.length === 0) {
      return '<div class="bento-card text-muted">No matching customers found.</div>';
    }

    return `
      <div class="grid-2">
        ${filteredCusts.map((c) => `
          <article class="bento-card">
            <div style="display:flex;justify-content:space-between;align-items:start;gap:8px;">
              <div>
                <h4 style="margin:0;">${escapeHtml(c.name)}</h4>
                <div class="mono-num text-xs text-brand">${escapeHtml(c.phone)}</div>
                <div class="text-xs text-muted">${escapeHtml(c.complex)} ${c.tower ? 'T-' + escapeHtml(c.tower) : ''} Flat ${escapeHtml(c.flat)}</div>
              </div>
              <span class="pill pill-info">${escapeHtml(c.upsellStage)}</span>
            </div>

            <div class="mono-num text-xs mt-2" style="display:flex;gap:12px;flex-wrap:wrap;">
              <span>Orders: <strong>${c.order_count || 0}</strong></span>
              <span>Spent: <strong>${formatINR(c.total_spent || 0)}</strong></span>
              <span>QR Scans: <strong>${c.qrScanCount || 0}</strong></span>
            </div>

            <div class="text-xs text-secondary mt-2">
              <strong>Plants:</strong> ${escapeHtml((c.plantsOwned || []).join(', ') || 'None yet')}
            </div>
            <div class="text-xs text-secondary mt-1">
              <strong>Subs:</strong> ${escapeHtml((c.activeSubscriptions || []).join(', ') || 'None')}
            </div>

            <div class="form-grid mt-3" style="gap:8px;">
              <input type="text" class="input" style="min-height:36px;font-size:0.82rem;" data-cust-tags="${escapeHtml(c.id)}" value="${escapeHtml(c.segment_tags)}" placeholder="Tags: pet owner, health-conscious, aesthetic collector, corporate" />
              <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
                <label class="checkbox-row text-xs">
                  <input type="checkbox" data-cust-ic="${escapeHtml(c.id)}" ${asBool(c.inner_circle) ? 'checked' : ''} />
                  <span>Inner Circle</span>
                </label>
                <label class="checkbox-row text-xs">
                  <input type="checkbox" data-cust-cod="${escapeHtml(c.id)}" ${asBool(c.cod_allowed) ? 'checked' : ''} />
                  <span>Allow COD (Rule 4)</span>
                </label>
                <button type="button" class="btn btn-outline btn-sm" style="margin-left:auto;" data-save-cust="${escapeHtml(c.id)}">Save</button>
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  function bindCustomerCardEvents(containerEl) {
    containerEl.querySelectorAll('[data-save-cust]').forEach((b) => {
      b.addEventListener('click', async () => {
        const cid = b.getAttribute('data-save-cust');
        try {
          await gghApi.updateCustomer({
            customerId: cid,
            segment_tags: containerEl.querySelector(`[data-cust-tags="${cid}"]`)?.value || '',
            inner_circle: containerEl.querySelector(`[data-cust-ic="${cid}"]`)?.checked,
            cod_allowed: containerEl.querySelector(`[data-cust-cod="${cid}"]`)?.checked
          });
          showToast('Customer profile updated.');
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  function render(fupData, customers, templates) {
    const due = fupData.dueToday || [];

    mountEl.innerHTML = `
      <div class="chip-scroll mb-5">
        <button type="button" class="chip-btn ${subTab === 'messages' ? 'active' : ''}" data-crm-sub="messages">
          Today's Messages (${due.length} Due)
        </button>
        <button type="button" class="chip-btn ${subTab === 'customers' ? 'active' : ''}" data-crm-sub="customers">
          Customer CRM (${customers.length})
        </button>
        <button type="button" class="chip-btn ${subTab === 'templates' ? 'active' : ''}" data-crm-sub="templates">
          EN / বাংলা Templates (${templates.length})
        </button>
      </div>

      ${subTab === 'messages' ? `
        <div class="bento-card mb-4">
          <div>
            <h3 style="margin:0;">Today's WhatsApp Follow-Up Queue</h3>
            <span class="text-xs text-muted">Manual 1-tap send keeps WhatsApp cost at ₹0 and protects your personal connection. (${fupData.upcomingCount || 0} upcoming later)</span>
          </div>
        </div>
        ${due.length === 0 ? '<div class="bento-card text-muted">All due follow-up messages are completed for today!</div>' : `
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${due.map((f) => `
              <article class="bento-card">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                  <div>
                    <span class="pill pill-purple mono-num">${escapeHtml(f.stage)}</span>
                    <strong style="margin-left:6px;">${escapeHtml(f.customerName)}</strong>
                    <span class="text-xs text-muted">(${escapeHtml(f.complex)} • Due ${escapeHtml(f.due_date)})</span>
                  </div>
                  <span class="mono-num text-xs">${escapeHtml(f.order_id)}</span>
                </div>
                <textarea class="textarea" style="min-height:84px;font-size:0.88rem;" data-fup-msg="${escapeHtml(f.id)}">${escapeHtml(f.rendered_message)}</textarea>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                  <button type="button" class="btn btn-primary btn-sm" data-fup-wa="${escapeHtml(f.id)}" data-phone="${escapeHtml(f.customerPhone)}">
                    Open in WhatsApp →
                  </button>
                  <button type="button" class="btn btn-outline btn-sm" data-fup-done="${escapeHtml(f.id)}">Mark Done ✓</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-fup-skip="${escapeHtml(f.id)}">Skip</button>
                </div>
              </article>
            `).join('')}
          </div>
        `}
      ` : ''}

      ${subTab === 'customers' ? `
        <div class="mb-4">
          <input id="crmCustSearch" type="search" class="input" value="${escapeHtml(custSearch)}" placeholder="Search customer by name, phone, complex, or segment tag..." />
        </div>
        <div id="crmCustList">${renderCustomerListHtml(customers)}</div>
      ` : ''}

      ${subTab === 'templates' ? `
        <div style="display:flex;flex-direction:column;gap:14px;">
          ${templates.map((t) => `
            <div class="bento-card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <strong>${escapeHtml(t.title)}</strong>
                <span class="pill">${escapeHtml(t.stage)} • ${escapeHtml(t.segment)} • ${escapeHtml(t.language)}</span>
              </div>
              <textarea class="textarea" style="min-height:92px;" data-tpl-body="${escapeHtml(t.id)}">${escapeHtml(t.body_template)}</textarea>
              <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-sm" data-save-tpl="${escapeHtml(t.id)}">Save Template</button>
                <button type="button" class="btn btn-ghost btn-sm" data-gemini-tpl="${escapeHtml(t.id)}">Optional AI Draft (Gemini)</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;

    mountEl.querySelectorAll('[data-crm-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        subTab = b.getAttribute('data-crm-sub');
        render(fupData, customers, templates);
      });
    });

    const custListEl = mountEl.querySelector('#crmCustList');
    if (custListEl) {
      bindCustomerCardEvents(custListEl);
    }

    mountEl.querySelector('#crmCustSearch')?.addEventListener('input', (e) => {
      custSearch = e.target.value;
      if (custListEl) {
        custListEl.innerHTML = renderCustomerListHtml(customers);
        bindCustomerCardEvents(custListEl);
      }
    });

    mountEl.querySelectorAll('[data-fup-wa]').forEach((b) => {
      b.addEventListener('click', () => {
        const fid = b.getAttribute('data-fup-wa');
        const msg = mountEl.querySelector(`[data-fup-msg="${fid}"]`)?.value || '';
        window.open(buildWhatsAppUrl(b.getAttribute('data-phone'), msg), '_blank', 'noopener');
      });
    });

    mountEl.querySelectorAll('[data-fup-done], [data-fup-skip]').forEach((b) => {
      b.addEventListener('click', async () => {
        const isSkip = b.hasAttribute('data-fup-skip');
        const fid = b.getAttribute(isSkip ? 'data-fup-skip' : 'data-fup-done');
        const edited = mountEl.querySelector(`[data-fup-msg="${fid}"]`)?.value;
        try {
          await gghApi.markFollowUpDone({
            followUpId: fid,
            status: isSkip ? 'Skipped' : 'Done',
            rendered_message: edited
          });
          showToast(isSkip ? 'Follow-up skipped.' : 'Follow-up marked Done!');
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-save-tpl]').forEach((b) => {
      b.addEventListener('click', async () => {
        const tid = b.getAttribute('data-save-tpl');
        const tpl = templates.find((x) => x.id === tid);
        if (!tpl) return;
        const body = mountEl.querySelector(`[data-tpl-body="${tid}"]`)?.value || '';
        try {
          await gghApi.saveTemplate({ ...tpl, body_template: body });
          showToast('Template saved!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-gemini-tpl]').forEach((b) => {
      b.addEventListener('click', async () => {
        const tid = b.getAttribute('data-gemini-tpl');
        const tpl = templates.find((x) => x.id === tid);
        try {
          const res = await gghApi.generateGeminiCopy({
            stage: tpl?.stage || 'D7',
            language: tpl?.language || 'EN',
            plantName: 'Areca Palm'
          });
          if (!res.enabled) {
            showToast(res.message, 'warn', 5000);
          } else if (res.suggestion) {
            const ta = mountEl.querySelector(`[data-tpl-body="${tid}"]`);
            if (ta) ta.value = res.suggestion;
            showToast('Draft inserted — review before saving.');
          }
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  await refresh();
}

/**
 * 2. SUBSCRIPTIONS, SERVICE BOOKINGS, BALCONY MAKEOVERS & CORPORATE PIPELINE
 */
export async function renderAdminGrowthPipelinesTab(mountEl) {
  mountEl.innerHTML = '<div class="skeleton-card"></div>';

  async function refresh() {
    try {
      const data = await gghApi.getGrowthPipelines();
      render(data);
    } catch (err) {
      mountEl.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
    }
  }

  function render(data) {
    const subs = data.subscriptions || [];

    mountEl.innerHTML = `
      <div class="grid-4 mb-6">
        <div class="kpi-card">
          <span class="kpi-label">Active Subscribers</span>
          <span class="kpi-value text-brand">${data.activeSubscriberCount}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Monthly Recurring (MRR)</span>
          <span class="kpi-value text-brand">${formatINR(data.mrr)}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Balcony Projects</span>
          <span class="kpi-value">${(data.balconyProjects || []).length}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Corporate Leads</span>
          <span class="kpi-value">${(data.corporateLeads || []).length}</span>
        </div>
      </div>

      <!-- Recurring Subscriptions Lifecycle Controls (DEF-004 Fix) -->
      <div class="bento-card mb-6">
        <h3 class="mb-3">Recurring Subscriptions (${subs.length})</h3>
        <div class="grid-2">
          ${subs.map((sub) => `
            <div class="bento-card" style="background:var(--bg-elevated);padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong>${escapeHtml(sub.service_name)}</strong>
                <span class="pill ${sub.status === 'Active' ? 'pill-verified' : sub.status === 'Paused' ? 'pill-amber' : 'pill-danger'}">${escapeHtml(sub.status)}</span>
              </div>
              <div class="text-xs text-muted mt-1">
                ${escapeHtml(sub.customerName)} (${escapeHtml(sub.complex)}) • <strong class="mono-num">${formatINR(sub.price)}</strong> • Billing Day: ${escapeHtml(sub.billing_day)} • Next Due: <strong>${escapeHtml(sub.next_due_date)}</strong>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
                <button type="button" class="btn btn-primary btn-sm" data-sub-paid="${escapeHtml(sub.id)}">Mark Cycle Paid ✓</button>
                ${sub.status === 'Active'
                  ? `<button type="button" class="btn btn-outline btn-sm" data-sub-status="Paused" data-sub-id="${escapeHtml(sub.id)}">Pause</button>`
                  : `<button type="button" class="btn btn-outline btn-sm" data-sub-status="Active" data-sub-id="${escapeHtml(sub.id)}">Activate</button>`}
                ${sub.status !== 'Cancelled'
                  ? `<button type="button" class="btn btn-ghost btn-sm" data-sub-status="Cancelled" data-sub-id="${escapeHtml(sub.id)}">Cancel</button>`
                  : ''}
              </div>
            </div>
          `).join('') || '<p class="text-sm text-muted mb-0">No subscriptions created yet.</p>'}
        </div>
      </div>

      <!-- Service Bookings & Subscription UPI Cycles -->
      <div class="bento-card mb-6">
        <h3 class="mb-3">Service Bookings &amp; Subscription UPI Cycles</h3>
        <div class="grid-2">
          ${(data.serviceBookings || []).map((b) => `
            <div class="bento-card" style="background:var(--bg-elevated);padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${escapeHtml(b.service_type)}</strong>
                <span class="pill ${b.payment_status === 'Verified' ? 'pill-verified' : 'pill-amber'}">${escapeHtml(b.payment_status)}</span>
              </div>
              <div class="text-xs text-muted mt-1">${escapeHtml(b.customerName)} (${escapeHtml(b.complex)}) • ${escapeHtml(b.scheduled_date)} • <strong class="mono-num">${formatINR(b.amount)}</strong></div>
              <div style="display:flex;gap:6px;margin-top:10px;">
                ${b.payment_status !== 'Verified' ? `
                  <input type="text" class="input" style="min-height:36px;font-size:0.8rem;" placeholder="UTR ref..." data-srv-utr="${escapeHtml(b.id)}" />
                  <button type="button" class="btn btn-primary btn-sm" data-verify-srv="${escapeHtml(b.id)}">Verify UPI</button>
                ` : `<span class="text-xs text-brand">UTR: ${escapeHtml(b.utr_ref)} • Status: ${escapeHtml(b.status)}</span>`}
              </div>
            </div>
          `).join('') || '<p class="text-sm text-muted">No service requests yet.</p>'}
        </div>
      </div>

      <!-- Balcony Makeovers (30% / 70% Gardener Split) -->
      <div class="bento-card mb-6">
        <h3 class="mb-3">Balcony Makeovers (30% Project Fee / 70% Gardener Split)</h3>
        <div class="grid-2">
          ${(data.balconyProjects || []).map((bp) => `
            <div class="bento-card" style="background:var(--bg-elevated);padding:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${escapeHtml(bp.customerName)} — ${escapeHtml(bp.package_tier)}</strong>
                <span class="pill pill-info">${escapeHtml(bp.status)}</span>
              </div>
              <div class="text-xs text-muted mt-1">${escapeHtml(bp.complex)} • Light: ${escapeHtml(bp.light_direction || '-')} • Size: ${escapeHtml(bp.dimensions || '-')}</div>
              <div class="mono-num text-xs mt-2">
                Quote: ${formatINR(bp.quote_amount)} | Advance: ${formatINR(bp.advance_paid)} (${asBool(bp.advance_verified) ? 'Verified' : 'Unverified'}) | Founder Fee: ${formatINR(bp.founder_fee)} | Gardener: ${formatINR(bp.gardener_payout)}
              </div>
              <button type="button" class="btn btn-outline btn-sm mt-3" data-edit-balcony="${escapeHtml(bp.id)}">Manage Project &amp; Photos</button>
            </div>
          `).join('') || '<p class="text-sm text-muted">No balcony enquiries yet.</p>'}
        </div>
      </div>

      <!-- Corporate Gifting Leads -->
      <div class="bento-card">
        <h3 class="mb-3">Corporate Gifting Pipeline</h3>
        <div class="grid-2">
          ${(data.corporateLeads || []).map((cl) => `
            <div class="bento-card" style="background:var(--bg-elevated);padding:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${escapeHtml(cl.company_name)} (${cl.qty} boxes)</strong>
                <span class="pill ${asBool(cl.payment_verified) ? 'pill-verified' : 'pill-amber'}">${escapeHtml(cl.status)}</span>
              </div>
              <div class="text-xs text-muted mt-1">HR: ${escapeHtml(cl.hr_contact_name)} (${escapeHtml(cl.phone)}) • Target: ${escapeHtml(cl.delivery_date || 'TBD')}</div>
              <div class="mono-num text-sm text-brand mt-2">Quote: ${formatINR(cl.total_quote)} (${cl.discount_pct}% bulk discount)</div>
              <div style="display:flex;gap:8px;margin-top:10px;align-items:center;">
                <select class="select" style="min-height:36px;font-size:0.8rem;" data-corp-status="${escapeHtml(cl.id)}">
                  ${['Lead', 'Quoted', 'Verified', 'Dispatched', 'Closed'].map((s) => `<option ${cl.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
                <label class="checkbox-row text-xs">
                  <input type="checkbox" data-corp-paid="${escapeHtml(cl.id)}" ${asBool(cl.payment_verified) ? 'checked' : ''} />
                  <span>Paid</span>
                </label>
                <button type="button" class="btn btn-primary btn-sm" data-save-corp="${escapeHtml(cl.id)}">Save</button>
              </div>
            </div>
          `).join('') || '<p class="text-sm text-muted">No corporate leads yet.</p>'}
        </div>
      </div>
    `;

    mountEl.querySelectorAll('[data-sub-paid]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          await gghApi.updateSubscription({
            subscriptionId: b.getAttribute('data-sub-paid'),
            markPaidCycle: true
          });
          showToast('Subscription cycle marked paid & next due date advanced 30 days.');
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-sub-status]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          await gghApi.updateSubscription({
            subscriptionId: b.getAttribute('data-sub-id'),
            status: b.getAttribute('data-sub-status')
          });
          showToast('Subscription status updated.');
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-verify-srv]').forEach((b) => {
      b.addEventListener('click', async () => {
        const bid = b.getAttribute('data-verify-srv');
        const utr = mountEl.querySelector(`[data-srv-utr="${bid}"]`)?.value.trim();
        try {
          await gghApi.verifyServiceBooking({ bookingId: bid, utr_ref: utr });
          showToast('Service payment verified!');
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-edit-balcony]').forEach((b) => {
      b.addEventListener('click', () => {
        const bp = (data.balconyProjects || []).find((x) => x.id === b.getAttribute('data-edit-balcony'));
        if (!bp) return;
        let beforeImg = null;
        let afterImg = null;
        openModal(`Balcony Project — ${bp.id}`, `
          <form id="editBalForm" class="form-grid">
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Status</label>
                <select id="ebStatus" class="select">
                  ${['Enquiry', 'Site Visit', 'Quoted', 'Advance Paid', 'In Progress', 'Completed'].map((s) => `<option ${bp.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Quote ₹</label>
                <input id="ebQuote" type="number" class="input" value="${Number(bp.quote_amount)}" />
              </div>
            </div>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Advance Paid ₹</label>
                <input id="ebAdv" type="number" class="input" value="${Number(bp.advance_paid)}" />
              </div>
              <div class="form-group">
                <label class="form-label">Materials Cost ₹</label>
                <input id="ebMat" type="number" class="input" value="${Number(bp.materials_cost)}" />
              </div>
            </div>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Freelance Gardener Name</label>
                <input id="ebGardener" class="input" value="${escapeHtml(bp.gardener_name)}" />
              </div>
              <div class="form-group">
                <label class="form-label">Balance Paid ₹</label>
                <input id="ebBal" type="number" class="input" value="${Number(bp.balance_paid)}" />
              </div>
            </div>
            <label class="checkbox-row">
              <input id="ebAdvVer" type="checkbox" ${asBool(bp.advance_verified) ? 'checked' : ''} />
              <span class="text-xs">Advance Payment Verified (Required before In Progress)</span>
            </label>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Before Photo</label>
                <input id="ebBefore" type="file" accept="image/*" class="input" />
              </div>
              <div class="form-group">
                <label class="form-label">After Photo</label>
                <input id="ebAfter" type="file" accept="image/*" class="input" />
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Save Project (Auto 30/70 Split)</button>
          </form>
        `, (bodyEl) => {
          bodyEl.querySelector('#ebBefore')?.addEventListener('change', async (e) => {
            if (e.target.files?.[0]) beforeImg = await compressImageFile(e.target.files[0]);
          });
          bodyEl.querySelector('#ebAfter')?.addEventListener('change', async (e) => {
            if (e.target.files?.[0]) afterImg = await compressImageFile(e.target.files[0]);
          });
          bodyEl.querySelector('#editBalForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await gghApi.saveBalconyProject({
                projectId: bp.id,
                status: bodyEl.querySelector('#ebStatus').value,
                quote_amount: Number(bodyEl.querySelector('#ebQuote').value),
                advance_paid: Number(bodyEl.querySelector('#ebAdv').value),
                materials_cost: Number(bodyEl.querySelector('#ebMat').value),
                gardener_name: bodyEl.querySelector('#ebGardener').value.trim(),
                balance_paid: Number(bodyEl.querySelector('#ebBal').value),
                advance_verified: bodyEl.querySelector('#ebAdvVer').checked,
                before_photo_base64: beforeImg ? beforeImg.base64 : '',
                after_photo_base64: afterImg ? afterImg.base64 : ''
              });
              closeModal();
              showToast('Balcony project updated!');
              await refresh();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        });
      });
    });

    mountEl.querySelectorAll('[data-save-corp]').forEach((b) => {
      b.addEventListener('click', async () => {
        const lid = b.getAttribute('data-save-corp');
        try {
          await gghApi.saveCorporateLead({
            leadId: lid,
            status: mountEl.querySelector(`[data-corp-status="${lid}"]`)?.value,
            payment_verified: mountEl.querySelector(`[data-corp-paid="${lid}"]`)?.checked
          });
          showToast('Corporate lead updated.');
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  await refresh();
}

/**
 * 3. NURSERIES, EVERYTHING GREEN CSV, B2B STATEMENTS & 100-PLANT CATALOGUE EDITOR
 */
export async function renderAdminNurseriesAndCatalogueTab(mountEl) {
  mountEl.innerHTML = '<div class="skeleton-card"></div>';
  let subTab = 'nurseries';
  let plantSearch = '';
  let showAllPlants = false;

  async function refresh() {
    try {
      const [hub, cat] = await Promise.all([
        gghApi.getNurseriesHub(),
        gghApi.getAdminCatalogue()
      ]);
      render(hub, cat);
    } catch (err) {
      mountEl.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
    }
  }

  function renderPlantCardsHtml(allProducts) {
    const filtered = allProducts.filter((p) => {
      if (!plantSearch) return true;
      return `${p.id} ${p.name_en} ${p.name_bn} ${p.collection}`.toLowerCase().includes(plantSearch.toLowerCase());
    });
    const visible = (showAllPlants || plantSearch) ? filtered : filtered.slice(0, 40);

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
        <span class="text-xs text-muted">Showing ${visible.length} of ${filtered.length} matching plants</span>
        ${(!showAllPlants && !plantSearch && filtered.length > 40)
          ? '<button type="button" id="btnShowAllPlants" class="btn btn-outline btn-sm">Show All ' + filtered.length + ' Plants</button>'
          : ''}
      </div>
      <div class="grid-2">
        ${visible.map((p) => `
          <div class="bento-card" style="padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong class="text-sm">${escapeHtml(p.id)} • ${escapeHtml(p.name_en)}</strong>
              <span class="mono-num text-brand">${formatINR(p.retail_price)}</span>
            </div>
            <div class="text-xs text-muted">
              ${escapeHtml(p.name_bn)} • ${escapeHtml(p.collection)} • Est Cost: ${formatINR(p.nursery_cost_est || 0)} • Pet-Safe: <strong>${escapeHtml(p.pet_safe)}</strong>
              ${asBool(p.rare_flag) ? ' • RARE' : ''} ${!asBool(p.active) ? ' • INACTIVE' : ''}
            </div>
            <button type="button" class="btn btn-outline btn-sm mt-2" data-edit-prod="${escapeHtml(p.id)}">Edit Price / Cost / Photos / Pet Flag</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function bindPlantListEvents(containerEl, cat) {
    containerEl.querySelector('#btnShowAllPlants')?.addEventListener('click', () => {
      showAllPlants = true;
      containerEl.innerHTML = renderPlantCardsHtml(cat.products || []);
      bindPlantListEvents(containerEl, cat);
    });

    containerEl.querySelectorAll('[data-edit-prod]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = (cat.products || []).find((x) => x.id === b.getAttribute('data-edit-prod'));
        if (!p) return;
        let wideImg = null;
        let closeImg = null;
        openModal(`Edit ${p.id} — ${p.name_en}`, `
          <form id="editProdForm" class="form-grid">
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Retail Price ₹</label>
                <input id="epPrice" type="number" class="input" value="${Number(p.retail_price)}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Est. Nursery Cost ₹</label>
                <input id="epCost" type="number" class="input" value="${Number(p.nursery_cost_est || 0)}" />
              </div>
            </div>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Pet-Safe (ASPCA Verified)</label>
                <select id="epPet" class="select">
                  ${['Yes', 'No', 'Unverified'].map((v) => `<option ${p.pet_safe === v ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Flash Sale Price ₹ (blank = off)</label>
                <input id="epFlashPrice" type="number" class="input" value="${escapeHtml(p.flash_sale_price)}" />
              </div>
            </div>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Flash Qty Cap</label>
                <input id="epFlashCap" type="number" class="input" value="${escapeHtml(p.flash_qty_cap)}" />
              </div>
              <div class="form-group">
                <label class="form-label">90-Sec Unlisted YouTube URL</label>
                <input id="epVideo" class="input" value="${escapeHtml(p.video_url)}" placeholder="https://youtu.be/..." />
              </div>
            </div>
            <div class="form-grid form-grid-2">
              <div class="form-group">
                <label class="form-label">Upload Wide Photo</label>
                <input id="epWide" type="file" accept="image/*" class="input" />
              </div>
              <div class="form-group">
                <label class="form-label">Upload Leaf Close-Up</label>
                <input id="epClose" type="file" accept="image/*" class="input" />
              </div>
            </div>
            <div style="display:flex;gap:14px;flex-wrap:wrap;">
              <label class="checkbox-row">
                <input id="epRare" type="checkbox" ${asBool(p.rare_flag) ? 'checked' : ''} />
                <span class="text-xs">Inner Circle Exclusive</span>
              </label>
              <label class="checkbox-row">
                <input id="epActive" type="checkbox" ${asBool(p.active) ? 'checked' : ''} />
                <span class="text-xs">Active in Catalogue</span>
              </label>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Save Plant Changes</button>
          </form>
        `, (bodyEl) => {
          bodyEl.querySelector('#epWide')?.addEventListener('change', async (e) => {
            if (e.target.files?.[0]) wideImg = await compressImageFile(e.target.files[0]);
          });
          bodyEl.querySelector('#epClose')?.addEventListener('change', async (e) => {
            if (e.target.files?.[0]) closeImg = await compressImageFile(e.target.files[0]);
          });
          bodyEl.querySelector('#editProdForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await gghApi.saveProduct({
                id: p.id,
                retail_price: Number(bodyEl.querySelector('#epPrice').value),
                nursery_cost_est: Number(bodyEl.querySelector('#epCost').value),
                pet_safe: bodyEl.querySelector('#epPet').value,
                flash_sale_price: bodyEl.querySelector('#epFlashPrice').value,
                flash_qty_cap: bodyEl.querySelector('#epFlashCap').value,
                video_url: bodyEl.querySelector('#epVideo').value.trim(),
                rare_flag: bodyEl.querySelector('#epRare').checked,
                active: bodyEl.querySelector('#epActive').checked,
                photo_wide_base64: wideImg ? wideImg.base64 : '',
                photo_closeup_base64: closeImg ? closeImg.base64 : ''
              });
              closeModal();
              showToast('Plant updated!');
              await refresh();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        });
      });
    });
  }

  function render(hub, cat) {
    const nurseries = hub.nurseries || [];

    mountEl.innerHTML = `
      <div class="chip-scroll mb-5">
        <button type="button" class="chip-btn ${subTab === 'nurseries' ? 'active' : ''}" data-nh-sub="nurseries">
          Nursery Partners &amp; B2B (${nurseries.length})
        </button>
        <button type="button" class="chip-btn ${subTab === 'sightings' ? 'active' : ''}" data-nh-sub="sightings">
          Everything Green Sightings (${hub.totalSightingsCount || 0})
        </button>
        <button type="button" class="chip-btn ${subTab === 'catalogue' ? 'active' : ''}" data-nh-sub="catalogue">
          100-Plant &amp; Bundle Editor
        </button>
      </div>

      ${subTab === 'nurseries' ? `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <span class="text-xs text-muted">Sorted by Monthly Spend MTD (Top-3 Buyer Moat Strategy)</span>
          <button type="button" id="btnAddNursery" class="btn btn-primary btn-sm">+ Add Partner Nursery</button>
        </div>

        <div class="grid-2">
          ${nurseries.map((n, idx) => `
            <article class="bento-card">
              <div style="display:flex;justify-content:space-between;align-items:start;">
                <div>
                  <span class="pill pill-info mb-1">#${idx + 1} Spend Rank • ${escapeHtml(n.type)}</span>
                  <h4 style="margin:4px 0 0;">${escapeHtml(n.name)}</h4>
                  <div class="text-xs text-muted">${escapeHtml(n.owner_name)} • ${escapeHtml(n.phone)} • ${escapeHtml(n.location)}</div>
                </div>
                <strong class="mono-num text-brand">${formatINR(n.monthly_spend_mtd || 0)}</strong>
              </div>
              <div class="text-xs text-secondary mt-2">
                Terms: ${escapeHtml(n.deal_terms || 'Standard')} • Reliability: <strong>${n.reliability_score ?? 100}%</strong>
                ${n.b2b_trial_end ? ` • B2B Trial Ends: ${escapeHtml(n.b2b_trial_end)}` : ''}
              </div>
              <div style="display:flex;gap:8px;margin-top:12px;">
                <button type="button" class="btn btn-outline btn-sm" data-edit-nursery="${escapeHtml(n.id)}">Edit &amp; B2B Services</button>
                <button type="button" class="btn btn-ghost btn-sm" data-stmt-nursery="${escapeHtml(n.id)}">Monthly Statement</button>
              </div>
            </article>
          `).join('') || '<div class="bento-card text-muted">No nurseries added yet. Click "+ Add Partner Nursery" to begin.</div>'}
        </div>
      ` : ''}

      ${subTab === 'sightings' ? `
        <div class="bento-card mb-5" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <h3 style="margin:0;">Everything Green Data Layer</h3>
            <span class="text-xs text-muted">Every nursery walk &amp; purchase logs timestamped plant price and availability.</span>
          </div>
          <button type="button" id="btnExportCsv" class="btn btn-primary btn-sm">Export Sightings CSV ↓</button>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Date</th><th>Plant</th><th>Nursery</th><th>Price</th><th>Availability</th><th>Source</th></tr>
            </thead>
            <tbody>
              ${(hub.recentSightings || []).slice(0, 50).map((s) => `
                <tr>
                  <td class="mono-num text-xs">${escapeHtml(s.seen_date)}</td>
                  <td>${escapeHtml(s.productName)}</td>
                  <td>${escapeHtml(s.nurseryName)}</td>
                  <td class="mono-num">${s.price !== '' ? formatINR(s.price) : '-'}</td>
                  <td><span class="pill">${escapeHtml(s.availability)}</span></td>
                  <td class="text-xs text-muted">${escapeHtml(s.source)}</td>
                </tr>
              `).join('') || '<tr><td colspan="6" class="text-muted">No sightings recorded yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      ` : ''}

      ${subTab === 'catalogue' ? `
        <div class="bento-card mb-4">
          <h4 class="mb-2">Bundles (Kit Prices — Open Issue #5 Editable)</h4>
          <div class="grid-2">
            ${(cat.bundles || []).map((b) => `
              <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px;border:1px solid var(--border-subtle);border-radius:10px;">
                <span class="text-sm"><strong>${escapeHtml(b.name_en)}</strong></span>
                <div style="display:flex;gap:6px;align-items:center;">
                  <input type="number" class="input" style="width:96px;min-height:36px;" data-bnd-price="${escapeHtml(b.id)}" value="${Number(b.price)}" />
                  <button type="button" class="btn btn-outline btn-sm" data-save-bnd="${escapeHtml(b.id)}">Save</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="mb-4">
          <input id="admPlantSearch" type="search" class="input" value="${escapeHtml(plantSearch)}" placeholder="Filter 100 plants by ID, English/Bengali name, or collection..." />
        </div>

        <div id="admPlantList">${renderPlantCardsHtml(cat.products || [])}</div>
      ` : ''}
    `;

    mountEl.querySelectorAll('[data-nh-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        subTab = b.getAttribute('data-nh-sub');
        render(hub, cat);
      });
    });

    mountEl.querySelector('#btnExportCsv')?.addEventListener('click', async () => {
      try {
        const res = await gghApi.exportSightingsCsv();
        downloadCsvFile(res.filename, res.csvContent);
        showToast(`Exported ${res.rowCount} sightings.`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    function openNurseryModal(existing) {
      const n = existing || {};
      let b2bObj = {};
      try { b2bObj = n.b2b_services_json ? JSON.parse(n.b2b_services_json) : {}; } catch (e) { b2bObj = {}; }
      openModal(n.id ? `Edit Nursery — ${n.name}` : 'Add Partner Nursery', `
        <form id="nurseryForm" class="form-grid">
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label">Nursery Name *</label>
              <input id="nfName" class="input" value="${escapeHtml(n.name || '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Owner Name</label>
              <input id="nfOwner" class="input" value="${escapeHtml(n.owner_name || '')}" />
            </div>
          </div>
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label">Phone</label>
              <input id="nfPhone" class="input" value="${escapeHtml(n.phone || '')}" />
            </div>
            <div class="form-group">
              <label class="form-label">Location</label>
              <input id="nfLoc" class="input" value="${escapeHtml(n.location || 'EM Bypass / Patuli')}" />
            </div>
          </div>
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label">Type</label>
              <select id="nfType" class="select">
                ${['Roadside', 'Patuli Wholesale Cluster', 'Home Collector'].map((t) => `<option ${n.type === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Deal Terms</label>
              <input id="nfTerms" class="input" value="${escapeHtml(n.deal_terms || '')}" placeholder="e.g., 15% wholesale discount" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Phase 4 B2B Free-Month Trial End Date</label>
            <input id="nfTrialEnd" type="date" class="input" value="${escapeHtml(n.b2b_trial_end || '')}" />
          </div>
          <div class="form-group">
            <span class="form-label">Active B2B Services</span>
            <div class="grid-2" style="gap:6px;">
              ${(hub.b2bServiceCatalog || []).map((svc) => `
                <label class="checkbox-row text-xs">
                  <input type="checkbox" class="b2b-chk" value="${escapeHtml(svc.key)}" ${b2bObj[svc.key] ? 'checked' : ''} />
                  <span>${escapeHtml(svc.label)}</span>
                </label>
              `).join('')}
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Save Nursery</button>
        </form>
      `, (bodyEl) => {
        bodyEl.querySelector('#nurseryForm')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const b2bMap = {};
          bodyEl.querySelectorAll('.b2b-chk:checked').forEach((c) => { b2bMap[c.value] = true; });
          try {
            await gghApi.saveNursery({
              id: n.id || '',
              name: bodyEl.querySelector('#nfName').value.trim(),
              owner_name: bodyEl.querySelector('#nfOwner').value.trim(),
              phone: bodyEl.querySelector('#nfPhone').value.trim(),
              location: bodyEl.querySelector('#nfLoc').value.trim(),
              type: bodyEl.querySelector('#nfType').value,
              deal_terms: bodyEl.querySelector('#nfTerms').value.trim(),
              b2b_trial_end: bodyEl.querySelector('#nfTrialEnd').value,
              b2b_services_json: b2bMap
            });
            closeModal();
            showToast('Nursery saved!');
            await refresh();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });
    }

    mountEl.querySelector('#btnAddNursery')?.addEventListener('click', () => openNurseryModal(null));
    mountEl.querySelectorAll('[data-edit-nursery]').forEach((b) => {
      b.addEventListener('click', () => {
        const n = nurseries.find((x) => x.id === b.getAttribute('data-edit-nursery'));
        if (n) openNurseryModal(n);
      });
    });

    mountEl.querySelectorAll('[data-stmt-nursery]').forEach((b) => {
      b.addEventListener('click', async () => {
        const nid = b.getAttribute('data-stmt-nursery');
        try {
          const stmt = await gghApi.getNurseryStatement(nid, '');
          openModal(`Monthly Statement — ${stmt.nursery.name} (${stmt.month})`, `
            <div class="bento-card mb-3" style="background:var(--bg-elevated);">
              <div>Owner: <strong>${escapeHtml(stmt.nursery.owner_name || '-')}</strong> • ${escapeHtml(stmt.nursery.location)}</div>
              <div class="mono-num text-brand mt-1">Total Spend (${stmt.month}): <strong>${formatINR(stmt.totalPurchaseSpend)}</strong> (${stmt.totalUnitsPurchased} units)</div>
            </div>
            <div class="data-table-wrap mb-3">
              <table class="data-table">
                <thead><tr><th>Date</th><th>Order</th><th>Item</th><th>Qty</th><th>Cost</th></tr></thead>
                <tbody>
                  ${stmt.lines.map((ln) => `
                    <tr>
                      <td class="mono-num text-xs">${escapeHtml(ln.date)}</td>
                      <td class="mono-num text-xs">${escapeHtml(ln.orderId)}</td>
                      <td class="text-xs">${escapeHtml(ln.itemName)}</td>
                      <td class="mono-num text-xs">${ln.qty}</td>
                      <td class="mono-num text-xs">${formatINR(ln.lineTotal)}</td>
                    </tr>
                  `).join('') || '<tr><td colspan="5" class="text-muted text-xs">No purchases recorded for this month.</td></tr>'}
                </tbody>
              </table>
            </div>
            <button type="button" class="btn btn-primary btn-sm no-print" onclick="window.print()">Print / Save PDF Statement</button>
          `);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    const plantListEl = mountEl.querySelector('#admPlantList');
    if (plantListEl) {
      bindPlantListEvents(plantListEl, cat);
    }

    mountEl.querySelector('#admPlantSearch')?.addEventListener('input', (e) => {
      plantSearch = e.target.value;
      if (plantListEl) {
        plantListEl.innerHTML = renderPlantCardsHtml(cat.products || []);
        bindPlantListEvents(plantListEl, cat);
      }
    });

    mountEl.querySelectorAll('[data-save-bnd]').forEach((b) => {
      b.addEventListener('click', async () => {
        const bid = b.getAttribute('data-save-bnd');
        const price = mountEl.querySelector(`[data-bnd-price="${bid}"]`)?.value;
        try {
          await gghApi.saveBundle({ id: bid, price: Number(price) });
          showToast('Bundle price updated!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  await refresh();
}

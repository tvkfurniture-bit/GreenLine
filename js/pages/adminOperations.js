/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — ADMIN ORDER BOARD, SOURCING & DISPATCH
 * File: frontend/js/pages/adminOperations.js
 * ============================================================================
 */

import { FRONTEND_CONFIG } from '../config.js';
import { appState } from '../state.js';
import { gghApi } from '../api.js';
import {
  escapeHtml,
  formatINR,
  buildWhatsAppUrl,
  buildShareableRouteUrl,
  compressImageFile,
  openModal,
  closeModal,
  showToast
} from '../utils.js';
import { renderPrintableQrCardHtml } from '../qr.js';

function renderTemplateText(stageKey, vars) {
  const templates = appState.adminOverview?.templates || [];
  const tpl = templates.find((t) => t.stage === stageKey && String(t.language).toUpperCase() === 'EN');
  let body = tpl ? tpl.body_template : '';
  if (!body) {
    if (stageKey === 'PAYMENT_REQUEST') {
      body = `Hi ${vars.name}! Total for Order ${vars.order_id} (${vars.plant}) is ₹${vars.price}. Delivery: ${vars.date}. Please pay UPI to ${vars.upi_id} and share UTR/screenshot.`;
    } else if (stageKey === 'DELIVERED_QR') {
      body = `Delivered! Your ${vars.plant} reached ${vars.complex}. Scan QR or open care guide: ${vars.care_url}`;
    } else {
      body = `Hi ${vars.name}, update on Order ${vars.order_id}: item is out of stock today. Would you like a fresh substitute or instant full UPI refund of ₹${vars.price}?`;
    }
  }
  Object.entries(vars).forEach(([k, v]) => {
    body = body.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
  });
  return body;
}

function openVerifyPaymentModal(row, onVerified) {
  const o = row.order;
  let proofImg = null;
  openModal(`Verify UPI Payment — ${o.id}`, `
    <div class="bento-card mb-4" style="background:var(--bg-elevated);padding:12px;">
      <div><strong>${escapeHtml(row.customer.name)}</strong> (${escapeHtml(row.customer.complex)} ${escapeHtml(row.customer.flat)})</div>
      <div class="mono-num text-brand mt-1" style="font-size:1.15rem;font-weight:700;">Expected: ${formatINR(o.amount_collected)}</div>
    </div>
    <form id="verifyPayForm" class="form-grid">
      <div class="form-group">
        <label class="form-label" for="vpUtr">UPI UTR / Reference Number</label>
        <input id="vpUtr" class="input" value="${escapeHtml(o.utr_ref)}" placeholder="e.g., 429108374612" />
      </div>
      <div class="form-group">
        <label class="form-label" for="vpAmount">Amount Collected (₹)</label>
        <input id="vpAmount" type="number" class="input" value="${Number(o.amount_collected)}" required />
      </div>
      <div class="form-group">
        <label class="form-label" for="vpProof">Or Attach UPI Screenshot (Private to Founder Drive)</label>
        <input id="vpProof" type="file" accept="image/*" class="input" />
        <small id="vpProofMeta" class="text-xs text-muted">Provide either UTR or screenshot</small>
      </div>
      <label class="checkbox-row">
        <input id="vpMoveSourcing" type="checkbox" checked />
        <span class="text-xs">Move directly to <strong>Sourcing</strong> list after verification</span>
      </label>
      <button type="submit" id="btnVerifyPaySubmit" class="btn btn-primary btn-block">
        Verify Payment &amp; Unlock Sourcing ✓
      </button>
    </form>
  `, (bodyEl) => {
    bodyEl.querySelector('#vpProof')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const meta = bodyEl.querySelector('#vpProofMeta');
      meta.textContent = 'Compressing screenshot...';
      try {
        proofImg = await compressImageFile(f, 1000, 0.72);
        meta.textContent = `Ready (${Math.round(proofImg.approxBytes / 1024)} KB)`;
      } catch (err) {
        meta.textContent = err.message;
      }
    });

    bodyEl.querySelector('#verifyPayForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = bodyEl.querySelector('#btnVerifyPaySubmit');
      btn.classList.add('is-loading');
      btn.disabled = true;
      try {
        await gghApi.verifyOrderPayment({
          orderId: o.id,
          utr_ref: bodyEl.querySelector('#vpUtr').value.trim(),
          amount_collected: Number(bodyEl.querySelector('#vpAmount').value),
          move_to_sourcing: bodyEl.querySelector('#vpMoveSourcing').checked,
          payment_proof_base64: proofImg ? proofImg.base64 : '',
          mime_type: proofImg ? proofImg.mimeType : ''
        });
        closeModal();
        showToast(`Order ${o.id} verified & unlocked for sourcing!`);
        onVerified();
      } catch (err) {
        showToast(err.message, 'error');
        btn.classList.remove('is-loading');
        btn.disabled = false;
      }
    });
  });
}

function openQrCardModal(row) {
  const firstItem = row.items[0];
  const plantId = firstItem?.item_type === 'Plant' ? firstItem.item_id : 'PLT-002';
  const prod = appState.products.find((p) => p.id === plantId);
  const careUrl = buildShareableRouteUrl(`care?plant=${encodeURIComponent(plantId)}&order=${encodeURIComponent(row.order.id)}`);

  openModal(`QR Care Card — ${row.order.id}`, `
    ${renderPrintableQrCardHtml({
      plantNameEn: firstItem ? firstItem.item_name : (prod?.name_en || 'Your Plant'),
      plantNameBn: prod?.name_bn || '',
      orderId: row.order.id,
      careUrl
    })}
    <div style="display:flex;gap:10px;justify-content:center;margin-top:16px;" class="no-print">
      <button type="button" id="btnPrintQrCard" class="btn btn-primary btn-sm">Print Card</button>
      <a href="${escapeHtml(careUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Preview Care Page</a>
    </div>
  `, (bodyEl) => {
    bodyEl.querySelector('#btnPrintQrCard')?.addEventListener('click', () => window.print());
  });
}

/**
 * 1. ADMIN 10-STAGE ORDER BOARD
 */
export async function renderAdminOrdersTab(mountEl) {
  mountEl.innerHTML = '<div class="skeleton-card"></div>';
  let filterGroup = 'ALL';

  async function refresh() {
    try {
      const board = await gghApi.getAdminOrdersBoard();
      if (appState.adminOverview) appState.adminOverview.ordersBoard = board;
      render(board);
    } catch (err) {
      mountEl.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
    }
  }

  function render(board) {
    const settings = appState.adminOverview?.settings || appState.settings;
    const groups = [
      { id: 'ALL', label: `All (${board.length})` },
      { id: 'PAY', label: 'Awaiting Payment' },
      { id: 'SOURCING', label: 'Verified / Sourcing' },
      { id: 'DISPATCH', label: 'Purchased / Out' },
      { id: 'DONE', label: 'Delivered / Closed' },
      { id: 'ISSUE', label: 'Sub / Refund / Replace' }
    ];

    const filtered = board.filter((r) => {
      const st = r.order.status;
      if (filterGroup === 'PAY') return ['New', 'Awaiting Payment', 'Payment Claimed'].includes(st);
      if (filterGroup === 'SOURCING') return ['Payment Verified', 'Sourcing'].includes(st);
      if (filterGroup === 'DISPATCH') return ['Purchased', 'Out for Delivery'].includes(st);
      if (filterGroup === 'DONE') return ['Delivered', 'Follow-up Active', 'Closed'].includes(st);
      if (filterGroup === 'ISSUE') return ['Substitute / Refund', 'Replacement', 'Cancelled'].includes(st);
      return true;
    });

    mountEl.innerHTML = `
      <div class="chip-scroll mb-5">
        ${groups.map((g) => `
          <button type="button" class="chip-btn ${filterGroup === g.id ? 'active' : ''}" data-ord-filter="${g.id}">
            ${escapeHtml(g.label)}
          </button>
        `).join('')}
      </div>

      ${filtered.length === 0 ? '<div class="bento-card text-muted">No orders in this filter.</div>' : `
        <div class="grid-2">
          ${filtered.map((row) => {
            const o = row.order;
            const c = row.customer;
            const itemNames = row.items.map((i) => `${i.qty}x ${i.item_name}`).join(', ') || 'No items';
            const isUrgent = o.status === 'Substitute / Refund';

            let primaryActionHtml = '';
            if (o.status === 'New') {
              primaryActionHtml = `<button type="button" class="btn btn-amber btn-sm" data-send-upi="${escapeHtml(o.id)}">Send UPI Details (WhatsApp)</button>`;
            } else if (['Awaiting Payment', 'Payment Claimed'].includes(o.status)) {
              primaryActionHtml = `<button type="button" class="btn btn-primary btn-sm" data-verify-pay="${escapeHtml(o.id)}">Verify UPI Payment ✓</button>`;
            } else if (['Out for Delivery', 'Delivered', 'Follow-up Active'].includes(o.status)) {
              primaryActionHtml = `<button type="button" class="btn btn-primary btn-sm" data-send-deliv-wa="${escapeHtml(o.id)}">Send Delivered + QR (WhatsApp)</button>`;
            }

            return `
              <article class="order-card ${isUrgent ? 'urgent-sla' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong class="mono-num">${escapeHtml(o.id)}</strong>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <span class="pill ${row.payFirstSatisfied ? 'pill-verified' : 'pill-amber'}">
                      ${row.payFirstSatisfied ? 'UPI Verified' : 'Pay-First Locked'}
                    </span>
                    <span class="pill ${FRONTEND_CONFIG.STATUS_BADGE_CLASS[o.status] || 'pill'}">${escapeHtml(o.status)}</span>
                  </div>
                </div>

                <div>
                  <strong>${escapeHtml(c.name)}</strong> • <a href="tel:+91${escapeHtml(c.phone)}" class="text-brand mono-num">${escapeHtml(c.phone)}</a>
                  <div class="text-xs text-muted">${escapeHtml(c.complex)} ${c.tower ? 'T-' + escapeHtml(c.tower) : ''} Flat ${escapeHtml(c.flat)} • Delivery: ${escapeHtml(o.delivery_date)} ${o.cutoff_applied ? '(Next-Day Cutoff)' : ''}</div>
                </div>

                <div class="bento-card" style="background:var(--bg-elevated);padding:10px 12px;">
                  <div class="text-sm" style="font-weight:600;">${escapeHtml(itemNames)}</div>
                  <div class="mono-num text-xs mt-1" style="display:flex;gap:12px;flex-wrap:wrap;">
                    <span>Collected: <strong>${formatINR(o.amount_collected)}</strong></span>
                    <span>Nursery: ${formatINR(o.nursery_cost_total)}</span>
                    <span>Toto: ${formatINR(o.driver_fare)}</span>
                    <span class="text-brand">Net Profit: <strong>${formatINR(o.net_profit)}</strong></span>
                  </div>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                  ${primaryActionHtml}
                  <button type="button" class="btn btn-outline btn-sm" data-qr-card="${escapeHtml(o.id)}">QR Card</button>
                  ${['Delivered', 'Follow-up Active', 'Closed'].includes(o.status) && !o.parent_order_id ? `
                    <button type="button" class="btn btn-ghost btn-sm" data-replacement="${escapeHtml(o.id)}">Replacement</button>
                  ` : ''}
                  <select class="select" style="min-height:36px;padding:4px 8px;font-size:0.75rem;flex:1;min-width:140px;" data-status-sel="${escapeHtml(o.id)}" aria-label="Change order status">
                    ${FRONTEND_CONFIG.ORDER_PIPELINE.map((st) => `
                      <option value="${escapeHtml(st)}" ${o.status === st ? 'selected' : ''}>${escapeHtml(st)}</option>
                    `).join('')}
                  </select>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `}
    `;

    mountEl.querySelectorAll('[data-ord-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        filterGroup = b.getAttribute('data-ord-filter');
        render(board);
      });
    });

    mountEl.querySelectorAll('[data-send-upi]').forEach((b) => {
      b.addEventListener('click', async () => {
        const oid = b.getAttribute('data-send-upi');
        const row = board.find((x) => x.order.id === oid);
        if (!row) return;
        const msg = renderTemplateText('PAYMENT_REQUEST', {
          name: row.customer.name,
          plant: row.items.map((i) => i.item_name).join(', '),
          complex: row.customer.complex,
          price: row.order.amount_collected,
          upi_id: settings.upi_id || '(Set UPI ID in Settings)',
          date: row.order.delivery_date,
          order_id: row.order.id
        });
        window.open(buildWhatsAppUrl(row.customer.phone, msg), '_blank', 'noopener');
        try {
          await gghApi.transitionOrderStatus({ orderId: oid, targetStatus: 'Awaiting Payment' });
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-verify-pay]').forEach((b) => {
      b.addEventListener('click', () => {
        const row = board.find((x) => x.order.id === b.getAttribute('data-verify-pay'));
        if (row) openVerifyPaymentModal(row, refresh);
      });
    });

    mountEl.querySelectorAll('[data-send-deliv-wa]').forEach((b) => {
      b.addEventListener('click', () => {
        const row = board.find((x) => x.order.id === b.getAttribute('data-send-deliv-wa'));
        if (!row) return;
        const firstPlant = row.items.find((i) => i.item_type === 'Plant')?.item_id || 'PLT-002';
        const careUrl = buildShareableRouteUrl(`care?plant=${encodeURIComponent(firstPlant)}&order=${encodeURIComponent(row.order.id)}`);
        const msg = renderTemplateText('DELIVERED_QR', {
          name: row.customer.name,
          plant: row.items.map((i) => i.item_name).join(', '),
          complex: row.customer.complex,
          order_id: row.order.id,
          care_url: careUrl
        });
        window.open(buildWhatsAppUrl(row.customer.phone, msg), '_blank', 'noopener');
      });
    });

    mountEl.querySelectorAll('[data-qr-card]').forEach((b) => {
      b.addEventListener('click', () => {
        const row = board.find((x) => x.order.id === b.getAttribute('data-qr-card'));
        if (row) openQrCardModal(row);
      });
    });

    mountEl.querySelectorAll('[data-replacement]').forEach((b) => {
      b.addEventListener('click', async () => {
        const oid = b.getAttribute('data-replacement');
        if (!window.confirm(`Create a Guarantee Replacement order linked to ${oid}? Replacement cost will deduct from ${oid}'s profit.`)) return;
        try {
          await gghApi.createReplacementOrder({ parentOrderId: oid });
          showToast('Replacement order created and unlocked for Sourcing.');
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-status-sel]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        const oid = sel.getAttribute('data-status-sel');
        try {
          await gghApi.transitionOrderStatus({ orderId: oid, targetStatus: sel.value });
          showToast(`Order ${oid} moved to ${sel.value}`);
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
          await refresh();
        }
      });
    });
  }

  await refresh();
}

/**
 * 2. EVENING NURSERY SOURCING LIST & COMPLEX-GROUPED TOTO DISPATCH
 */
export async function renderAdminSourcingAndDispatchTab(mountEl) {
  mountEl.innerHTML = '<div class="skeleton-card"></div>';

  async function refresh() {
    try {
      const [sourcingData, dispatchData] = await Promise.all([
        gghApi.getAdminSourcingList(),
        gghApi.getDispatchBoard()
      ]);
      render(sourcingData, dispatchData);
    } catch (err) {
      mountEl.innerHTML = `<div class="bento-card" style="border-color:var(--accent-red);">${escapeHtml(err.message)}</div>`;
    }
  }

  function render(sourcing, dispatch) {
    const lines = (sourcing.sourcingLines || []).filter((l) => l.orderItem.sourcing_status !== 'Bought');
    const nurseries = sourcing.nurseries || [];
    const groups = dispatch.complexGroups || {};
    const drivers = dispatch.drivers || [];

    mountEl.innerHTML = `
      <!-- PART A: NURSERY SOURCING LIST (RULE 1 VERIFIED ONLY) -->
      <div class="bento-card mb-6">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <div>
            <h3 style="margin:0;">Evening Nursery Sourcing List</h3>
            <span class="text-xs text-muted">Shows strictly Payment-Verified orders (Pay-First Rule 1). Enter actual cash paid to auto-compute profit.</span>
          </div>
          <span class="pill pill-verified mono-num">${lines.length} Items to Buy</span>
        </div>

        ${lines.length === 0 ? '<p class="text-sm text-muted mb-0">No verified pending items to source right now.</p>' : `
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${lines.map((l) => {
              const oi = l.orderItem;
              const pri = l.suggestedPrimary;
              const bkp = l.suggestedBackup;
              return `
                <div class="bento-card" style="background:var(--bg-elevated);padding:14px;">
                  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                    <div>
                      <strong>${oi.qty}x ${escapeHtml(oi.item_name)}</strong>
                      <span class="mono-num text-xs text-muted">(${escapeHtml(l.orderId)} • ${escapeHtml(l.complex)})</span>
                      ${l.bundleComponents.length ? `<div class="text-xs text-secondary">Bundle: ${l.bundleComponents.map(escapeHtml).join(', ')}</div>` : ''}
                    </div>
                    <span class="pill">Target Est: ${formatINR(l.targetCostEst)}</span>
                  </div>

                  <div class="text-xs text-muted mb-3">
                    ${pri
                      ? `Suggested: <strong class="text-brand">${escapeHtml(pri.nursery_name)}</strong> (${formatINR(pri.price)}, seen ${escapeHtml(pri.seen_date)})`
                      : 'No prior nursery sighting yet'}
                    ${bkp ? ` • Backup: <strong>${escapeHtml(bkp.nursery_name)}</strong> (${formatINR(bkp.price)})` : ''}
                  </div>

                  <div class="form-grid form-grid-2" style="gap:8px;align-items:center;">
                    <select class="select" data-src-nursery="${escapeHtml(oi.id)}">
                      <option value="">Pick nursery bought from...</option>
                      ${nurseries.map((n) => `
                        <option value="${escapeHtml(n.id)}" ${pri && pri.nursery_id === n.id ? 'selected' : ''}>
                          ${escapeHtml(n.name)} (${escapeHtml(n.location)})
                        </option>
                      `).join('')}
                    </select>
                    <div style="display:flex;gap:8px;">
                      <input type="number" min="0" class="input" data-src-cost="${escapeHtml(oi.id)}" value="${pri ? pri.price : (l.targetCostEst || '')}" placeholder="Actual ₹/unit" />
                      <button type="button" class="btn btn-primary btn-sm" data-src-buy="${escapeHtml(oi.id)}">Bought ✓</button>
                      <button type="button" class="btn btn-danger btn-sm" data-src-oos="${escapeHtml(oi.id)}">Out of Stock</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <!-- PART B: COMPLEX-GROUPED TOTO DISPATCH -->
      <div class="bento-card mb-6">
        <h3 class="mb-2">Complex-Grouped Toto Dispatch</h3>
        <p class="text-xs text-muted mb-4">Bundle multiple flats in the same apartment complex onto one Toto trip.</p>

        ${Object.keys(groups).length === 0 ? '<p class="text-sm text-muted">No purchased orders awaiting Toto dispatch.</p>' : `
          <div style="display:flex;flex-direction:column;gap:16px;">
            ${Object.entries(groups).map(([complexName, items]) => `
              <div class="bento-card" style="background:var(--bg-elevated);padding:14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <h4 style="margin:0;">${escapeHtml(complexName)} (${items.length} orders)</h4>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
                  ${items.map((it) => `
                    <label class="checkbox-row" style="justify-content:space-between;background:var(--bg-surface);padding:8px 12px;border-radius:10px;border:1px solid var(--border-subtle);">
                      <span style="display:flex;gap:10px;align-items:center;">
                        <input type="checkbox" class="dispatch-chk" data-complex="${escapeHtml(complexName)}" value="${escapeHtml(it.order.id)}" checked />
                        <span>
                          <strong class="mono-num text-sm">${escapeHtml(it.order.id)}</strong> — ${escapeHtml(it.customer.name)} (Flat ${escapeHtml(it.customer.flat)})
                        </span>
                      </span>
                      <span class="pill ${FRONTEND_CONFIG.STATUS_BADGE_CLASS[it.order.status] || 'pill'}">${escapeHtml(it.order.status)}</span>
                    </label>
                  `).join('')}
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                  <select class="select" style="flex:1;min-width:180px;" data-disp-driver="${escapeHtml(complexName)}">
                    <option value="">Select Toto driver...</option>
                    ${drivers.filter((d) => d.active).map((d) => `
                      <option value="${escapeHtml(d.id)}">${escapeHtml(d.name)} (${formatINR(d.per_delivery_rate)}/stop)</option>
                    `).join('')}
                  </select>
                  <input type="number" class="input" style="width:120px;" data-disp-fare="${escapeHtml(complexName)}" placeholder="Fare ₹" />
                  <button type="button" class="btn btn-primary btn-sm" data-disp-assign="${escapeHtml(complexName)}">
                    Assign Toto &amp; Dispatch →
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <!-- PART C: WEEKLY DRIVER PAYOUT SUMMARY -->
      <div class="bento-card">
        <h3 class="mb-3">Toto Drivers — 7-Day Payout &amp; Active Links</h3>
        <div class="grid-3">
          ${drivers.map((d) => `
            <div class="bento-card" style="background:var(--bg-elevated);padding:12px;">
              <strong>${escapeHtml(d.name)}</strong>
              <div class="text-xs text-muted">${escapeHtml(d.phone)} • ${formatINR(d.per_delivery_rate)}/delivery</div>
              <div class="mono-num text-brand mt-2" style="font-weight:700;">7-Day Earned: ${formatINR(d.weeklyPayout || 0)}</div>
              <button type="button" class="btn btn-outline btn-sm btn-block mt-2" data-copy-drv-link="${escapeHtml(d.access_token)}">
                Copy Driver Manifest Link
              </button>
            </div>
          `).join('') || '<p class="text-xs text-muted">Add Toto drivers in Settings.</p>'}
        </div>
      </div>
    `;

    mountEl.querySelectorAll('[data-src-buy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const oiId = btn.getAttribute('data-src-buy');
        const nurseryId = mountEl.querySelector(`[data-src-nursery="${oiId}"]`)?.value;
        const cost = mountEl.querySelector(`[data-src-cost="${oiId}"]`)?.value;
        btn.classList.add('is-loading');
        try {
          await gghApi.recordItemPurchase({ orderItemId: oiId, nurseryId, actualUnitCost: Number(cost) });
          showToast('Purchase recorded! Profit & nursery spend updated.');
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
          btn.classList.remove('is-loading');
        }
      });
    });

    mountEl.querySelectorAll('[data-src-oos]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const oiId = btn.getAttribute('data-src-oos');
        const nurseryId = mountEl.querySelector(`[data-src-nursery="${oiId}"]`)?.value || '';
        try {
          const res = await gghApi.markItemUnavailable({ orderItemId: oiId, nurseryId });
          openModal('10-Min SLA: Substitute or Refund', `
            <p class="text-sm">Order <strong>${escapeHtml(res.order.id)}</strong> moved to <strong>Substitute / Refund</strong>.</p>
            <h4 class="mt-3">Similar-Price Substitute Suggestions:</h4>
            <ul class="text-sm text-secondary" style="padding-left:18px;">
              ${(res.substitutes || []).map((s) => `<li>${escapeHtml(s.name_en)} (${formatINR(s.retail_price)}, Pet-Safe: ${escapeHtml(s.pet_safe)})</li>`).join('') || '<li>Check catalogue for options</li>'}
            </ul>
            <button type="button" id="btnAckSla" class="btn btn-primary btn-sm mt-3">OK, Go to Order Board</button>
          `, (bEl) => {
            bEl.querySelector('#btnAckSla')?.addEventListener('click', () => closeModal());
          });
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-disp-assign]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cplx = btn.getAttribute('data-disp-assign');
        const driverId = mountEl.querySelector(`[data-disp-driver="${cplx}"]`)?.value;
        const fare = mountEl.querySelector(`[data-disp-fare="${cplx}"]`)?.value;
        const orderIds = Array.from(mountEl.querySelectorAll(`.dispatch-chk[data-complex="${CSS.escape(cplx)}"]:checked`))
          .map((c) => c.value);
        try {
          await gghApi.assignDriverToOrders({ driverId, orderIds, farePerOrder: fare });
          showToast(`Assigned ${orderIds.length} stop(s) to Toto!`);
          await refresh();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    mountEl.querySelectorAll('[data-copy-drv-link]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = buildShareableRouteUrl(`driver?token=${encodeURIComponent(btn.getAttribute('data-copy-drv-link'))}`);
        await navigator.clipboard.writeText(url);
        showToast('Driver manifest link copied!');
      });
    });
  }

  await refresh();
}

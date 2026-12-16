/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — TOTO DRIVER DELIVERY MANIFEST PORTAL
 * File: frontend/js/pages/driverPortal.js
 * ============================================================================
 */

import { gghApi } from '../api.js';
import { escapeHtml, compressImageFile, showToast } from '../utils.js';

export async function renderDriverPortalPage(mountEl, queryParams = {}) {
  const token = String(queryParams.token || '').trim();

  if (!token) {
    mountEl.innerHTML = `
      <section class="section-pad">
        <div class="container" style="max-width:520px;">
          <div class="bento-card text-center">
            <span class="pill pill-danger mb-2">Access Link Required</span>
            <h2>Toto Driver Delivery Portal</h2>
            <p class="text-sm text-muted">Please open the private daily delivery link sent to you by Garia Green Hub.</p>
          </div>
        </div>
      </section>
    `;
    return;
  }

  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container" style="max-width:680px;">
        <div class="skeleton-card"></div>
      </div>
    </section>
  `;

  try {
    const data = await gghApi.getDriverManifest(token);
    const stops = data.stops || [];

    function renderManifest() {
      mountEl.innerHTML = `
        <section class="section-pad" style="padding-top:var(--space-6);">
          <div class="container" style="max-width:680px;">
            <div class="bento-card bento-card--glow mb-5">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <span class="eyebrow" style="margin-bottom:6px;">Toto Driver Manifest</span>
                  <h1 style="font-size:1.5rem;margin:0;">${escapeHtml(data.driverName)}</h1>
                </div>
                <span class="pill pill-verified mono-num">${stops.length} Active ${stops.length === 1 ? 'Stop' : 'Stops'}</span>
              </div>
            </div>

            ${stops.length === 0 ? `
              <div class="bento-card text-center" style="padding:var(--space-10);">
                <h3>All Stops Completed!</h3>
                <p class="text-sm text-muted mb-0">No pending deliveries assigned to you right now.</p>
              </div>
            ` : `
              <div style="display:flex;flex-direction:column;gap:16px;">
                ${stops.map((stop, idx) => `
                  <article class="order-card" data-stop-card="${escapeHtml(stop.deliveryId)}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <span class="pill pill-info mono-num">Stop #${idx + 1} • ${escapeHtml(stop.orderId)}</span>
                      <span class="pill ${stop.paymentStatusText.includes('COD') ? 'pill-amber' : 'pill-verified'}">
                        ${escapeHtml(stop.paymentStatusText)}
                      </span>
                    </div>

                    <div>
                      <h3 style="margin:0 0 4px;">${escapeHtml(stop.complex)}</h3>
                      <div class="text-lg" style="font-weight:700;">
                        ${stop.tower ? `Tower ${escapeHtml(stop.tower)}, ` : ''}Flat ${escapeHtml(stop.flat)}
                      </div>
                      <div class="text-sm text-secondary mt-1">
                        Resident: <strong>${escapeHtml(stop.customerName)}</strong>
                      </div>
                    </div>

                    <div class="bento-card" style="background:var(--bg-elevated);padding:10px 12px;">
                      <span class="kpi-label">Items in Bag</span>
                      <div class="text-sm" style="font-weight:600;">${escapeHtml(stop.itemsSummary)}</div>
                    </div>

                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                      <a href="tel:+91${escapeHtml(stop.customerPhone)}" class="btn btn-outline" style="flex:1;min-width:140px;">
                        Call ${escapeHtml(stop.customerPhone)}
                      </a>
                    </div>

                    <div class="form-group">
                      <label class="form-label" for="photo_${escapeHtml(stop.deliveryId)}">Delivery Photo (Doorstep Proof)</label>
                      <input
                        id="photo_${escapeHtml(stop.deliveryId)}"
                        type="file"
                        accept="image/*"
                        capture="environment"
                        class="input"
                        data-photo-input="${escapeHtml(stop.deliveryId)}"
                      />
                      <small class="text-xs text-muted" id="photoStatus_${escapeHtml(stop.deliveryId)}">Optional but recommended — auto-compressed for fast upload</small>
                    </div>

                    <button type="button" class="btn btn-primary btn-lg btn-block" data-deliver-btn="${escapeHtml(stop.deliveryId)}">
                      Mark Delivered ✓
                    </button>
                  </article>
                `).join('')}
              </div>
            `}
          </div>
        </section>
      `;

      const compressedMap = {};

      mountEl.querySelectorAll('[data-photo-input]').forEach((input) => {
        input.addEventListener('change', async () => {
          const did = input.getAttribute('data-photo-input');
          const statusEl = mountEl.querySelector(`#photoStatus_${did}`);
          const file = input.files && input.files[0];
          if (!file) return;
          if (statusEl) statusEl.textContent = 'Compressing photo...';
          try {
            const compressed = await compressImageFile(file, 960, 0.7);
            compressedMap[did] = compressed;
            if (statusEl) {
              statusEl.textContent = `Ready (${Math.round(compressed.approxBytes / 1024)} KB)`;
            }
          } catch (err) {
            if (statusEl) statusEl.textContent = err.message;
            showToast(err.message, 'error');
          }
        });
      });

      mountEl.querySelectorAll('[data-deliver-btn]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const did = btn.getAttribute('data-deliver-btn');
          const img = compressedMap[did] || null;
          btn.classList.add('is-loading');
          btn.disabled = true;

          try {
            await gghApi.driverMarkDelivered(token, {
              deliveryId: did,
              photo_base64: img ? img.base64 : '',
              mime_type: img ? img.mimeType : ''
            });
            showToast('Delivery marked complete!');
            const idx = stops.findIndex((s) => s.deliveryId === did);
            if (idx !== -1) stops.splice(idx, 1);
            renderManifest();
          } catch (err) {
            showToast(err.message || 'Could not update delivery.', 'error');
            btn.classList.remove('is-loading');
            btn.disabled = false;
          }
        });
      });
    }

    renderManifest();
  } catch (err) {
    mountEl.innerHTML = `
      <section class="section-pad">
        <div class="container" style="max-width:560px;">
          <div class="bento-card" style="border-color:var(--accent-red);">
            <h3>Driver Link Error</h3>
            <p class="text-sm text-secondary">${escapeHtml(err.message)}</p>
          </div>
        </div>
      </section>
    `;
  }
}

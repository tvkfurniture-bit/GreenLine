/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — FIELD HELPER NURSERY WALK PORTAL
 * File: frontend/js/pages/helperPortal.js
 * ============================================================================
 */

import { gghApi } from '../api.js';
import { escapeHtml, compressImageFile, showToast } from '../utils.js';

export async function renderHelperPortalPage(mountEl, queryParams = {}) {
  const token = String(queryParams.token || '').trim();

  if (!token) {
    mountEl.innerHTML = `
      <section class="section-pad">
        <div class="container" style="max-width:520px;">
          <div class="bento-card text-center">
            <span class="pill pill-amber mb-2">Private Helper Link Required</span>
            <h2>Nursery Walk &amp; Photo Capture</h2>
            <p class="text-sm text-muted">Open the private Field Helper link issued from the Admin Settings tab.</p>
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
    const ws = await gghApi.getHelperWorkspace(token);
    const nurseries = ws.nurseries || [];
    const products = ws.products || [];
    const availOpts = ws.availabilityOptions || ['Seen in stock', 'Check first', 'Reserve only', 'Not available'];

    let selectedNurseryId = nurseries[0]?.id || '';
    let selectedPlantId = '';
    let plantFilter = '';
    let selectedAvail = 'Seen in stock';
    let compressedImg = null;
    let loggedCount = 0;

    function renderWorkspace() {
      const matchingPlants = products.filter((p) => {
        if (!plantFilter) return true;
        const hay = `${p.name_en} ${p.name_bn} ${p.collection}`.toLowerCase();
        return hay.includes(plantFilter.toLowerCase());
      }).slice(0, 20);

      mountEl.innerHTML = `
        <section class="section-pad" style="padding-top:var(--space-6);">
          <div class="container" style="max-width:680px;">
            <div class="bento-card bento-card--glow mb-5">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <span class="eyebrow" style="margin-bottom:6px;">Field Helper Mode</span>
                  <h1 style="font-size:1.45rem;margin:0;">Welcome, ${escapeHtml(ws.helperName)}</h1>
                </div>
                <span class="pill pill-verified mono-num">${loggedCount} Logged This Walk</span>
              </div>
            </div>

            ${nurseries.length === 0 ? `
              <div class="bento-card text-center">
                <h3>No Active Nurseries Found</h3>
                <p class="text-sm text-muted mb-0">Ask the Founder to add partner nurseries in Admin → Nurseries first.</p>
              </div>
            ` : `
              <form id="helperSightingForm" class="bento-card form-grid">
                <div class="form-group">
                  <label class="form-label" for="hlpNursery">1. Select Nursery *</label>
                  <select id="hlpNursery" class="select" required>
                    ${nurseries.map((n) => `
                      <option value="${escapeHtml(n.id)}" ${n.id === selectedNurseryId ? 'selected' : ''}>
                        ${escapeHtml(n.name)} (${escapeHtml(n.location || n.type)})
                      </option>
                    `).join('')}
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label" for="hlpPlantSearch">2. Find Plant (Search EN / বাংলা)</label>
                  <input id="hlpPlantSearch" type="search" class="input" value="${escapeHtml(plantFilter)}" placeholder="Type plant name e.g. Areca, Monstera, Tulsi..." />
                </div>

                <div class="form-group">
                  <label class="form-label" for="hlpPlantSelect">Pick Plant *</label>
                  <select id="hlpPlantSelect" class="select" required>
                    <option value="">Choose from ${matchingPlants.length} matches...</option>
                    ${matchingPlants.map((p) => `
                      <option value="${escapeHtml(p.id)}" ${p.id === selectedPlantId ? 'selected' : ''}>
                        ${escapeHtml(p.name_en)} (${escapeHtml(p.name_bn)}) — ${escapeHtml(p.collection)}
                      </option>
                    `).join('')}
                  </select>
                </div>

                <div class="form-group">
                  <span class="form-label">3. Availability Status *</span>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;">
                    ${availOpts.map((opt) => `
                      <button type="button" class="chip-btn ${selectedAvail === opt ? 'active' : ''}" data-avail="${escapeHtml(opt)}">
                        ${escapeHtml(opt)}
                      </button>
                    `).join('')}
                  </div>
                </div>

                <div class="form-grid form-grid-2">
                  <div class="form-group">
                    <label class="form-label" for="hlpPrice">4. Nursery Price Seen (₹)</label>
                    <input id="hlpPrice" type="number" min="0" step="1" class="input" placeholder="e.g., 320" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="hlpSlot">Photo Type</label>
                    <select id="hlpSlot" class="select">
                      <option value="wide">Wide Plant Shot</option>
                      <option value="closeup">Leaf Close-Up</option>
                    </select>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="hlpPhoto">5. Capture / Upload Photo</label>
                  <input id="hlpPhoto" type="file" accept="image/*" capture="environment" class="input" />
                  <small id="hlpPhotoMeta" class="text-xs text-muted">
                    ${compressedImg ? `Compressed &amp; ready (${Math.round(compressedImg.approxBytes / 1024)} KB)` : 'Auto-compressed to ~100 KB for nursery-lane 4G'}
                  </small>
                </div>

                <button type="submit" id="btnLogSighting" class="btn btn-primary btn-lg btn-block">
                  Save Sighting to Everything Green →
                </button>
              </form>
            `}
          </div>
        </section>
      `;

      mountEl.querySelector('#hlpNursery')?.addEventListener('change', (e) => {
        selectedNurseryId = e.target.value;
      });

      mountEl.querySelector('#hlpPlantSearch')?.addEventListener('input', (e) => {
        plantFilter = e.target.value;
        renderWorkspace();
        const inp = mountEl.querySelector('#hlpPlantSearch');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(plantFilter.length, plantFilter.length);
        }
      });

      mountEl.querySelector('#hlpPlantSelect')?.addEventListener('change', (e) => {
        selectedPlantId = e.target.value;
      });

      mountEl.querySelectorAll('[data-avail]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedAvail = btn.getAttribute('data-avail');
          renderWorkspace();
        });
      });

      mountEl.querySelector('#hlpPhoto')?.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const meta = mountEl.querySelector('#hlpPhotoMeta');
        if (meta) meta.textContent = 'Compressing photo...';
        try {
          compressedImg = await compressImageFile(file, 1000, 0.72);
          if (meta) meta.textContent = `Ready (${Math.round(compressedImg.approxBytes / 1024)} KB)`;
        } catch (err) {
          compressedImg = null;
          if (meta) meta.textContent = err.message;
          showToast(err.message, 'error');
        }
      });

      mountEl.querySelector('#helperSightingForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = mountEl.querySelector('#btnLogSighting');
        const pid = mountEl.querySelector('#hlpPlantSelect').value;
        const nid = mountEl.querySelector('#hlpNursery').value;
        if (!pid || !nid) {
          showToast('Select both a nursery and a plant.', 'warn');
          return;
        }
        btn.classList.add('is-loading');
        btn.disabled = true;

        try {
          await gghApi.helperLogSighting(token, {
            nurseryId: nid,
            productId: pid,
            availability: selectedAvail,
            price: mountEl.querySelector('#hlpPrice').value,
            photo_slot: mountEl.querySelector('#hlpSlot').value,
            photo_base64: compressedImg ? compressedImg.base64 : '',
            mime_type: compressedImg ? compressedImg.mimeType : ''
          });
          loggedCount++;
          selectedPlantId = '';
          plantFilter = '';
          compressedImg = null;
          showToast('Sighting saved! Ready for next plant.');
          renderWorkspace();
        } catch (err) {
          showToast(err.message || 'Could not log sighting.', 'error');
          btn.classList.remove('is-loading');
          btn.disabled = false;
        }
      });
    }

    renderWorkspace();
  } catch (err) {
    mountEl.innerHTML = `
      <section class="section-pad">
        <div class="container" style="max-width:560px;">
          <div class="bento-card" style="border-color:var(--accent-red);">
            <h3>Helper Link Error</h3>
            <p class="text-sm text-secondary">${escapeHtml(err.message)}</p>
          </div>
        </div>
      </section>
    `;
  }
}

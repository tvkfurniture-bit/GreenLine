/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — BILINGUAL QR CARE PAGE
 * File: frontend/js/pages/care.js
 * ============================================================================
 */

import { appState } from '../state.js';
import { gghApi } from '../api.js';
import {
  escapeHtml,
  buildWhatsAppUrl,
  getSafeYouTubeEmbedUrl,
  showToast
} from '../utils.js';
import { renderBotanicalFallbackSvg } from '../illustrations.js';

export function renderCarePage(mountEl, queryParams = {}) {
  const plantId = String(queryParams.plant || '').trim();
  const orderId = String(queryParams.order || '').trim();

  // Log QR scan asynchronously without blocking care guide render (<3s mobile target)
  if (plantId) {
    gghApi.logQRScan({
      productId: plantId,
      orderId,
      userAgent: navigator.userAgent.slice(0, 120)
    }).catch(() => {
      // Non-fatal on care view
    });
  }

  const plant = appState.products.find((p) => p.id === plantId);

  if (!plant) {
    const waHelp = buildWhatsAppUrl(
      appState.settings.business_whatsapp,
      `Hi Garia Green Hub! I scanned a QR card${orderId ? ' for Order ' + orderId : ''} and need plant care help.`
    );
    mountEl.innerHTML = `
      <section class="section-pad">
        <div class="container" style="max-width:600px;">
          <div class="bento-card text-center">
            <span class="pill pill-info mb-2">GGH Plant Care</span>
            <h2>Care Guide Lookup</h2>
            <p class="text-sm text-muted">
              ${plantId
                ? `Plant code "${escapeHtml(plantId)}" could not be loaded right now.`
                : 'Select a plant from the catalogue to view its English & Bengali care guide.'}
            </p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
              <a href="${escapeHtml(waHelp)}" target="_blank" rel="noopener" class="btn btn-primary">WhatsApp Us</a>
              <a href="#catalogue" class="btn btn-outline">Browse Catalogue</a>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  let lang = 'BOTH'; // 'EN' | 'BN' | 'BOTH'
  const ytEmbed = getSafeYouTubeEmbedUrl(plant.video_url);
  const waMsg = `Hi Garia Green Hub! I scanned my QR Care Card for ${plant.name_en}${orderId ? ` (Order ${orderId})` : ''}. I have a quick care question:`;
  const waUrl = buildWhatsAppUrl(appState.settings.business_whatsapp, waMsg);

  function renderView() {
    mountEl.innerHTML = `
      <section class="section-pad" style="padding-top:var(--space-6);">
        <div class="container" style="max-width:740px;">
          <div class="bento-card bento-card--glow">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
              <span class="pill pill-verified">QR Care Card${orderId ? ' • ' + escapeHtml(orderId) : ''}</span>
              <div style="display:flex;gap:6px;" role="group" aria-label="Care language selector">
                <button type="button" class="chip-btn ${lang === 'BOTH' ? 'active' : ''}" data-lang="BOTH">EN + বাংলা</button>
                <button type="button" class="chip-btn ${lang === 'EN' ? 'active' : ''}" data-lang="EN">English</button>
                <button type="button" class="chip-btn ${lang === 'BN' ? 'active' : ''}" data-lang="BN">বাংলা</button>
              </div>
            </div>

            <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:16px;">
              <div style="width:96px;height:76px;border-radius:12px;overflow:hidden;border:1px solid var(--border-subtle);flex-shrink:0;">
                ${plant.photo_wide_url
                  ? `<img src="${escapeHtml(plant.photo_wide_url)}" alt="${escapeHtml(plant.name_en)}" style="width:100%;height:100%;object-fit:cover;" />`
                  : renderBotanicalFallbackSvg(plant.collection, plant.name_en)}
              </div>
              <div style="min-width:0;flex:1;">
                <h1 style="font-size:1.55rem;margin-bottom:4px;">${escapeHtml(plant.name_en)}</h1>
                <div class="plant-bn" style="font-size:1rem;margin-bottom:6px;">${escapeHtml(plant.name_bn)}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <span class="pill">${escapeHtml(plant.care_level)} Care</span>
                  ${plant.pet_safe === 'Yes'
                    ? '<span class="pill pill-verified">Pet-Safe: Yes</span>'
                    : plant.pet_safe === 'No'
                      ? '<span class="pill pill-danger">Keep Away from Pets</span>'
                      : '<span class="pill pill-amber">Pet-Safety Unverified</span>'}
                </div>
              </div>
            </div>

            <!-- Written Care Guide (EN & BN) -->
            ${(lang === 'EN' || lang === 'BOTH') ? `
              <div class="bento-card mb-3" style="background:var(--bg-elevated);padding:16px;">
                <span class="kpi-label" style="display:block;margin-bottom:6px;">Care Instructions (English)</span>
                <p class="text-sm mb-0" style="line-height:1.7;">${escapeHtml(plant.care_guide_en)}</p>
              </div>
            ` : ''}

            ${(lang === 'BN' || lang === 'BOTH') ? `
              <div class="bento-card mb-4" style="background:var(--bg-elevated);padding:16px;">
                <span class="kpi-label" style="display:block;margin-bottom:6px;">গাছের যত্ন (বাংলা গাইড)</span>
                <p class="text-sm mb-0" style="line-height:1.8;">${escapeHtml(plant.care_guide_bn)}</p>
              </div>
            ` : ''}

            <!-- 90-Second Founder Video -->
            ${ytEmbed ? `
              <div class="mb-4">
                <h4 class="mb-2">90-Second Care Video</h4>
                <div style="position:relative;padding-bottom:56.25%;height:0;border-radius:14px;overflow:hidden;border:1px solid var(--border-subtle);">
                  <iframe
                    src="${escapeHtml(ytEmbed)}"
                    title="${escapeHtml(plant.name_en)} care video"
                    style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                    loading="lazy"></iframe>
                </div>
              </div>
            ` : (plant.video_url ? `
              <div class="mb-4">
                <a href="${escapeHtml(plant.video_url)}" target="_blank" rel="noopener" class="btn btn-outline btn-block">
                  Watch 90-Second Care Video on YouTube →
                </a>
              </div>
            ` : '')}

            <!-- Guarantee Strip -->
            <div class="bento-card mb-4" style="background:var(--brand-soft);border-color:var(--border-strong);padding:12px 16px;">
              <strong class="text-xs text-brand" style="display:block;text-transform:uppercase;">Garia Green Hub Guarantee</strong>
              <span class="text-xs text-secondary">${escapeHtml(appState.settings.guarantee_window_text)}</span>
            </div>

            <!-- Three Required Conversion & Support Buttons (§7.4b) -->
            <div class="grid-3" style="gap:10px;">
              <a href="#services?book=PLANT_DOCTOR&plant=${encodeURIComponent(plant.id)}" class="btn btn-amber btn-block">
                Book Plant Doctor (₹99)
              </a>
              <a href="#services?book=NUTRIENTS_BOX&plant=${encodeURIComponent(plant.id)}" class="btn btn-primary btn-block">
                Nutrients Box (₹199/mo)
              </a>
              <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-block">
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>
    `;

    mountEl.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lang = btn.getAttribute('data-lang');
        renderView();
      });
    });
  }

  renderView();
}

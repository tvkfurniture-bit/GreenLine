/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — HOMEPAGE, ABOUT & LEGAL VIEWS
 * File: frontend/js/pages/home.js
 * ============================================================================
 */

import { isBackendConfigured } from '../config.js';
import { appState, addToCart } from '../state.js';
import { escapeHtml, formatINR, showToast } from '../utils.js';
import {
  renderHeroTelemetryIllustration,
  renderWorkflowDiagramSvg,
  renderQrLoopIllustrationSvg,
  renderBotanicalFallbackSvg
} from '../illustrations.js';

const COLLECTION_SUMMARIES = [
  { name: 'Starter', bn: 'সহজ ঘরোয়া গাছ', desc: 'Low-fuss indoor greenery for first-time apartment plant parents.' },
  { name: 'Air-Purifying', bn: 'তাজা বাতাসের গাছ', desc: 'Architectural foliage suited for bedrooms, hallways & living spaces.' },
  { name: 'Pet-Safe', bn: 'পোষ্য-নিরাপদ', desc: 'Strictly verified non-toxic plants safe around curious cats & dogs.' },
  { name: 'Medicinal & Wellness', bn: 'ভেষজ ও পুজোর গাছ', desc: 'Tulsi, Pudina, Curry Leaf & traditional aromatic balcony herbs.' },
  { name: 'Balcony & Outdoor', bn: 'বারান্দা ও রোদের গাছ', desc: 'Sun-loving blooms from Deshi Jaba & Mogra to Bougainvillea.' },
  { name: 'Indoor Flowering', bn: 'ঘরোয়া ফুলের গাছ', desc: 'Orchids, Anthurium, Peace Lily & bright windowsill colour.' },
  { name: 'Corporate Gifting', bn: 'অফিস ও কর্পোরেট গিফট', desc: 'Desk-ready ceramic planters with 10% bulk savings at 10+ units.' },
  { name: 'Subscription Heroes', bn: 'মাসিক যত্ন ও সার', desc: 'Organic Nutrients Box, potting mix, neem spray & planters.' }
];

export function renderHomePage(mountEl, { onOpenCart } = {}) {
  const s = appState.settings;
  const threshold = Number(s.free_delivery_threshold ?? 600);
  const fee = Number(s.delivery_fee ?? 79);
  const cutoff = s.cutoff_time || '16:00';
  const backendReady = isBackendConfigured();

  const bundlesHtml = appState.bundles.length > 0
    ? appState.bundles.map((b) => `
      <article class="plant-card">
        <div class="plant-media">
          ${b.photo_url
            ? `<img src="${escapeHtml(b.photo_url)}" alt="${escapeHtml(b.name_en)}" loading="lazy" />`
            : renderBotanicalFallbackSvg('Starter', b.name_en)}
          <div class="plant-media-badges">
            <span class="pill pill-info">Curated Kit</span>
            ${b.pet_safe_verified
              ? '<span class="pill pill-verified">Pet-Safe Verified</span>'
              : '<span class="pill pill-amber">Check Pet Flag</span>'}
          </div>
        </div>
        <div class="plant-body">
          <h3 class="plant-title">${escapeHtml(b.name_en)}</h3>
          <div class="plant-bn">${escapeHtml(b.name_bn)}</div>
          <p class="plant-benefit">${escapeHtml(b.description)}</p>
          <div class="plant-footer">
            <span class="price-tag">${formatINR(b.price)}</span>
            <button type="button" class="btn btn-primary btn-sm" data-add-bundle="${escapeHtml(b.id)}">
              + Add Kit
            </button>
          </div>
        </div>
      </article>
    `).join('')
    : `
      <div class="bento-card bento-span-2">
        <h4>Curated Bundles Ready Upon Backend Connection</h4>
        <p class="text-sm text-muted mb-0">
          ${backendReady
            ? (appState.bootstrapError ? escapeHtml(appState.bootstrapError) : 'Loading live bundles from Google Sheets...')
            : 'Configure your deployed Apps Script Web App URL in frontend/js/config.js to load live bundles and 100-plant pricing.'}
        </p>
      </div>
    `;

  mountEl.innerHTML = `
    <!-- 1. FUTURISTIC TELEMETRY HERO -->
    <section class="hero-section">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">
            <span class="pulse-dot" aria-hidden="true"></span>
            Kolkata 700084 • Garia • Patuli • EM Bypass
          </span>
          <h1>
            Fresh Nursery Plants Delivered to Your Flat
            <span class="hero-headline-accent">Same Evening by 7 PM</span>
          </h1>
          <p class="hero-lead">
            Zero-warehouse freshness. Browse our 100-plant catalogue, confirm via UPI before ${escapeHtml(cutoff)} IST, and our team hand-picks healthy plants straight from EM Bypass &amp; Patuli nurseries for doorstep Toto delivery with a bilingual QR Care Card.
          </p>

          <div class="hero-cta-row">
            <a href="#catalogue" class="btn btn-primary btn-lg">Browse 100-Plant Catalogue →</a>
            <a href="#services" class="btn btn-outline btn-lg">Care Services &amp; Balcony Makeovers</a>
          </div>

          <div class="hero-trust-row">
            <div class="kpi-card" style="padding:12px 14px;">
              <span class="kpi-label">Freshness Model</span>
              <strong class="text-sm">Zero Stock • Hand-Picked</strong>
            </div>
            <div class="kpi-card" style="padding:12px 14px;">
              <span class="kpi-label">Pet Safety</span>
              <strong class="text-sm">Explicitly Verified Per Plant</strong>
            </div>
            <div class="kpi-card" style="padding:12px 14px;">
              <span class="kpi-label">Toto Delivery</span>
              <strong class="text-sm">Free ≥ ${formatINR(threshold)} (else ${formatINR(fee)})</strong>
            </div>
          </div>
        </div>

        <div class="hero-visual-stage">
          ${renderHeroTelemetryIllustration(escapeHtml(cutoff))}
        </div>
      </div>
    </section>

    ${!backendReady ? `
      <section class="container mb-6">
        <div class="bento-card" style="border-color:var(--accent-amber);background:var(--accent-amber-soft);">
          <strong>Setup Notice:</strong> Backend Apps Script URL is not yet linked in <code>frontend/js/config.js</code>. Live catalogue, checkout, and admin tools activate immediately once connected—zero fake/simulated records are shown.
        </div>
      </section>
    ` : ''}

    <!-- 2. PROBLEM -> SOLUTION BENTO ARCHITECTURE -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Why Residents Switch to GGH</span>
          <h2>Built for South Kolkata High-Rise Living</h2>
          <p class="text-muted">No muddy car boots, no roadside guesswork, and no plants dying silently after week one.</p>
        </div>

        <div class="bento-grid">
          <div class="bento-card bento-span-2 bento-card--glow">
            <span class="pill pill-verified mb-2">Zero-Inventory Advantage</span>
            <h3>Hand-Picked After You Order — Never Sitting in a Dark Godown</h3>
            <p class="text-secondary text-sm mb-0">
              Every order is verified via UPI first, then sourced fresh that afternoon from our partner nursery cluster along EM Bypass and Patuli. If a nursery batch looks tired, we check our backup nursery or offer an instant swap/refund within 10 minutes.
            </p>
          </div>

          <div class="bento-card">
            <span class="pill pill-verified mb-2">Customer Safety</span>
            <h4>Verified Pet-Safe Flags</h4>
            <p class="text-sm text-muted mb-0">
              We never guess pet safety. Plants like Peace Lily &amp; Snake Plant are clearly flagged <strong>No</strong> for pets, while Areca Palm &amp; Spider Plant are explicitly verified <strong>Yes</strong>.
            </p>
          </div>

          <div class="bento-card">
            <span class="pill pill-amber mb-2">Biodegradable &amp; Clean</span>
            <h4>Flat-Door Toto Delivery</h4>
            <p class="text-sm text-muted mb-0">
              Dedicated local Toto riders deliver directly to Sugam Habitat, Southwinds, Sherwood Estate, Acropolis &amp; Urbana by 7 PM.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. 3-STEP HOW IT WORKS VISUAL FLOW -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header centered">
          <span class="eyebrow">Simple WhatsApp + UPI Flow</span>
          <h2>From Phone Screen to Your Living Room in Hours</h2>
        </div>
        <div class="bento-card" style="padding:var(--space-4);">
          ${renderWorkflowDiagramSvg()}
        </div>
      </div>
    </section>

    <!-- 4. FEATURED CURATED BUNDLES -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;max-width:100%;">
          <div>
            <span class="eyebrow">Starter &amp; Gift Kits</span>
            <h2>Curated Bundles Ready for Same-Evening Dispatch</h2>
          </div>
          <a href="#catalogue" class="btn btn-outline">Explore All 100 Plants →</a>
        </div>
        <div class="grid-4">
          ${bundlesHtml}
        </div>
      </div>
    </section>

    <!-- 5. 10 COLLECTIONS BENTO EXPLORER -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">10 Curated Collections</span>
          <h2>Browse by Light, Room, Pet Safety, or Occasion</h2>
        </div>
        <div class="grid-4">
          ${COLLECTION_SUMMARIES.map((col) => `
            <a href="#catalogue?collection=${encodeURIComponent(col.name)}" class="bento-card" style="display:flex;flex-direction:column;gap:8px;">
              <span class="plant-bn">${escapeHtml(col.bn)}</span>
              <h3 style="margin:0;font-size:1.08rem;">${escapeHtml(col.name)}</h3>
              <p class="text-sm text-muted" style="margin:0;flex:1;">${escapeHtml(col.desc)}</p>
              <span class="text-brand text-xs" style="font-weight:700;">View Collection →</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- 6. QR CARE LOOP & RETENTION STORYTELLING SPLIT -->
    <section class="section-pad">
      <div class="container story-split">
        <div>
          <span class="eyebrow">Post-Delivery Intelligence</span>
          <h2>Every Plant Includes a Bilingual QR Care Card &amp; Day 1–60 Check-Ins</h2>
          <p class="text-secondary">
            Scan the physical QR card tucked into your pot to open a fast English &amp; বাংলা care guide, watch our 90-second care video, and unlock ongoing support so your plants stay thriving through Kolkata summers and monsoons.
          </p>
          <div class="grid-2 mt-4">
            <div class="kpi-card">
              <span class="kpi-label">Plant Doctor Call</span>
              <strong class="kpi-value">₹99</strong>
              <span class="kpi-sub">1-on-1 WhatsApp diagnosis</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Monthly Nutrients</span>
              <strong class="kpi-value">₹199<span class="text-xs">/mo</span></strong>
              <span class="kpi-sub">Organic compost + neem mix</span>
            </div>
          </div>
          <div class="mt-4">
            <a href="#services" class="btn btn-primary">Explore All Care Services &amp; Balcony Makeovers →</a>
          </div>
        </div>

        <div class="story-media">
          ${renderQrLoopIllustrationSvg()}
        </div>
      </div>
    </section>

    <!-- 7. HONEST FEEDBACK PLACEHOLDER SECTION (ZERO FAKE REVIEWS) -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header centered">
          <span class="eyebrow">Resident Feedback</span>
          <h2>Community Reviews from South Kolkata Complexes</h2>
          <p class="text-muted">We publish only verified feedback submitted by real customers after delivery—never fabricated testimonials.</p>
        </div>
        <div class="grid-3">
          ${['Sugam Habitat / Southwinds', 'Sherwood Estate / Acropolis', 'Urbana Residences'].map((loc) => `
            <div class="bento-card" style="border-style:dashed;">
              <span class="pill mb-2">Verified Review Placeholder</span>
              <p class="text-sm text-muted">
                Verified resident reviews and before/after balcony stories from <strong>${escapeHtml(loc)}</strong> will be published here as completed orders gather authentic Day-7 feedback.
              </p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- 8. FAQS -->
    <section class="section-pad" id="faqs">
      <div class="container" style="max-width:860px;">
        <div class="section-header centered">
          <span class="eyebrow">Frequently Asked Questions</span>
          <h2>Clear Policies Before You Order</h2>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;">
          <details class="faq-item" open>
            <summary>How does same-evening delivery and the ${escapeHtml(cutoff)} cut-off work?</summary>
            <p class="text-sm text-secondary mb-0">
              Orders confirmed via UPI before <strong>${escapeHtml(cutoff)} IST</strong> are hand-picked from our partner nurseries and delivered by Toto the same evening (typically by 7:00 PM). Orders verified after ${escapeHtml(cutoff)} IST are automatically scheduled for the next delivery evening.
            </p>
          </details>

          <details class="faq-item">
            <summary>Why do I pay via UPI before the plant is purchased?</summary>
            <p class="text-sm text-secondary mb-0">
              We operate strictly zero-inventory so plants never sit stressed in storage. Upfront UPI confirmation lets us buy your exact plant fresh in cash from the nursery the same afternoon. If a plant is unavailable, we offer a fresh substitute or instant full UPI refund within 10 minutes.
            </p>
          </details>

          <details class="faq-item">
            <summary>What are the delivery charges?</summary>
            <p class="text-sm text-secondary mb-0">
              Orders of <strong>${formatINR(threshold)} or above</strong> qualify for free Toto delivery across our 700084 complexes. Orders below ${formatINR(threshold)} carry a flat <strong>${formatINR(fee)}</strong> delivery fee.
            </p>
          </details>

          <details class="faq-item">
            <summary>What is covered under your Plant Guarantee?</summary>
            <p class="text-sm text-secondary mb-0">
              ${escapeHtml(s.guarantee_window_text)}. Simply reply on WhatsApp with a photo and your Order ID.
            </p>
          </details>
        </div>
      </div>
    </section>

    <!-- 9. FINAL CONVERSION CTA -->
    <section class="section-pad">
      <div class="container">
        <div class="bento-card bento-card--dark text-center" style="padding:var(--space-10) var(--space-6);">
          <h2 style="color:#FFFFFF;">Ready to Green Your Flat Tonight?</h2>
          <p style="color:#A7F3D0;max-width:54ch;margin:0 auto var(--space-6);">
            Pick from 100 apartment-tested indoor, balcony, and verified pet-safe plants—or schedule a ₹3,999 Balcony Makeover site visit.
          </p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
            <a href="#catalogue" class="btn btn-amber btn-lg">Order Plants Now →</a>
            <a href="#corporate" class="btn btn-outline btn-lg" style="background:rgba(255,255,255,0.08);color:#fff;border-color:rgba(255,255,255,0.3);">Corporate Desk Boxes</a>
          </div>
        </div>
      </div>
    </section>
  `;

  // Wire Bundle Quick-Add Buttons
  mountEl.querySelectorAll('[data-add-bundle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-add-bundle');
      const b = appState.bundles.find((x) => x.id === id);
      if (!b) return;
      addToCart({
        itemType: 'Bundle',
        itemId: b.id,
        name: b.name_en,
        price: b.price,
        rareFlag: false,
        qty: 1
      });
      showToast(`${b.name_en} added to your bag.`);
      if (typeof onOpenCart === 'function') onOpenCart();
    });
  });
}

export function renderAboutPage(mountEl) {
  const s = appState.settings;
  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container" style="max-width:920px;">
        <span class="eyebrow">About Garia Green Hub</span>
        <h1>Zero-Inventory, Fresh-Picked Greenery for South Kolkata (700084)</h1>
        <p class="text-lg text-secondary">
          Garia Green Hub was designed specifically for residents of Garia, Patuli, and the EM Bypass corridor—including ${(s.serviceable_complexes || []).map(escapeHtml).join(', ')}.
        </p>

        <div class="grid-2 mt-6">
          <div class="bento-card">
            <h3>1. Why Zero Inventory?</h3>
            <p class="text-sm text-muted mb-0">
              Traditional plant shops keep stock sitting indoors under weak light. We verify your order first, then walk into local partner nurseries the same afternoon to select the healthiest specimen available.
            </p>
          </div>
          <div class="bento-card">
            <h3>2. Dedicated Toto Fleet</h3>
            <p class="text-sm text-muted mb-0">
              By grouping evening deliveries by apartment complex and partnering with local Toto drivers paid per trip, your plants arrive upright in biodegradable bags without cab surge fees.
            </p>
          </div>
        </div>

        <div class="bento-card mt-6">
          <h3>Our 3-Step Guarantee &amp; Cut-Off Policy</h3>
          <ul style="padding-left:20px;color:var(--text-secondary);line-height:1.8;">
            <li>Same-evening delivery cut-off: <strong>${escapeHtml(s.cutoff_time || '16:00')} IST</strong> (${escapeHtml(s.delivery_window_label)}).</li>
            <li>Free delivery at <strong>${formatINR(s.free_delivery_threshold)}</strong> and above; flat <strong>${formatINR(s.delivery_fee)}</strong> below threshold.</li>
            <li>Guarantee: <strong>${escapeHtml(s.guarantee_window_text)}</strong>.</li>
          </ul>
          <a href="#catalogue" class="btn btn-primary mt-3">Browse Catalogue →</a>
        </div>
      </div>
    </section>
  `;
}

export function renderLegalPage(mountEl) {
  const s = appState.settings;
  mountEl.innerHTML = `
    <section class="section-pad">
      <div class="container" style="max-width:860px;">
        <span class="eyebrow">Privacy &amp; Policies</span>
        <h1>Privacy Policy (DPDP Act 2023) &amp; Service Terms</h1>

        <div class="bento-card mb-4" id="privacy">
          <h3>Privacy &amp; Personal Data Protection</h3>
          <p class="text-sm text-secondary">
            Garia Green Hub collects only the minimum personal data needed to fulfil your plant order or care service: your name, 10-digit mobile/WhatsApp number, apartment complex, tower/flat number, and explicit WhatsApp communication consent.
          </p>
          <ul class="text-sm text-secondary" style="padding-left:20px;line-height:1.75;">
            <li><strong>Purpose Limitation:</strong> Used solely for UPI payment coordination, Toto doorstep delivery, QR Care Card engagement tracking, and requested Day 1–60 plant care follow-ups.</li>
            <li><strong>Delivery Partner Isolation:</strong> Toto drivers receive only today's active stop details (name, flat, phone) through expiring private links and cannot view your order history or other customers.</li>
            <li><strong>Zero Third-Party Ad Sharing:</strong> We never sell or publish customer phone numbers or flat addresses.</li>
            <li><strong>Opt-Out / Deletion:</strong> Message us on WhatsApp anytime to withdraw follow-up consent or request record removal in accordance with India's Digital Personal Data Protection Act, 2023.</li>
          </ul>
        </div>

        <div class="bento-card" id="terms">
          <h3>Order, Payment, Refund &amp; Guarantee Terms</h3>
          <ul class="text-sm text-secondary" style="padding-left:20px;line-height:1.75;">
            <li><strong>Pay-First Policy:</strong> Standard orders are UPI-upfront. Sourcing begins only after payment verification.</li>
            <li><strong>Out-of-Stock Protection:</strong> If a verified item is unavailable or fails our nursery quality check, we contact you within 10 minutes to offer an equal-value substitute or an immediate full UPI refund.</li>
            <li><strong>Plant Guarantee:</strong> ${escapeHtml(s.guarantee_window_text)}</li>
            <li><strong>Pet-Safety Disclosure:</strong> Only plants marked <em>Pet-Safe: Yes</em> are verified non-toxic for cats/dogs. Always keep <em>No</em> or <em>Unverified</em> plants out of reach of pets.</li>
          </ul>
        </div>
      </div>
    </section>
  `;
}

/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — EDITORIAL HOMEPAGE, ABOUT & POLICIES
 * File: frontend/js/pages/home.js
 * Visual Identity: "Editorial Bio-Luxe & Tactile Botanical"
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

const COLLECTION_STORIES = [
  { name: 'Starter', bn: 'সহজ ঘরোয়া গাছ', desc: 'Resilient green companions that forgive missed waterings and brighten study desks.' },
  { name: 'Air-Purifying', bn: 'তাজা বাতাসের গাছ', desc: 'Broad-leaf foliage tested for living-room airiness and bedroom peace.' },
  { name: 'Pet-Safe', bn: 'পোষ্য-নিরাপদ গাছ', desc: 'Strictly non-toxic fronds verified safe around curious cats and playful dogs.' },
  { name: 'Medicinal & Wellness', bn: 'ভেষজ ও পুজোর গাছ', desc: 'Fresh fragrant Tulsi, garden mint, and curry leaves for morning tea and daily pujo.' },
  { name: 'Balcony & Outdoor', bn: 'বারান্দা ও রোদের ফুল', desc: 'Sun-drenched blooms from Deshi Jaba and Mogra to hot-afternoon Bougainvillea.' },
  { name: 'Indoor Flowering', bn: 'ঘরোয়া রঙিন ফুল', desc: 'Exotic Anthuriums, Peace Lilies, and Orchids that bloom in AC rooms.' },
  { name: 'Corporate Gifting', bn: 'কর্পোরেট ডেস্ক গিফট', desc: 'Clean ceramic desk planters with custom cards; 10% bulk savings at 10+ boxes.' },
  { name: 'Subscription Heroes', bn: 'মাসিক যত্ন ও সার', desc: 'Pre-measured organic nutrients, enriched aroid potting mix, and terracotta planters.' }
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
            <span class="pill pill-info">Curated Set</span>
            ${b.pet_safe_verified
              ? '<span class="pill pill-verified">Pet-Safe: Yes</span>'
              : '<span class="pill pill-terracotta">Check Pet Flag</span>'}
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
      <div class="bento-card bento-span-2 text-center" style="padding:var(--space-6);">
        <h4>Loading Curated Living Plant Kits...</h4>
        <p class="text-sm text-muted mb-0">
          ${backendReady
            ? (appState.bootstrapError ? escapeHtml(appState.bootstrapError) : 'Connecting with Google Sheets...')
            : 'Configure your deployed Apps Script URL in js/config.js to load live pricing.'}
        </p>
      </div>
    `;

  mountEl.innerHTML = `
    <!-- 1. EDITORIAL HERO SECTION -->
    <section class="hero-section">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">
            <span class="pulse-dot" aria-hidden="true"></span>
            Kolkata 700084 • Garia • Patuli • EM Bypass
          </span>
          <h1>
            Fresh Plants Hand-Picked for Your Flat,
            <span class="hero-headline-accent">Delivered Tonight by 7 PM</span>
          </h1>
          <p class="hero-lead">
            Skip the hot nursery lanes and muddy car boots. Choose healthy indoor, balcony, and pet-safe plants online. When confirmed via UPI before ${escapeHtml(cutoff)} IST, our team hand-picks your plant from EM Bypass partner nurseries that afternoon and sends it to your flat door by Toto with a bilingual QR Care Card.
          </p>

          <div class="hero-cta-row">
            <a href="#catalogue" class="btn btn-primary btn-lg">Browse 100-Plant Catalogue →</a>
            <a href="#services" class="btn btn-outline btn-lg">Balcony Makeovers &amp; Care</a>
          </div>

          <div class="hero-trust-row">
            <div class="kpi-card">
              <span class="kpi-label">Freshness Rule</span>
              <strong class="text-xs" style="color:var(--text-primary);font-weight:700;">Zero Godown Stock</strong>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Pet Assurance</span>
              <strong class="text-xs" style="color:var(--text-primary);font-weight:700;">ASPCA Verified Flags</strong>
            </div>
            <div class="kpi-card" style="grid-column: span 2;">
              <span class="kpi-label">Toto Doorstep Delivery</span>
              <strong class="text-xs" style="color:var(--text-primary);font-weight:700;">Free ≥ ${formatINR(threshold)} (else flat ${formatINR(fee)})</strong>
            </div>
          </div>
        </div>

        <div class="hero-visual-stage">
          ${renderHeroTelemetryIllustration(escapeHtml(cutoff))}
        </div>
      </div>
    </section>

    <!-- 2. HUMAN RESIDENT STORYTELLING (Why Zero Inventory Matters) -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Built for South Kolkata Apartment Living</span>
          <h2>Plants That Actually Survive Apartment Life</h2>
          <p class="text-muted">High-rise flats have unique sunlight, strong monsoon moisture, and dry AC drafts. Here is how Garia Green Hub protects your plants from day one.</p>
        </div>

        <div class="bento-grid">
          <div class="bento-card bento-span-2 bento-card--glow">
            <span class="pill pill-verified mb-2">Zero-Warehouse Freshness</span>
            <h3>Bought Fresh in Cash Only After You Order — Never Stressed in Storage</h3>
            <p class="text-secondary text-sm mb-0">
              Traditional plant shops store potted plants in dark godowns for weeks, watering them irregularly. Garia Green Hub holds zero inventory: we walk into our partner nursery cluster along the EM Bypass each afternoon, examine foliage and root health under natural sun, and deliver that exact plant to your doorstep within hours.
            </p>
          </div>

          <div class="bento-card">
            <span class="pill pill-terracotta mb-2">Pet Peace of Mind</span>
            <h4>Strictly Verified Pet-Safe</h4>
            <p class="text-sm text-muted mb-0">
              We never guess pet safety. Plants toxic to cats or dogs (like Peace Lily or Snake Plant) are explicitly marked <strong>No</strong>, while verified non-toxic plants (like Areca Palm, Boston Fern, Spider Plant) are clearly marked <strong>Yes</strong>.
            </p>
          </div>

          <div class="bento-card">
            <span class="pill pill-info mb-2">Doorstep Toto Fleet</span>
            <h4>Dedicated Gate-to-Flat Delivery</h4>
            <p class="text-sm text-muted mb-0">
              Our dedicated Toto drivers deliver upright in breathable bags directly to Sugam Habitat, Southwinds, Sherwood Estate, Acropolis, and Urbana by 7 PM.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. CONNECTED 3-STEP JOURNEY -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header centered">
          <span class="eyebrow">Simple WhatsApp + UPI Coordination</span>
          <h2>From Your Phone to Your Living Room in Hours</h2>
        </div>
        <div class="bento-card" style="padding:var(--space-3) var(--space-4);">
          ${renderWorkflowDiagramSvg()}
        </div>
      </div>
    </section>

    <!-- 4. FEATURED CURATED KITS -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px;max-width:100%;">
          <div>
            <span class="eyebrow">Starter &amp; Living Gift Sets</span>
            <h2>Curated Kits Ready for Evening Dispatch</h2>
          </div>
          <a href="#catalogue" class="btn btn-outline btn-sm">Explore All 100 Plants →</a>
        </div>
        <div class="grid-4">
          ${bundlesHtml}
        </div>
      </div>
    </section>

    <!-- 5. 10 COLLECTIONS EXPLORER -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Curated for Every Corner</span>
          <h2>Explore 10 Hand-Picked Collections</h2>
          <p class="text-muted">Whether your balcony faces hot western sun or your living room receives only gentle filtered light.</p>
        </div>
        <div class="grid-4">
          ${COLLECTION_STORIES.map((col) => `
            <a href="#catalogue?collection=${encodeURIComponent(col.name)}" class="bento-card" style="display:flex;flex-direction:column;gap:8px;">
              <span class="plant-bn">${escapeHtml(col.bn)}</span>
              <h3 style="margin:0;font-size:1.05rem;">${escapeHtml(col.name)}</h3>
              <p class="text-sm text-muted" style="margin:0;flex:1 1 auto;line-height:1.45;">${escapeHtml(col.desc)}</p>
              <span class="text-terracotta text-xs" style="font-weight:700;">Explore Collection →</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- 6. QR CARE & RETENTION LOOP -->
    <section class="section-pad">
      <div class="container story-split">
        <div>
          <span class="eyebrow">Post-Delivery Guidance</span>
          <h2>Every Plant Includes a QR Care Card &amp; Day 1–60 Check-Ins</h2>
          <p class="text-secondary text-sm" style="line-height:1.7;">
            We don't vanish after delivery. Scan the physical jute tag tucked into your planter to open an instant English and বাংলা care guide, watch our 90-second founder care video, and receive WhatsApp check-ins on Day 1, 7, 15, and 30 so your plants flourish through Kolkata summers and monsoons.
          </p>
          <div class="grid-2 mt-4">
            <div class="kpi-card">
              <span class="kpi-label">Plant Doctor Call</span>
              <div class="kpi-value text-terracotta">₹99</div>
              <span class="kpi-sub">1-on-1 WhatsApp diagnosis</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Monthly Nutrients</span>
              <div class="kpi-value text-brand">₹199<span class="text-xs" style="font-weight:400;">/mo</span></div>
              <span class="kpi-sub">Organic compost + neem blend</span>
            </div>
          </div>
          <div class="mt-4">
            <a href="#services" class="btn btn-primary">Care Subscriptions &amp; Balcony Makeovers →</a>
          </div>
        </div>

        <div class="story-media">
          ${renderQrLoopIllustrationSvg()}
        </div>
      </div>
    </section>

    <!-- 7. HONEST RESIDENT REVIEWS (Zero Fake Testimonials) -->
    <section class="section-pad">
      <div class="container">
        <div class="section-header centered">
          <span class="eyebrow">Real Resident Feedback</span>
          <h2>Stories from South Kolkata High-Rises</h2>
          <p class="text-muted">We publish only verified resident reviews gathered after real deliveries—never fabricated testimonials.</p>
        </div>
        <div class="grid-3">
          ${[
            { loc: 'Sugam Habitat / Southwinds', note: 'Verified resident reviews and balcony photographs from Sugam Habitat & Southwinds will appear here as ongoing Day-7 check-ins complete.' },
            { loc: 'Sherwood Estate / Acropolis', note: 'Authentic plant care and repotting experiences from Sherwood Estate & Acropolis corridor residents will be published here.' },
            { loc: 'Urbana Residences', note: 'Verified Balcony Makeover before/after stories and large-specimen plant reviews from Urbana will be showcased here.' }
          ].map((item) => `
            <div class="bento-card" style="border-style:dashed;background:var(--bg-elevated);">
              <span class="pill pill-info mb-2">${escapeHtml(item.loc)}</span>
              <p class="text-xs text-muted mb-0" style="line-height:1.6;">${escapeHtml(item.note)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- 8. FREQUENTLY ASKED QUESTIONS -->
    <section class="section-pad" id="faqs">
      <div class="container" style="max-width:820px;">
        <div class="section-header centered">
          <span class="eyebrow">Clear &amp; Transparent Policies</span>
          <h2>Everything You Need to Know Before Ordering</h2>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          <details class="faq-item" open>
            <summary>How does same-evening Toto delivery and the ${escapeHtml(cutoff)} cut-off work?</summary>
            <p class="text-sm text-secondary mb-0 mt-2">
              Orders confirmed via UPI before <strong>${escapeHtml(cutoff)} IST</strong> are hand-picked from our EM Bypass partner nurseries that afternoon and delivered by Toto to your flat door by 7:00 PM. Orders verified after ${escapeHtml(cutoff)} IST schedule automatically for tomorrow evening.
            </p>
          </details>

          <details class="faq-item">
            <summary>Why do I pay via UPI before you buy the plant?</summary>
            <p class="text-sm text-secondary mb-0 mt-2">
              Zero inventory is our quality guarantee: plants never sit in a warehouse. Upfront UPI confirmation allows us to buy your exact plant fresh in cash from the nursery. If a plant fails our afternoon freshness inspection, we contact you within 10 minutes with a fresh substitute or an immediate full UPI refund.
            </p>
          </details>

          <details class="faq-item">
            <summary>What are your delivery charges?</summary>
            <p class="text-sm text-secondary mb-0 mt-2">
              Orders of <strong>${formatINR(threshold)} or above</strong> qualify for <strong>FREE Toto delivery</strong> across our 700084 apartment complexes. Orders below ${formatINR(threshold)} carry a flat <strong>${formatINR(fee)}</strong> delivery fee.
            </p>
          </details>

          <details class="faq-item">
            <summary>What is your 7-Day Plant Guarantee?</summary>
            <p class="text-sm text-secondary mb-0 mt-2">
              ${escapeHtml(s.guarantee_window_text)}. Simply send a photo on WhatsApp with your Order ID and we coordinate an immediate free replacement.
            </p>
          </details>
        </div>
      </div>
    </section>

    <!-- 9. FINAL CONVERSION BANNER -->
    <section class="section-pad">
      <div class="container">
        <div class="bento-card bento-card--dark text-center" style="padding:var(--space-8) var(--space-4);">
          <h2 style="color:#FFFFFF;margin-bottom:var(--space-2);">Ready to Bring Nature into Your Flat Tonight?</h2>
          <p style="color:#D4F4E4;max-width:52ch;margin:0 auto var(--space-6);font-size:var(--text-sm);">
            Browse 100 weather-tested indoor and balcony plants—or schedule a free 15-minute Balcony Makeover site visit.
          </p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
            <a href="#catalogue" class="btn btn-terracotta btn-lg">Browse Catalogue &amp; Order →</a>
            <a href="#corporate" class="btn btn-outline btn-lg" style="background:rgba(255,255,255,0.08);color:#fff;border-color:rgba(255,255,255,0.25);">Corporate Desk Gifting</a>
          </div>
        </div>
      </div>
    </section>
  `;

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
      <div class="container" style="max-width:880px;">
        <span class="eyebrow">Our Hyperlocal Story</span>
        <h1>Fresh Nursery Greenery Built for South Kolkata (700084)</h1>
        <p class="text-lg text-secondary">
          Garia Green Hub was born to solve a real apartment problem in Garia, Patuli, and the EM Bypass corridor—specifically for residents of ${(s.serviceable_complexes || []).map(escapeHtml).join(', ')}.
        </p>

        <div class="grid-2 mt-6">
          <div class="bento-card">
            <h3>Why Zero-Inventory?</h3>
            <p class="text-sm text-muted mb-0">
              Plants in conventional retail godowns suffer from poor air and low light. By purchasing only after you confirm via UPI, our plants spend zero days in storage and arrive directly from nursery soil to your flat door.
            </p>
          </div>
          <div class="bento-card">
            <h3>Dedicated Toto Fleet</h3>
            <p class="text-sm text-muted mb-0">
              We partner with local Toto drivers who know every apartment gate in Patuli and Garia. Your plants travel upright in breathable packaging without cab surge fees or boot damage.
            </p>
          </div>
        </div>

        <div class="bento-card mt-6">
          <h3>Guarantees &amp; Operating Policies</h3>
          <ul style="padding-left:20px;color:var(--text-secondary);line-height:1.8;font-size:var(--text-sm);">
            <li>Same-evening cut-off: <strong>${escapeHtml(s.cutoff_time || '16:00')} IST</strong> for delivery by 7:00 PM.</li>
            <li>Free delivery at <strong>${formatINR(s.free_delivery_threshold)}</strong>; flat <strong>${formatINR(s.delivery_fee)}</strong> below threshold.</li>
            <li>Plant Guarantee: <strong>${escapeHtml(s.guarantee_window_text)}</strong>.</li>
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
      <div class="container" style="max-width:840px;">
        <span class="eyebrow">Privacy &amp; Terms</span>
        <h1>Privacy Policy (DPDP Act 2023) &amp; Customer Guarantees</h1>

        <div class="bento-card mb-4" id="privacy">
          <h3>Personal Data Protection</h3>
          <p class="text-sm text-secondary">
            Garia Green Hub collects only the minimum personal data required to deliver your plants: your name, 10-digit mobile/WhatsApp number, apartment complex, tower/flat number, and explicit communication consent.
          </p>
          <ul class="text-sm text-secondary" style="padding-left:20px;line-height:1.75;">
            <li><strong>Purpose Limitation:</strong> Used solely for UPI payment coordination, Toto doorstep delivery, QR Care Card engagement tracking, and requested Day 1–60 follow-ups.</li>
            <li><strong>Driver Access Isolation:</strong> Toto drivers access only today's assigned delivery stops through expiring private links and cannot view your purchase history or other residents.</li>
            <li><strong>No Ad Brokers:</strong> We never sell or share resident phone numbers or addresses with third-party advertisers.</li>
            <li><strong>Consent Withdrawal:</strong> Message us on WhatsApp anytime to withdraw follow-up consent or request data removal under India's Digital Personal Data Protection Act, 2023.</li>
          </ul>
        </div>

        <div class="bento-card" id="terms">
          <h3>Order, Refund &amp; Guarantee Terms</h3>
          <ul class="text-sm text-secondary" style="padding-left:20px;line-height:1.75;">
            <li><strong>Pay-First Policy:</strong> Orders are confirmed via UPI prior to sourcing to protect zero-inventory freshness.</li>
            <li><strong>Out-of-Stock Protection:</strong> If a plant is unavailable or fails our nursery freshness check, we contact you within 10 minutes with a similar substitute or an instant full UPI refund.</li>
            <li><strong>Plant Guarantee:</strong> ${escapeHtml(s.guarantee_window_text)}.</li>
            <li><strong>Pet Safety Disclosure:</strong> Only plants flagged <em>Pet-Safe: Yes</em> are verified non-toxic. Always place <em>No</em> or <em>Unverified</em> plants safely away from pets.</li>
          </ul>
        </div>
      </div>
    </section>
  `;
}

/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — CUSTOM FUTURISTIC SVG ILLUSTRATIONS
 * File: frontend/js/illustrations.js
 * ============================================================================
 */

/**
 * Spatial Bio-Future Hero Mockup:
 * Visually communicates Zero-Inventory -> UPI Verified -> Same-Evening Toto -> QR Care.
 */
export function renderHeroTelemetryIllustration(cutoffLabel = '4:00 PM IST') {
  return `
    <div class="bento-card bento-card--dark" style="position:relative;overflow:hidden;padding:24px;">
      <svg viewBox="0 0 520 400" width="100%" height="auto" role="img" aria-label="Garia Green Hub live zero-inventory dispatch and QR care workflow preview">
        <defs>
          <linearGradient id="gghHeroGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#059669" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#10B981" stop-opacity="0.04"/>
          </linearGradient>
          <linearGradient id="gghLeafGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#34D399"/>
            <stop offset="100%" stop-color="#059669"/>
          </linearGradient>
          <linearGradient id="gghPotGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E2E8F0"/>
            <stop offset="100%" stop-color="#94A3B8"/>
          </linearGradient>
        </defs>

        <!-- Subtle Spatial Grid -->
        <rect x="0" y="0" width="520" height="400" rx="18" fill="url(#gghHeroGrad)"/>
        <g stroke="rgba(52,211,153,0.14)" stroke-width="1">
          <line x1="0" y1="80" x2="520" y2="80"/>
          <line x1="0" y1="160" x2="520" y2="160"/>
          <line x1="0" y1="240" x2="520" y2="240"/>
          <line x1="0" y1="320" x2="520" y2="320"/>
          <line x1="130" y1="0" x2="130" y2="400"/>
          <line x1="260" y1="0" x2="260" y2="400"/>
          <line x1="390" y1="0" x2="390" y2="400"/>
        </g>

        <!-- Top Telemetry Chip -->
        <rect x="20" y="18" width="235" height="34" rx="17" fill="rgba(6,40,30,0.88)" stroke="#34D399" stroke-opacity="0.45"/>
        <circle cx="38" cy="35" r="5" fill="#22C55E"/>
        <text x="52" y="39" fill="#ECFDF5" font-family="monospace" font-size="11.5" font-weight="600">ZERO STOCK • HAND-PICKED FRESH</text>

        <!-- Top-Right Cutoff Chip -->
        <rect x="315" y="18" width="185" height="34" rx="17" fill="rgba(217,119,6,0.22)" stroke="#F59E0B" stroke-opacity="0.6"/>
        <text x="332" y="39" fill="#FEF3C7" font-family="monospace" font-size="11.5" font-weight="600">CUT-OFF: ${cutoffLabel} IST</text>

        <!-- Central Botanical Illustration -->
        <circle cx="170" cy="215" r="108" fill="rgba(16,185,129,0.10)" stroke="rgba(52,211,153,0.28)" stroke-dasharray="5 5"/>
        <!-- Fronds / Foliage -->
        <path d="M170 232 C168 180, 125 135, 92 128 C122 152, 148 186, 165 232 Z" fill="url(#gghLeafGrad)"/>
        <path d="M170 232 C172 172, 215 128, 250 122 C220 148, 194 184, 175 232 Z" fill="url(#gghLeafGrad)" opacity="0.92"/>
        <path d="M170 232 C164 155, 162 108, 170 84 C178 108, 178 155, 172 232 Z" fill="#6EE7B7"/>
        <path d="M167 232 C142 195, 102 185, 76 190 C104 202, 134 214, 162 234 Z" fill="#10B981" opacity="0.88"/>
        <path d="M173 232 C198 195, 238 185, 264 190 C236 202, 206 214, 178 234 Z" fill="#10B981" opacity="0.88"/>

        <!-- Minimalist Planter -->
        <path d="M126 232 L214 232 L202 308 C200 315, 194 320, 186 320 L154 320 C146 320, 140 315, 138 308 Z" fill="url(#gghPotGrad)"/>
        <rect x="122" y="226" width="96" height="12" rx="6" fill="#F8FAFC"/>
        <!-- Biodegradable Tag -->
        <rect x="148" y="264" width="44" height="18" rx="4" fill="#064E3B"/>
        <text x="155" y="276" fill="#A7F3D0" font-family="monospace" font-size="9" font-weight="700">GGH</text>

        <!-- Right-Side Spatial Workflow Cards -->
        <!-- Step 1: Pay-First Unlocked -->
        <g transform="translate(292, 82)">
          <rect width="208" height="74" rx="14" fill="rgba(13,24,19,0.9)" stroke="rgba(52,211,153,0.4)"/>
          <circle cx="24" cy="26" r="11" fill="rgba(16,185,129,0.2)" stroke="#34D399"/>
          <path d="M19 26 L23 30 L30 22" fill="none" stroke="#34D399" stroke-width="2" stroke-linecap="round"/>
          <text x="44" y="25" fill="#ECFDF5" font-family="sans-serif" font-size="12" font-weight="700">1. UPI Verified First</text>
          <text x="44" y="42" fill="#A7F3D0" font-family="sans-serif" font-size="10.5">Sourcing unlocks only post-UPI</text>
          <rect x="44" y="51" width="108" height="14" rx="7" fill="rgba(16,185,129,0.2)"/>
          <text x="52" y="61" fill="#6EE7B7" font-family="monospace" font-size="8.5" font-weight="700">PAY-FIRST ENFORCED</text>
        </g>

        <!-- Step 2: EM Bypass Pick & Toto -->
        <g transform="translate(292, 170)">
          <rect width="208" height="74" rx="14" fill="rgba(13,24,19,0.9)" stroke="rgba(52,211,153,0.3)"/>
          <circle cx="24" cy="26" r="11" fill="rgba(56,189,248,0.2)" stroke="#38BDF8"/>
          <text x="20" y="30" fill="#38BDF8" font-family="monospace" font-size="11" font-weight="700">T</text>
          <text x="44" y="25" fill="#ECFDF5" font-family="sans-serif" font-size="12" font-weight="700">2. EM Bypass → Toto</text>
          <text x="44" y="42" fill="#B6DDD0" font-family="sans-serif" font-size="10.5">Picked fresh &amp; grouped by complex</text>
          <text x="44" y="59" fill="#38BDF8" font-family="monospace" font-size="9.5">Urbana • Southwinds • Sugam</text>
        </g>

        <!-- Step 3: QR Care Card -->
        <g transform="translate(292, 258)">
          <rect width="208" height="84" rx="14" fill="rgba(13,24,19,0.94)" stroke="rgba(245,158,11,0.45)"/>
          <rect x="14" y="16" width="38" height="38" rx="6" fill="#FFFFFF"/>
          <rect x="19" y="21" width="10" height="10" fill="#064E3B"/>
          <rect x="37" y="21" width="10" height="10" fill="#064E3B"/>
          <rect x="19" y="39" width="10" height="10" fill="#064E3B"/>
          <rect x="33" y="35" width="12" height="12" fill="#059669"/>
          <text x="62" y="27" fill="#FEF3C7" font-family="sans-serif" font-size="12" font-weight="700">3. QR Care Card Inside</text>
          <text x="62" y="44" fill="#B6DDD0" font-family="sans-serif" font-size="10.5">90s video + EN/বাংলা guide</text>
          <text x="62" y="61" fill="#34D399" font-family="monospace" font-size="9.5">Day 1–60 WhatsApp Follow-Up</text>
        </g>

        <!-- Bottom Status Ribbon -->
        <rect x="20" y="356" width="480" height="28" rx="8" fill="rgba(6,40,30,0.9)" stroke="rgba(52,211,153,0.25)"/>
        <text x="34" y="374" fill="#A7F3D0" font-family="monospace" font-size="10.5">700084 COVERAGE: GARIA • PATULI • EM BYPASS • 7-DAY PLANT GUARANTEE</text>
      </svg>
    </div>
  `;
}

/**
 * 3-Step Visual Workflow Graphic for How It Works section.
 */
export function renderWorkflowDiagramSvg() {
  return `
    <svg viewBox="0 0 860 150" width="100%" height="auto" role="img" aria-label="Three step Garia Green Hub order flow">
      <rect x="10" y="18" width="240" height="114" rx="16" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
      <text x="30" y="48" fill="var(--brand-primary)" font-family="monospace" font-size="12" font-weight="700">STEP 01 • 45 SECONDS</text>
      <text x="30" y="74" fill="var(--text-primary)" font-family="sans-serif" font-size="16" font-weight="700">Pick &amp; Send on WhatsApp</text>
      <text x="30" y="98" fill="var(--text-muted)" font-family="sans-serif" font-size="12.5">Order saves safely before</text>
      <text x="30" y="115" fill="var(--text-muted)" font-family="sans-serif" font-size="12.5">WhatsApp opens for UPI.</text>

      <path d="M258 75 L302 75" stroke="var(--brand-primary)" stroke-width="2.5" stroke-dasharray="5 4"/>
      <polygon points="300,69 312,75 300,81" fill="var(--brand-primary)"/>

      <rect x="314" y="18" width="240" height="114" rx="16" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
      <text x="334" y="48" fill="var(--brand-primary)" font-family="monospace" font-size="12" font-weight="700">STEP 02 • POST-UPI</text>
      <text x="334" y="74" fill="var(--text-primary)" font-family="sans-serif" font-size="16" font-weight="700">Hand-Picked at Nursery</text>
      <text x="334" y="98" fill="var(--text-muted)" font-family="sans-serif" font-size="12.5">Healthy leaves checked at</text>
      <text x="334" y="115" fill="var(--text-muted)" font-family="sans-serif" font-size="12.5">EM Bypass / Patuli partners.</text>

      <path d="M562 75 L606 75" stroke="var(--brand-primary)" stroke-width="2.5" stroke-dasharray="5 4"/>
      <polygon points="604,69 616,75 604,81" fill="var(--brand-primary)"/>

      <rect x="618" y="18" width="232" height="114" rx="16" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
      <text x="638" y="48" fill="var(--accent-amber)" font-family="monospace" font-size="12" font-weight="700">STEP 03 • BY 7:00 PM</text>
      <text x="638" y="74" fill="var(--text-primary)" font-family="sans-serif" font-size="16" font-weight="700">Toto Doorstep + QR Care</text>
      <text x="638" y="98" fill="var(--text-muted)" font-family="sans-serif" font-size="12.5">Biodegradable bag, QR card,</text>
      <text x="638" y="115" fill="var(--text-muted)" font-family="sans-serif" font-size="12.5">and Day 1–60 check-ins.</text>
    </svg>
  `;
}

/**
 * Storytelling Illustration: QR Care Card & Retention Loop.
 */
export function renderQrLoopIllustrationSvg() {
  return `
    <div class="bento-card bento-card--glow" style="padding:20px;">
      <svg viewBox="0 0 420 300" width="100%" height="auto" role="img" aria-label="QR care card bilingual guide illustration">
        <rect x="18" y="18" width="200" height="264" rx="24" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2"/>
        <rect x="86" y="28" width="64" height="6" rx="3" fill="var(--border-strong)"/>
        <rect x="34" y="48" width="168" height="68" rx="12" fill="var(--brand-soft)"/>
        <text x="46" y="74" fill="var(--brand-primary)" font-family="monospace" font-size="10.5" font-weight="700">ARECA PALM • অ্যারিকা পাম</text>
        <text x="46" y="94" fill="var(--text-primary)" font-family="sans-serif" font-size="12" font-weight="700">90s Care Video Ready</text>

        <rect x="34" y="128" width="168" height="44" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)"/>
        <text x="46" y="147" fill="var(--text-primary)" font-family="sans-serif" font-size="11" font-weight="600">EN / বাংলা Care Toggle</text>
        <text x="46" y="162" fill="var(--text-muted)" font-family="sans-serif" font-size="9.5">Water &amp; balcony light tips</text>

        <rect x="34" y="184" width="168" height="36" rx="9" fill="var(--brand-primary)"/>
        <text x="52" y="206" fill="#FFFFFF" font-family="sans-serif" font-size="11" font-weight="700">Start Nutrients Box ₹199</text>

        <rect x="34" y="230" width="168" height="34" rx="9" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)"/>
        <text x="56" y="251" fill="var(--accent-amber)" font-family="sans-serif" font-size="11" font-weight="700">Book Plant Doctor ₹99</text>

        <!-- Physical QR Tag -->
        <g transform="translate(242, 62)">
          <rect width="158" height="176" rx="16" fill="#FFFFFF" stroke="#059669" stroke-width="2" stroke-dasharray="5 4"/>
          <text x="26" y="28" fill="#064E3B" font-family="sans-serif" font-size="12" font-weight="800">SCAN FOR CARE</text>
          <rect x="35" y="42" width="88" height="88" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
          <rect x="45" y="52" width="22" height="22" fill="#064E3B"/>
          <rect x="91" y="52" width="22" height="22" fill="#064E3B"/>
          <rect x="45" y="98" width="22" height="22" fill="#064E3B"/>
          <rect x="74" y="76" width="14" height="14" fill="#059669"/>
          <rect x="93" y="96" width="18" height="18" fill="#10B981"/>
          <text x="26" y="152" fill="#4B6356" font-family="monospace" font-size="10">7-DAY GUARANTEE</text>
        </g>
      </svg>
    </div>
  `;
}

/**
 * Collection-specific crisp botanical SVG artwork used when real nursery
 * photos have not been uploaded yet (no broken URLs).
 */
export function renderBotanicalFallbackSvg(collection = 'Starter', label = '') {
  const paletteMap = {
    'Pet-Safe': ['#10B981', '#047857', '#D1FAE5'],
    'Premium & Rare': ['#8B5CF6', '#5B21B6', '#EDE9FE'],
    'Bonsai & Specialty': ['#D97706', '#92400E', '#FEF3C7'],
    'Medicinal & Wellness': ['#16A34A', '#14532D', '#DCFCE7'],
    'Indoor Flowering': ['#EC4899', '#9D174D', '#FCE7F3'],
    'Balcony & Outdoor': ['#EA580C', '#9A3412', '#FFEDD5'],
    'Corporate Gifting': ['#0284C7', '#075985', '#E0F2FE'],
    'Subscription Heroes': ['#0D9488', '#115E59', '#CCFBF1'],
    'Air-Purifying': ['#059669', '#064E3B', '#D1FAE5'],
    'Starter': ['#22C55E', '#15803D', '#DCFCE7']
  };
  const [c1, c2, bg] = paletteMap[collection] || paletteMap['Starter'];

  return `
    <svg viewBox="0 0 320 240" width="100%" height="100%" role="img" aria-label="${label || collection}">
      <rect width="320" height="240" fill="${bg}"/>
      <circle cx="160" cy="112" r="78" fill="#FFFFFF" fill-opacity="0.55"/>
      <path d="M160 156 C158 112, 124 78, 96 74 C120 96, 142 124, 155 156 Z" fill="${c1}"/>
      <path d="M160 156 C162 112, 196 78, 224 74 C200 96, 178 124, 165 156 Z" fill="${c2}"/>
      <path d="M160 156 C154 96, 154 62, 160 44 C166 62, 166 96, 162 156 Z" fill="${c1}"/>
      <path d="M130 156 L190 156 L181 206 C179 211, 175 214, 170 214 L150 214 C145 214, 141 211, 139 206 Z" fill="#FFFFFF" stroke="${c2}" stroke-width="2.5"/>
      <rect x="125" y="150" width="70" height="9" rx="4.5" fill="${c2}"/>
    </svg>
  `;
}

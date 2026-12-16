/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — HUMAN EDITORIAL BOTANICAL ARTWORK
 * File: frontend/js/illustrations.js
 * Visual Identity: "Editorial Bio-Luxe & Tactile Botanical"
 * ============================================================================
 */

/**
 * Editorial Balcony Delivery Visual:
 * Warm, relatable South Kolkata high-rise balcony scene with terracotta pot,
 * lush layered tropical fronds, and physical jute QR Care Tag.
 */
export function renderHeroTelemetryIllustration(cutoffLabel = '4:00 PM IST') {
  return `
    <div class="bento-card bento-card--glow" style="position:relative;overflow:hidden;padding:0;border-radius:var(--radius-card);box-shadow:var(--shadow-md);">
      <svg viewBox="0 0 540 420" width="100%" role="img" aria-label="Garia Green Hub balcony plant delivery preview in South Kolkata" style="display:block;height:auto;">
        <defs>
          <linearGradient id="balconySky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E8EFEA"/>
            <stop offset="45%" stop-color="#F4F7F5"/>
            <stop offset="100%" stop-color="#EDE9DE"/>
          </linearGradient>

          <linearGradient id="terracottaPot" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stop-color="#D96E43"/>
            <stop offset="50%" stop-color="#C85A32"/>
            <stop offset="100%" stop-color="#9C3E1B"/>
          </linearGradient>

          <linearGradient id="deepFoliage" x1="0" y1="1" x2="0.6" y2="0">
            <stop offset="0%" stop-color="#06281C"/>
            <stop offset="50%" stop-color="#0A422D"/>
            <stop offset="100%" stop-color="#146647"/>
          </linearGradient>

          <linearGradient id="freshFoliage" x1="0" y1="1" x2="0.4" y2="0">
            <stop offset="0%" stop-color="#0A422D"/>
            <stop offset="60%" stop-color="#198754"/>
            <stop offset="100%" stop-color="#34D399"/>
          </linearGradient>

          <filter id="softShadow" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#12231A" flood-opacity="0.14"/>
          </filter>
        </defs>

        <!-- Warm Balcony Canvas Background -->
        <rect width="540" height="420" fill="url(#balconySky)"/>

        <!-- Subtle Distant Kolkata High-Rise Silhouette (Urbana / Southwinds) -->
        <g fill="#D8E2DC" opacity="0.45">
          <rect x="40" y="110" width="45" height="180" rx="3"/>
          <rect x="92" y="70" width="58" height="220" rx="4"/>
          <rect x="156" y="130" width="40" height="160" rx="3"/>
          <rect x="420" y="90" width="55" height="200" rx="4"/>
          <rect x="482" y="140" width="42" height="150" rx="3"/>
        </g>

        <!-- Balcony Concrete Floor & Railing Base -->
        <rect x="0" y="320" width="540" height="100" fill="#E2DDD2"/>
        <line x1="0" y1="320" x2="540" y2="320" stroke="#C5BEB0" stroke-width="3"/>
        <!-- Railing Bars -->
        <g stroke="#A69F91" stroke-width="2.5" opacity="0.6">
          <line x1="40" y1="230" x2="40" y2="320"/>
          <line x1="90" y1="230" x2="90" y2="320"/>
          <line x1="140" y1="230" x2="140" y2="320"/>
          <line x1="190" y1="230" x2="190" y2="320"/>
          <line x1="420" y1="230" x2="420" y2="320"/>
          <line x1="470" y1="230" x2="470" y2="320"/>
          <line x1="520" y1="230" x2="520" y2="320"/>
          <line x1="0" y1="230" x2="540" y2="230" stroke-width="4"/>
        </g>

        <!-- Top Status Tag (Porcelain & Terracotta) -->
        <g transform="translate(24, 20)" filter="url(#softShadow)">
          <rect width="250" height="34" rx="17" fill="#FFFFFF" stroke="#0A422D" stroke-opacity="0.18"/>
          <circle cx="18" cy="17" r="4.5" fill="#22C55E"/>
          <text x="32" y="22" fill="#0A422D" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" font-weight="700">HAND-PICKED TODAY • EM BYPASS</text>
        </g>

        <!-- Cutoff Pill -->
        <g transform="translate(352, 20)" filter="url(#softShadow)">
          <rect width="164" height="34" rx="17" fill="#C85A32"/>
          <text x="82" y="22" fill="#FFFFFF" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="middle">CUT-OFF: ${cutoffLabel}</text>
        </g>

        <!-- Central Layered Botanical Specimen: Large Areca & Monstera -->
        <!-- Rear Fronds -->
        <g opacity="0.95">
          <path d="M270 290 Q210 160 140 100 Q190 140 258 288 Z" fill="url(#deepFoliage)"/>
          <path d="M270 290 Q330 150 410 90 Q350 140 282 288 Z" fill="url(#deepFoliage)"/>
          <path d="M270 290 Q240 110 270 45 Q295 120 274 288 Z" fill="url(#deepFoliage)"/>
        </g>
        <!-- Mid-Layer Arched Fronds -->
        <g>
          <path d="M270 290 Q190 200 110 170 Q180 210 262 292 Z" fill="url(#freshFoliage)"/>
          <path d="M270 290 Q350 190 435 160 Q360 210 278 292 Z" fill="url(#freshFoliage)"/>
          <path d="M270 290 Q215 150 195 90 Q240 150 266 290 Z" fill="url(#freshFoliage)"/>
          <path d="M270 290 Q325 150 350 85 Q305 150 274 290 Z" fill="url(#freshFoliage)"/>
        </g>
        <!-- Front Luscious Leaves -->
        <path d="M270 290 Q240 210 200 180 Q250 230 268 292 Z" fill="#22C55E" opacity="0.85"/>
        <path d="M270 290 Q300 210 340 175 Q290 230 272 292 Z" fill="#22C55E" opacity="0.85"/>

        <!-- Authentic Bengali Terracotta Planter -->
        <g filter="url(#softShadow)">
          <path d="M205 285 L335 285 L318 385 C316 394 308 400 298 400 L242 400 C232 400 224 394 222 385 Z" fill="url(#terracottaPot)"/>
          <!-- Pot Rim -->
          <rect x="198" y="275" width="144" height="15" rx="7.5" fill="#C85A32" stroke="#B14C27" stroke-width="1.5"/>
          <!-- Organic Soil Level -->
          <ellipse cx="270" cy="282" rx="64" ry="7" fill="#3D2314"/>
        </g>

        <!-- Physical Jute Care Tag Attached with String -->
        <line x1="285" y1="288" x2="330" y2="315" stroke="#C29B63" stroke-width="2"/>
        <g transform="translate(320, 305) rotate(8)" filter="url(#softShadow)">
          <rect width="115" height="66" rx="8" fill="#FFFFFF" stroke="#0A422D" stroke-width="1.2"/>
          <circle cx="12" cy="12" r="3.5" fill="#FAF9F5" stroke="#C29B63" stroke-width="1.5"/>
          <text x="12" y="32" fill="#0A422D" font-family="'Plus Jakarta Sans', sans-serif" font-size="10" font-weight="800">QR CARE CARD</text>
          <text x="12" y="45" fill="#C85A32" font-family="'JetBrains Mono', monospace" font-size="8.5" font-weight="700">7-DAY GUARANTEE</text>
          <text x="12" y="56" fill="#566D60" font-family="'Noto Sans Bengali', sans-serif" font-size="8">ভিডিও ও বাংলা গাইড</text>
        </g>

        <!-- Floating High-Rise Complex Badge -->
        <g transform="translate(24, 360)" filter="url(#softShadow)">
          <rect width="260" height="38" rx="10" fill="#FFFFFF" stroke="rgba(10,66,45,0.14)"/>
          <text x="14" y="23" fill="#12231A" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="600">
            Serving <tspan font-weight="800" fill="#0A422D">Sugam • Southwinds • Urbana</tspan>
          </text>
        </g>
      </svg>
    </div>
  `;
}

/**
 * Connected 3-Step Human Botanical Journey (Order -> EM Bypass -> Toto).
 */
export function renderWorkflowDiagramSvg() {
  return `
    <div style="width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;">
      <svg viewBox="0 0 900 170" width="100%" role="img" aria-label="Simple 3 step Garia Green Hub order journey" style="min-width:680px;height:auto;display:block;">
        <defs>
          <filter id="cardShadow" x="-5%" y="-5%" width="110%" height="115%">
            <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#12231A" flood-opacity="0.06"/>
          </filter>
        </defs>

        <!-- Connecting Organic Botanical Vine -->
        <path d="M 270 85 C 310 85, 330 85, 350 85 S 580 85, 620 85" fill="none" stroke="#0A422D" stroke-width="2" stroke-dasharray="6 6" opacity="0.35"/>
        <circle cx="310" cy="85" r="4" fill="#C85A32"/>
        <circle cx="585" cy="85" r="4" fill="#C85A32"/>

        <!-- Step 1: Browse & Reserve -->
        <g transform="translate(20, 20)" filter="url(#cardShadow)">
          <rect width="250" height="130" rx="16" fill="#FFFFFF" stroke="rgba(10,66,45,0.14)"/>
          <rect x="18" y="18" width="80" height="22" rx="11" fill="#EBF4EF"/>
          <text x="28" y="33" fill="#0A422D" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700">01 • 45 SEC</text>
          <text x="18" y="66" fill="#12231A" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800">Pick &amp; Pay via UPI</text>
          <text x="18" y="88" fill="#566D60" font-family="'Inter', sans-serif" font-size="12">Order saves safely before</text>
          <text x="18" y="106" fill="#566D60" font-family="'Inter', sans-serif" font-size="12">WhatsApp opens for payment.</text>
        </g>

        <!-- Step 2: Fresh Afternoon Sourcing -->
        <g transform="translate(325, 20)" filter="url(#cardShadow)">
          <rect width="250" height="130" rx="16" fill="#FFFFFF" stroke="rgba(10,66,45,0.14)"/>
          <rect x="18" y="18" width="94" height="22" rx="11" fill="#EBF4EF"/>
          <text x="28" y="33" fill="#0A422D" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700">02 • AFTERNOON</text>
          <text x="18" y="66" fill="#12231A" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800">EM Bypass Hand-Pick</text>
          <text x="18" y="88" fill="#566D60" font-family="'Inter', sans-serif" font-size="12">We verify healthy leaves &amp; roots</text>
          <text x="18" y="106" fill="#566D60" font-family="'Inter', sans-serif" font-size="12">at partner wholesale nurseries.</text>
        </g>

        <!-- Step 3: Evening Doorstep Toto + QR -->
        <g transform="translate(630, 20)" filter="url(#cardShadow)">
          <rect width="250" height="130" rx="16" fill="#FFFFFF" stroke="rgba(200,90,50,0.3)"/>
          <rect x="18" y="18" width="94" height="22" rx="11" fill="#FDEFEA"/>
          <text x="28" y="33" fill="#C85A32" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700">03 • BY 7:00 PM</text>
          <text x="18" y="66" fill="#12231A" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800">Toto Doorstep + QR</text>
          <text x="18" y="88" fill="#566D60" font-family="'Inter', sans-serif" font-size="12">Delivered to your flat door with</text>
          <text x="18" y="106" fill="#566D60" font-family="'Inter', sans-serif" font-size="12">bilingual QR care card &amp; guide.</text>
        </g>
      </svg>
    </div>
  `;
}

/**
 * QR Care & Retention Loop Illustration.
 */
export function renderQrLoopIllustrationSvg() {
  return `
    <div class="bento-card bento-card--glow" style="padding:var(--space-4);">
      <svg viewBox="0 0 440 310" width="100%" role="img" aria-label="QR Care Card scanning and bilingual care guide illustration" style="display:block;height:auto;">
        <defs>
          <filter id="guideShadow" x="-5%" y="-5%" width="110%" height="110%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#12231A" flood-opacity="0.1"/>
          </filter>
        </defs>

        <!-- Mobile Phone Frame showing Care Guide -->
        <g filter="url(#guideShadow)">
          <rect x="16" y="14" width="220" height="280" rx="22" fill="#FFFFFF" stroke="#0A422D" stroke-width="1.8"/>
          <!-- Speaker Notch -->
          <rect x="96" y="24" width="60" height="5" rx="2.5" fill="#DDE5E0"/>

          <!-- Header Plant Banner -->
          <rect x="30" y="42" width="192" height="70" rx="12" fill="#EBF4EF"/>
          <text x="42" y="68" fill="#0A422D" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700">ARECA PALM • অ্যারিকা পাম</text>
          <text x="42" y="86" fill="#12231A" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="800">90s Video &amp; Bengali Guide</text>
          <text x="42" y="100" fill="#566D60" font-family="'Inter', sans-serif" font-size="10">Kolkata summer watering tips</text>

          <!-- Action 1: Nutrients Box -->
          <rect x="30" y="124" width="192" height="42" rx="10" fill="#0A422D"/>
          <text x="44" y="146" fill="#FFFFFF" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="700">Monthly Nutrients Box (₹199/mo)</text>
          <text x="44" y="158" fill="#D4F4E4" font-family="'Inter', sans-serif" font-size="9">Vermicompost + neem cake blend</text>

          <!-- Action 2: Plant Doctor -->
          <rect x="30" y="174" width="192" height="38" rx="10" fill="#FDEFEA" stroke="#C85A32"/>
          <text x="44" y="196" fill="#C85A32" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="700">Book Plant Doctor (₹99)</text>
          <text x="44" y="206" fill="#9C3E1B" font-family="'Inter', sans-serif" font-size="9">1-on-1 WhatsApp diagnosis</text>

          <!-- Action 3: Guarantee -->
          <rect x="30" y="220" width="192" height="28" rx="8" fill="#FAF9F5" stroke="rgba(10,66,45,0.12)"/>
          <text x="44" y="238" fill="#0A422D" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="700">7-DAY TRANSIT GUARANTEE</text>
        </g>

        <!-- Physical QR Card on Right -->
        <g transform="translate(254, 45)" filter="url(#guideShadow)">
          <rect width="168" height="210" rx="16" fill="#FFFFFF" stroke="#C85A32" stroke-width="1.8"/>
          <!-- Stitching / Dashed border -->
          <rect x="8" y="8" width="152" height="194" rx="10" fill="none" stroke="#C85A32" stroke-dasharray="5 4" opacity="0.6"/>

          <text x="84" y="36" fill="#0A422D" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="800" text-anchor="middle">GARIA GREEN HUB</text>
          <text x="84" y="50" fill="#566D60" font-family="'Inter', sans-serif" font-size="8.5" text-anchor="middle">Scan for 90s Care Video</text>

          <!-- Stylized QR matrix -->
          <g transform="translate(39, 62)">
            <rect width="90" height="90" rx="8" fill="#FAF9F5" stroke="#CBD5E1"/>
            <rect x="10" y="10" width="22" height="22" fill="#0A422D"/>
            <rect x="58" y="10" width="22" height="22" fill="#0A422D"/>
            <rect x="10" y="58" width="22" height="22" fill="#0A422D"/>
            <rect x="40" y="38" width="16" height="16" fill="#C85A32"/>
            <rect x="62" y="60" width="18" height="18" fill="#0A422D"/>
          </g>

          <text x="84" y="174" fill="#C85A32" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">DAY 1–60 CHECK-IN</text>
          <text x="84" y="188" fill="#12231A" font-family="'Noto Sans Bengali', sans-serif" font-size="8.5" text-anchor="middle">সুস্থ গাছের নিশ্চয়তা</text>
        </g>
      </svg>
    </div>
  `;
}

/**
 * Collection-Specific Botanical Artwork:
 * Human-drawn organic leaf silhouettes with terracotta planters.
 */
export function renderBotanicalFallbackSvg(collection = 'Starter', label = '') {
  const configs = {
    'Pet-Safe': { c1: '#198754', c2: '#0A422D', bg: '#EBF4EF', shape: 'palm' },
    'Premium & Rare': { c1: '#7C3AED', c2: '#0A422D', bg: '#F5F3FF', shape: 'monstera' },
    'Bonsai & Specialty': { c1: '#C85A32', c2: '#6C2E14', bg: '#FDEFEA', shape: 'bonsai' },
    'Medicinal & Wellness': { c1: '#15803D', c2: '#042016', bg: '#DCFCE7', shape: 'tulsi' },
    'Indoor Flowering': { c1: '#DB2777', c2: '#0A422D', bg: '#FCE7F3', shape: 'flower' },
    'Balcony & Outdoor': { c1: '#EA580C', c2: '#0A422D', bg: '#FFEDD5', shape: 'bougainvillea' },
    'Corporate Gifting': { c1: '#0284C7', c2: '#0A422D', bg: '#E0F2FE', shape: 'desk' },
    'Subscription Heroes': { c1: '#0D9488', c2: '#0A422D', bg: '#CCFBF1', shape: 'nutrients' },
    'Air-Purifying': { c1: '#0A422D', c2: '#198754', bg: '#E8EFEA', shape: 'snake' },
    'Starter': { c1: '#198754', c2: '#0A422D', bg: '#FAF9F5', shape: 'pothos' }
  };
  const cfg = configs[collection] || configs['Starter'];

  return `
    <svg viewBox="0 0 320 240" width="100%" height="100%" role="img" aria-label="${label || collection}" style="display:block;">
      <rect width="320" height="240" fill="${cfg.bg}"/>
      <circle cx="160" cy="105" r="75" fill="#FFFFFF" fill-opacity="0.6"/>

      <!-- Organic Leaf Rendering -->
      <g opacity="0.95">
        <path d="M160 155 Q130 90 95 65 Q135 85 156 155 Z" fill="${cfg.c1}"/>
        <path d="M160 155 Q190 90 225 65 Q185 85 164 155 Z" fill="${cfg.c2}"/>
        <path d="M160 155 Q152 75 160 38 Q168 75 162 155 Z" fill="${cfg.c1}"/>
        <path d="M158 155 Q125 125 90 120 Q130 135 156 155 Z" fill="${cfg.c2}"/>
        <path d="M162 155 Q195 125 230 120 Q190 135 164 155 Z" fill="${cfg.c2}"/>
      </g>

      <!-- Terracotta Pot -->
      <path d="M125 155 L195 155 L186 208 C184 214 179 218 173 218 L147 218 C141 218 136 214 134 208 Z" fill="#C85A32"/>
      <rect x="120" y="148" width="80" height="10" rx="5" fill="#D96E43"/>
      <!-- Jute String Accent -->
      <line x1="130" y1="165" x2="190" y2="165" stroke="#9C3E1B" stroke-width="1.5"/>
    </svg>
  `;
}

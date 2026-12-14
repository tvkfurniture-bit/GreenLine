/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — ZERO-DEPENDENCY SVG QR CODE GENERATOR
 * File: frontend/js/qr.js
 * Standard: ISO/IEC 18004 (Byte Mode, EC Level M, Versions 1–10)
 * ============================================================================
 */

import { escapeHtml } from './utils.js';

// GF(256) tables with primitive polynomial 0x11D
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGaloisField() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11D;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcBytes(dataBytes, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Array(dataBytes.length + ecCount).fill(0);
  for (let i = 0; i < dataBytes.length; i++) res[i] = dataBytes[i];

  for (let i = 0; i < dataBytes.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(dataBytes.length);
}

// EC Level M specifications for Versions 1 to 10
// [totalDataCodewords, ecPerBlock, blocksGroup1Count, blocksGroup1Data, blocksGroup2Count, blocksGroup2Data]
const QR_V_SPEC_M = [
  null,
  [16, 10, 1, 16, 0, 0],   // V1 (21x21)
  [28, 16, 1, 28, 0, 0],   // V2 (25x25)
  [44, 26, 1, 44, 0, 0],   // V3 (29x29)
  [64, 18, 2, 32, 0, 0],   // V4 (33x33)
  [86, 24, 2, 43, 0, 0],   // V5 (37x37)
  [108, 16, 4, 27, 0, 0],  // V6 (41x41)
  [124, 18, 4, 31, 0, 0],  // V7 (45x45)
  [154, 22, 2, 38, 2, 39], // V8 (49x49)
  [182, 22, 3, 36, 2, 37], // V9 (53x53)
  [216, 26, 4, 43, 1, 44]  // V10 (57x57)
];

const ALIGNMENT_COORDS = [
  null,
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50]
];

function computeFormatBitsM(maskId) {
  // Level M = 00 binary
  const data = (0 << 3) | (maskId & 7);
  let rem = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= (poly << (i - 10));
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version) {
  let rem = version << 12;
  const poly = 0x1F25;
  for (let i = 17; i >= 12; i--) {
    if ((rem >> i) & 1) rem ^= (poly << (i - 12));
  }
  return (version << 12) | rem;
}

function encodeByteData(textBytes) {
  let version = -1;
  for (let v = 1; v <= 10; v++) {
    const countBits = v >= 10 ? 16 : 8;
    const maxDataBits = QR_V_SPEC_M[v][0] * 8;
    if (4 + countBits + textBytes.length * 8 <= maxDataBits) {
      version = v;
      break;
    }
  }
  if (version === -1) {
    throw new Error('QR payload too long (exceeds Version 10-M capacity).');
  }

  const spec = QR_V_SPEC_M[version];
  const totalDataCw = spec[0];
  const countBits = version >= 10 ? 16 : 8;
  const bits = [];

  function pushBits(val, len) {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  }

  // Byte mode indicator (0100) + byte length + UTF-8 bytes
  pushBits(0b0100, 4);
  pushBits(textBytes.length, countBits);
  for (let i = 0; i < textBytes.length; i++) {
    pushBits(textBytes[i], 8);
  }

  const capacityBits = totalDataCw * 8;
  const termLen = Math.min(4, capacityBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    dataBytes.push(b);
  }

  const padBytes = [0xEC, 0x11];
  let padIdx = 0;
  while (dataBytes.length < totalDataCw) {
    dataBytes.push(padBytes[padIdx % 2]);
    padIdx++;
  }

  // Split into RS blocks & interleave
  const ecCount = spec[1];
  const g1Count = spec[2], g1Size = spec[3];
  const g2Count = spec[4], g2Size = spec[5];

  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (let b = 0; b < g1Count; b++) {
    const blk = dataBytes.slice(offset, offset + g1Size);
    offset += g1Size;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeEcBytes(blk, ecCount));
  }
  for (let b = 0; b < g2Count; b++) {
    const blk = dataBytes.slice(offset, offset + g2Size);
    offset += g2Size;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeEcBytes(blk, ecCount));
  }

  const finalCodewords = [];
  const maxDataLen = Math.max(g1Size, g2Size);
  for (let i = 0; i < maxDataLen; i++) {
    for (let b = 0; b < dataBlocks.length; b++) {
      if (i < dataBlocks[b].length) finalCodewords.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < ecCount; i++) {
    for (let b = 0; b < ecBlocks.length; b++) {
      finalCodewords.push(ecBlocks[b][i]);
    }
  }

  return { version, codewords: finalCodewords };
}

function buildQrMatrix(text) {
  const utf8 = new TextEncoder().encode(String(text || ''));
  const { version, codewords } = encodeByteData(utf8);
  const size = version * 4 + 17;

  // -1 = unset, 0 = light, 1 = dark
  const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

  function setModule(r, c, dark, func = true) {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    grid[r][c] = dark ? 1 : 0;
    if (func) isFunc[r][c] = 1;
  }

  function placeFinder(r0, c0) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        const inBorder = r === -1 || r === 7 || c === -1 || c === 7;
        const isRing = !inBorder && (r === 0 || r === 6 || c === 0 || c === 6);
        const isCore = !inBorder && r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setModule(rr, cc, isRing || isCore, true);
      }
    }
  }

  function placeAlignment(r0, c0) {
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        setModule(r0 + r, c0 + c, dark, true);
      }
    }
  }

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  const coords = ALIGNMENT_COORDS[version];
  for (let i = 0; i < coords.length; i++) {
    for (let j = 0; j < coords.length; j++) {
      const r = coords[i], c = coords[j];
      const nearTL = r <= 8 && c <= 8;
      const nearTR = r <= 8 && c >= size - 9;
      const nearBL = r >= size - 9 && c <= 8;
      if (!nearTL && !nearTR && !nearBL) {
        placeAlignment(r, c);
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    setModule(6, i, dark, true);
    setModule(i, 6, dark, true);
  }

  // Dark module + reserve format info areas
  setModule(size - 8, 8, true, true);
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      if (isFunc[8][i] === 0) setModule(8, i, false, true);
      if (isFunc[i][8] === 0) setModule(i, 8, false, true);
    }
  }
  for (let i = 0; i < 8; i++) {
    setModule(8, size - 1 - i, false, true);
    if (i < 7) setModule(size - 1 - i, 8, false, true);
  }

  // Version info (V7+)
  if (version >= 7) {
    const vBits = computeVersionBits(version);
    for (let k = 0; k < 18; k++) {
      const dark = ((vBits >> k) & 1) === 1;
      const a = Math.floor(k / 3);
      const b = k % 3;
      setModule(size - 11 + b, a, dark, true);
      setModule(a, size - 11 + b, dark, true);
    }
  }

  // Place data bits in upward/downward zigzag
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? (size - 1 - step) : step;
      for (let colOff = 0; colOff < 2; colOff++) {
        const c = right - colOff;
        if (!isFunc[r][c]) {
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
          grid[r][c] = dark ? 1 : 0;
        }
      }
    }
    upward = !upward;
  }

  // Evaluate all 8 standard masks and pick lowest penalty
  function maskCondition(m, r, c) {
    switch (m) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyMaskAndFormat(maskId) {
    const copy = grid.map((row, r) => row.map((val, c) => (
      isFunc[r][c] ? val : (maskCondition(maskId, r, c) ? (val ^ 1) : val)
    )));
    const fmt = computeFormatBitsM(maskId);
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      const [r1, c1] = coords1[i];
      copy[r1][c1] = bit;
      if (i < 7) copy[size - 1 - i][8] = bit;
      else copy[8][size - 15 + i] = bit;
    }
    return copy;
  }

  function penaltyScore(mat) {
    let score = 0;
    // Rule 1: 5+ consecutive same-colour modules in row/col
    for (let r = 0; r < size; r++) {
      let runLen = 1;
      for (let c = 1; c < size; c++) {
        if (mat[r][c] === mat[r][c - 1]) runLen++;
        else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    for (let c = 0; c < size; c++) {
      let runLen = 1;
      for (let r = 1; r < size; r++) {
        if (mat[r][c] === mat[r - 1][c]) runLen++;
        else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    return score;
  }

  let bestMat = null;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    const candidate = applyMaskAndFormat(m);
    const sc = penaltyScore(candidate);
    if (sc < bestScore) {
      bestScore = sc;
      bestMat = candidate;
    }
  }
  return bestMat;
}

/**
 * Generates a crisp, scannable inline SVG QR code for any URL or string.
 */
export function generateQrSvg(text, sizePx = 196) {
  const mat = buildQrMatrix(text);
  const dim = mat.length;
  const quiet = 4;
  const total = dim + quiet * 2;
  const paths = [];

  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      if (mat[r][c] === 1) {
        paths.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="QR Care Code">
    <rect width="${total}" height="${total}" fill="#FFFFFF"/>
    <path d="${paths.join('')}" fill="#071911"/>
  </svg>`;
}

/**
 * Builds a print-ready QR Care Card HTML snippet for attaching to plant bags.
 */
export function renderPrintableQrCardHtml({ plantNameEn, plantNameBn, orderId, careUrl }) {
  const svg = generateQrSvg(careUrl, 180);
  return `
    <div class="qr-print-card">
      <div style="font-weight:800;font-size:1.05rem;color:#064E3B;margin-bottom:2px;">Garia Green Hub</div>
      <div style="font-size:0.75rem;color:#4B6356;margin-bottom:10px;">Scan for 90-sec Video &amp; EN/বাংলা Care Guide</div>
      <div style="display:inline-block;padding:8px;background:#fff;border:1px solid #d1fae5;border-radius:10px;">
        ${svg}
      </div>
      <div style="font-weight:700;margin-top:10px;font-size:0.95rem;">${escapeHtml(plantNameEn)}</div>
      ${plantNameBn ? `<div style="font-size:0.82rem;color:#059669;">${escapeHtml(plantNameBn)}</div>` : ''}
      <div style="font-family:monospace;font-size:0.74rem;color:#567365;margin-top:6px;">Order: ${escapeHtml(orderId || 'DIRECT')}</div>
      <div style="font-size:0.72rem;margin-top:8px;padding-top:8px;border-top:1px dashed #cbd5e1;color:#334155;">
        7-Day Plant Guarantee • WhatsApp Support • ₹99 Plant Doctor
      </div>
    </div>
  `;
}

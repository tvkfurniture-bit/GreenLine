/**
 * ============================================================================
 * GARIA GREEN HUB (GGH PLATFORM) — FRONTEND UTILITIES & MEDIA COMPRESSION
 * File: frontend/js/utils.js
 * ============================================================================
 */

import { FRONTEND_CONFIG } from './config.js';

/**
 * Escapes HTML special characters to prevent XSS in template rendering.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Deterministic Indian Rupee currency formatter.
 */
export function formatINR(amount) {
  const num = Number(amount || 0);
  if (Number.isNaN(num)) return '₹0';
  const sign = num < 0 ? '-' : '';
  return sign + FRONTEND_CONFIG.CURRENCY_SYMBOL + Math.abs(Math.round(num)).toLocaleString('en-IN');
}

/**
 * Computes current IST time parts and remaining time until same-day cutoff (default 16:00).
 */
export function getISTCutoffStatus(cutoffHHMM = '16:00') {
  const now = new Date();
  const istString = now.toLocaleString('en-GB', {
    timeZone: FRONTEND_CONFIG.TIMEZONE,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  // Format: "DD/MM/YYYY, HH:MM:SS"
  const [datePart, timePart] = istString.split(',').map((s) => s.trim());
  const [dd, mm, yyyy] = datePart.split('/');
  const [hh, min, sec] = timePart.split(':').map(Number);

  const [cutH, cutM] = String(cutoffHHMM || '16:00').split(':').map((x) => Number(x || 0));
  const nowTotalSec = (hh * 3600) + (min * 60) + sec;
  const cutTotalSec = (cutH * 3600) + (cutM * 60);
  const diffSec = cutTotalSec - nowTotalSec;

  const isBeforeCutoff = diffSec > 0;
  const remH = isBeforeCutoff ? Math.floor(diffSec / 3600) : 0;
  const remM = isBeforeCutoff ? Math.floor((diffSec % 3600) / 60) : 0;
  const remS = isBeforeCutoff ? (diffSec % 60) : 0;

  return {
    todayIST: `${yyyy}-${mm}-${dd}`,
    hhmm: `${String(hh).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
    isBeforeCutoff,
    countdownLabel: isBeforeCutoff
      ? `${String(remH).padStart(2, '0')}h ${String(remM).padStart(2, '0')}m ${String(remS).padStart(2, '0')}s`
      : 'Closed for today'
  };
}

/**
 * Formats remaining MM:SS until a target ISO timestamp (for 10-min Rare/SLA timers).
 */
export function getCountdownToIso(isoStr) {
  if (!isoStr) return { expired: true, label: '00:00' };
  const targetMs = new Date(isoStr).getTime();
  const diffSec = Math.floor((targetMs - Date.now()) / 1000);
  if (Number.isNaN(diffSec) || diffSec <= 0) {
    return { expired: true, label: '00:00' };
  }
  const m = Math.floor(diffSec / 60);
  const s = diffSec % 60;
  return {
    expired: false,
    label: `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  };
}

/**
 * Builds a clean WhatsApp wa.me URL for a 10-digit Indian phone or full number.
 */
export function buildWhatsAppUrl(phone, messageText) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) digits = '91' + digits;
  const encoded = encodeURIComponent(String(messageText || ''));
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

/**
 * Builds absolute shareable URL for a given hash route.
 */
export function buildShareableRouteUrl(hashPath) {
  const base = window.location.href.split('#')[0];
  return `${base}#${String(hashPath).replace(/^#/, '')}`;
}

/**
 * Compresses an image File client-side using HTML5 <canvas> for fast 4G upload.
 */
export function compressImageFile(file, maxWidth = 1000, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? (maxWidth / img.width) : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          base64: dataUrl,
          mimeType: 'image/jpeg',
          approxBytes: Math.round((dataUrl.length * 3) / 4),
          width: targetW,
          height: targetH
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Displays a crisp toast notification.
 */
export function showToast(message, type = 'success', durationMs = 3800) {
  const root = document.getElementById('toastRoot');
  if (!root) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type === 'error' ? 'toast-error' : type === 'warn' ? 'toast-warn' : ''}`;
  toast.textContent = String(message || '');
  root.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, durationMs);
}

/**
 * Opens the accessible global modal with custom HTML body.
 */
export function openModal(title, bodyHtml, onReady) {
  const root = document.getElementById('modalRoot');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  if (!root || !titleEl || !bodyEl) return;

  titleEl.textContent = String(title || 'Details');
  bodyEl.innerHTML = bodyHtml;
  root.classList.remove('hidden');

  if (typeof onReady === 'function') {
    onReady(bodyEl);
  }
}

/**
 * Closes the global modal.
 */
export function closeModal() {
  const root = document.getElementById('modalRoot');
  const bodyEl = document.getElementById('modalBody');
  if (root) root.classList.add('hidden');
  if (bodyEl) bodyEl.innerHTML = '';
}

/**
 * Triggers browser download of a CSV string.
 */
export function downloadCsvFile(filename, csvContent) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'export.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Uses Web Share API if available, otherwise copies URL to clipboard.
 */
export async function shareLinkWithFallback(title, text, url) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (e) {
      // User cancelled or share unsupported -> fallback to copy
    }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    showToast('Link copied! Paste in WhatsApp or Facebook.');
  } catch (e) {
    showToast('Share link ready: ' + url);
  }
}

/**
 * Extracts a safe youtube-nocookie embed URL from a standard or youtu.be link.
 */
export function getSafeYouTubeEmbedUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return '';
  let videoId = '';
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{6,20})/);
  const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{6,20})/);
  const embedMatch = url.match(/youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{6,20})/);
  if (shortMatch) videoId = shortMatch[1];
  else if (watchMatch) videoId = watchMatch[1];
  else if (embedMatch) videoId = embedMatch[1];
  return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0` : '';
}

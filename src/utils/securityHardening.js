import { sanitizeFilename } from './download.js';
import { detectFormatFromBytes } from './validation.js';

/**
 * Pure security-hardening helpers shared by tools and regression checks.
 * Zero external dependencies and safe in SSR/Node contexts.
 */

export const REQUIRED_SECURITY_HEADERS = Object.freeze([
  'Strict-Transport-Security:',
  'X-Content-Type-Options: nosniff',
  'X-Frame-Options: SAMEORIGIN',
  'Referrer-Policy: strict-origin-when-cross-origin',
  'Permissions-Policy:',
  "default-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
]);

/**
 * Sanitize an untrusted filename with an explicit byte-safe length cap
 * while preserving the trailing extension when present.
 * @param {string} filename
 * @param {string} [fallback]
 * @param {number} [maxLength]
 * @returns {string}
 */
export function sanitizeUntrustedFilename(filename, fallback = 'formzilo-output', maxLength = 180) {
  const safe = sanitizeFilename(filename, fallback);
  const limit = Number.isInteger(maxLength) && maxLength >= 16 ? maxLength : 180;
  if (safe.length <= limit) return safe;

  const dot = safe.lastIndexOf('.');
  const hasExt = dot > 0 && safe.length - dot <= 12;
  const ext = hasExt ? safe.slice(dot) : '';
  const stemMax = Math.max(1, limit - ext.length);
  const stem = (hasExt ? safe.slice(0, dot) : safe).slice(0, stemMax).replace(/[.-]+$/g, '') || fallback;
  return `${stem}${ext}`;
}

/**
 * Allow only explicit http:, https:, or mailto: URLs after stripping control chars.
 * @param {unknown} raw
 * @returns {boolean}
 */
export function isSafeExternalUrl(raw) {
  if (typeof raw !== 'string') return false;
  const normalized = raw.replace(/[\u0000-\u0020]+/g, '').trim();
  if (!normalized) return false;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(normalized)) return true;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Validate raw leading bytes against an explicit list of allowed formats.
 * @param {ArrayBuffer | Uint8Array} buffer
 * @param {string[]} allowedFormats
 * @returns {boolean}
 */
export function hasAllowedMagicBytes(buffer, allowedFormats = []) {
  if (!buffer || !Array.isArray(allowedFormats) || allowedFormats.length === 0) return false;
  const detected = detectFormatFromBytes(buffer);
  return allowedFormats.includes(detected);
}

/**
 * Produce a safe, single-line error message suitable for user display without
 * exposing stack traces, filesystem paths, or excessive text.
 * @param {unknown} error
 * @param {string} [fallback]
 * @returns {string}
 */
export function formatSafeUserError(error, fallback = 'Processing failed. Please check the file and try again.') {
  const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  if (!raw) return fallback;

  const firstLine = raw.split(/\r?\n/)[0] || '';
  const redacted = firstLine
    .replace(/(?:file:\/\/|[A-Za-z]:\\|\/(?:home|Users|var|tmp|etc|usr|opt)\/)[^\s'")]+/g, '[local-path]')
    .replace(/\s+/g, ' ')
    .trim();

  if (!redacted) return fallback;
  return redacted.length > 220 ? `${redacted.slice(0, 217).trimEnd()}...` : redacted;
}

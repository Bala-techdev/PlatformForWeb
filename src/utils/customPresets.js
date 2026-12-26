import { customerStorage } from './customerSession.js';
/**
 * Local storage manager and strict sanitizer for Custom Preset Builder.
 * Explicitly strips any uploaded images, data URLs, blobs, or file objects
 * so personal documents are NEVER persisted in saved preset configurations.
 */

import { readCompatStorage, writeCompatStorage } from './localStorageCompat.js';

export const CUSTOM_PRESETS_STORAGE_KEY = 'formzilo.customPresets.v1';
export const LEGACY_CUSTOM_PRESETS_STORAGE_KEY = 'examsnap.customPresets.v1';

const VALID_OUTPUT_FORMATS = ['JPG', 'PNG'];

function containsDisallowedMediaString(value) {
  if (typeof value !== 'string') return false;
  const lower = value.toLowerCase();
  return lower.includes('data:image/') || lower.startsWith('blob:');
}

/**
 * Validate and sanitize a single custom preset object, stripping all non-config fields.
 * @param {Record<string, unknown>} raw
 * @returns {{ valid: boolean, preset?: Record<string, unknown>, error?: string }}
 */
export function sanitizeCustomPreset(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'Preset must be a valid JSON object.' };
  }

  // Reject explicit image/file payload keys if tampered
  for (const key of Object.keys(raw)) {
    if (containsDisallowedMediaString(raw[key])) {
      return {
        valid: false,
        error: 'Custom presets cannot store image data URLs or uploaded files.',
      };
    }
  }

  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 60) : '';
  if (!name) {
    return { valid: false, error: 'Preset name is required.' };
  }

  const widthPx = Math.round(Number(raw.widthPx));
  const heightPx = Math.round(Number(raw.heightPx));
  if (!Number.isInteger(widthPx) || widthPx < 10 || widthPx > 6000) {
    return { valid: false, error: 'Width must be an integer between 10 and 6000 px.' };
  }
  if (!Number.isInteger(heightPx) || heightPx < 10 || heightPx > 6000) {
    return { valid: false, error: 'Height must be an integer between 10 and 6000 px.' };
  }

  const minKB = Number(raw.minKB ?? 0);
  const maxKB = Number(raw.maxKB);
  if (Number.isNaN(minKB) || minKB < 0) {
    return { valid: false, error: 'Minimum KB must be 0 or greater.' };
  }
  if (Number.isNaN(maxKB) || maxKB <= 0 || maxKB < minKB) {
    return { valid: false, error: 'Maximum KB must be greater than 0 and >= Minimum KB.' };
  }

  const dpi = Math.round(Number(raw.dpi ?? 200));
  if (!Number.isInteger(dpi) || dpi < 72 || dpi > 1200) {
    return { valid: false, error: 'DPI must be an integer between 72 and 1200.' };
  }

  const outputFormat = String(raw.outputFormat || 'JPG').toUpperCase();
  if (!VALID_OUTPUT_FORMATS.includes(outputFormat)) {
    return { valid: false, error: 'Output format must be JPG or PNG.' };
  }

  const requiresNameDate = Boolean(raw.requiresNameDate);
  const backgroundRequirement =
    typeof raw.backgroundRequirement === 'string'
      ? raw.backgroundRequirement.trim().slice(0, 120)
      : 'Plain White';

  const id =
    typeof raw.id === 'string' && raw.id.trim().length > 0
      ? raw.id.trim().slice(0, 64)
      : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    valid: true,
    preset: {
      id,
      name,
      widthPx,
      heightPx,
      minKB,
      maxKB,
      dpi,
      outputFormat,
      requiresNameDate,
      backgroundRequirement: backgroundRequirement || 'Plain White',
      updatedAt: new Date().toISOString().slice(0, 10),
    },
  };
}

export function loadCustomPresets(storage = typeof window !== 'undefined' ? customerStorage() : null) {
  if (!storage) return [];
  try {
    const raw = readCompatStorage(CUSTOM_PRESETS_STORAGE_KEY, LEGACY_CUSTOM_PRESETS_STORAGE_KEY, storage);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => sanitizeCustomPreset(item))
      .filter((res) => res.valid)
      .map((res) => res.preset);
  } catch {
    return [];
  }
}

export function persistCustomPresets(
  presets,
  storage = typeof window !== 'undefined' ? customerStorage() : null
) {
  const sanitized = (Array.isArray(presets) ? presets : [])
    .map((item) => sanitizeCustomPreset(item))
    .filter((res) => res.valid)
    .map((res) => res.preset);

  if (storage) {
    writeCompatStorage(
      CUSTOM_PRESETS_STORAGE_KEY,
      JSON.stringify(sanitized),
      LEGACY_CUSTOM_PRESETS_STORAGE_KEY,
      storage
    );
  }
  return sanitized;
}

export function exportCustomPresetsJson(presets) {
  const sanitized = (Array.isArray(presets) ? presets : [])
    .map((item) => sanitizeCustomPreset(item))
    .filter((res) => res.valid)
    .map((res) => res.preset);

  return JSON.stringify(
    {
      app: 'Formzilo',
      schemaVersion: '1.0',
      presets: sanitized,
    },
    null,
    2
  );
}

export function parseImportedPresetsJson(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { valid: false, error: 'Invalid JSON syntax in imported preset file.' };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.presets)
      ? parsed.presets
      : parsed && typeof parsed === 'object'
        ? [parsed]
        : null;

  if (!list || list.length === 0) {
    return { valid: false, error: 'No preset entries found in JSON.' };
  }

  const imported = [];
  for (let i = 0; i < list.length; i += 1) {
    const check = sanitizeCustomPreset(list[i]);
    if (!check.valid) {
      return { valid: false, error: `Preset #${i + 1}: ${check.error}` };
    }
    imported.push(check.preset);
  }

  return { valid: true, presets: imported };
}

/**
 * Serialize a sanitized custom preset into a compact URL-safe query token.
 * Strictly strips images/personal files via sanitizeCustomPreset.
 */
export function encodePresetShareParam(rawPreset) {
  const check = sanitizeCustomPreset(rawPreset);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid preset for sharing.');
  }
  const payload = {
    name: check.preset.name,
    widthPx: check.preset.widthPx,
    heightPx: check.preset.heightPx,
    minKB: check.preset.minKB,
    maxKB: check.preset.maxKB,
    dpi: check.preset.dpi,
    outputFormat: check.preset.outputFormat,
    requiresNameDate: check.preset.requiresNameDate,
    backgroundRequirement: check.preset.backgroundRequirement,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decode and strictly validate a shared ?preset= URL parameter.
 */
export function decodePresetShareParam(token) {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'Empty preset share token.' };
  }
  try {
    const b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (b64.length % 4)) % 4;
    const bin = atob(b64 + '='.repeat(padLen));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return sanitizeCustomPreset(parsed);
  } catch {
    return { valid: false, error: 'Shared preset link is malformed or corrupted.' };
  }
}

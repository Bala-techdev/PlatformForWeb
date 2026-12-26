import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CACHE_STALE_NOTICE,
  OCR_PACK_INFO,
  clearAllLocalAppData,
  getOfflineCapabilityBadge,
  getStorageUsageEstimate,
  isSafeToCacheUrl,
} from '../utils/offlineManager.js';

describe('Level 23: PWA and Offline Experience', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates manifest.webmanifest and hardened service worker cache rules', () => {
    const manifest = JSON.parse(readFileSync(join(process.cwd(), 'public/manifest.webmanifest'), 'utf8'));
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.some((i) => i.sizes === '192x192')).toBe(true);
    expect(manifest.icons.some((i) => i.sizes === '512x512')).toBe(true);

    const sw = readFileSync(join(process.cwd(), 'public/sw.js'), 'utf8');
    expect(sw).toContain('SKIP_WAITING');
    expect(sw).toContain('CLEAR_CACHES');
    expect(sw).toContain('!url.search');
    expect(sw).toContain("url.pathname.startsWith('/api/')");
    expect(sw).toContain('examsnap-offline-');
    expect(sw).toContain('formzilo-offline-');
  });

  it('blocks query strings, cross-origin, API, blob, and data URLs from caching', () => {
    expect(isSafeToCacheUrl('https://formzilo.in/pdf-compressor')).toBe(true);
    expect(isSafeToCacheUrl('https://formzilo.in/custom-kb-resizer?width=200&minKB=20')).toBe(false);
    expect(isSafeToCacheUrl('https://formzilo.in/api/contact')).toBe(false);
    expect(isSafeToCacheUrl('https://evil.example/a.js')).toBe(false);
    expect(isSafeToCacheUrl('blob:https://formzilo.in/123')).toBe(false);
    expect(isSafeToCacheUrl('data:image/png;base64,abc')).toBe(false);
  });

  it('labels offline capability honestly and clears only Formzilo/legacy localStorage keys', async () => {
    expect(getOfflineCapabilityBadge('pdf-compressor', false).status).toBe('offline-ready');
    expect(getOfflineCapabilityBadge('tamil-ocr', false).status).toBe('pack-required');
    expect(getOfflineCapabilityBadge('exam-notifications', false).status).toBe('cached-stale-warning');
    expect(CACHE_STALE_NOTICE.toLowerCase()).toContain('cached or offline');
    expect(OCR_PACK_INFO.map(p => p.code)).toEqual(['eng', 'tam', 'hin']);
    expect(OCR_PACK_INFO.every(p => p.onDemand && p.source === '/ocr/v7-1/')).toBe(true);

    window.localStorage.setItem('formzilo.language', 'ta');
    window.localStorage.setItem('examsnap.legacyKey', '1');
    window.localStorage.setItem('other.app.key', 'keep-me');

    const res = await clearAllLocalAppData({ includeCaches: false });
    expect(res.ok).toBe(true);
    expect(res.removedKeys).toBe(2);
    expect(window.localStorage.getItem('other.app.key')).toBe('keep-me');

    const est = await getStorageUsageEstimate();
    expect(typeof est.supported).toBe('boolean');
  });
});

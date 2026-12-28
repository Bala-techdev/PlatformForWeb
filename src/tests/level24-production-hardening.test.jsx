import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { sanitizeFilename } from '../utils/download.js';
import { sanitizeHtmlPreview } from '../utils/wordToPdf.js';
import {
  REQUIRED_SECURITY_HEADERS,
  formatSafeUserError,
  hasAllowedMagicBytes,
  isSafeExternalUrl,
  sanitizeUntrustedFilename,
} from '../utils/securityHardening.js';

const ROOT = process.cwd();

describe('Level 24 — Production Hardening', () => {
  it('strips active scripts, dangerous tags, event handlers, and unsafe schemes from DOCX HTML previews', () => {
    const dirty = [
      '<h2>Application Form</h2>',
      '<p onclick="alert(1)" style="color:red">Safe text</p>',
      '<script>alert("xss")</script>',
      '<iframe src="https://evil.example"></iframe>',
      '<svg onload="alert(2)"><circle /></svg>',
      '<math><mtext>x</mtext></math>',
      '<form action="https://phish.example"><input name="pw" /></form>',
      '<a href="java\tscript:alert(3)">Bad link</a>',
      '<a href="vbscript:msgbox(1)">Bad vbscript</a>',
      '<a href="https://formzilo.in/blog/">Valid link</a>',
      '<img src="data:image/svg+xml;base64,PHN2Zz4=" alt="bad" />',
      '<img src="data:text/html,<script>alert(1)</script>" alt="bad2" />',
      '<img src="data:image/png;base64,iVBORw0KGgo=" alt="ok" />',
    ].join('');

    const clean = sanitizeHtmlPreview(dirty);
    expect(clean).toContain('<h2>Application Form</h2>');
    expect(clean).toContain('Safe text');
    expect(clean).toContain('href="https://formzilo.in/blog/"');
    expect(clean).toContain('data:image/png;base64,iVBORw0KGgo=');
    expect(clean).not.toMatch(/<script|<iframe|<svg|<math|<form|<input/i);
    expect(clean).not.toMatch(/onclick|onload|style=/i);
    expect(clean).not.toMatch(/javascript:|java\tscript:|vbscript:|data:image\/svg\+xml|data:text\/html/i);
  });

  it('sanitizes untrusted filenames against traversal, BiDi spoofing, reserved names, and excessive length', () => {
    expect(sanitizeFilename('my photo:2026?.jpg')).toBe('my-photo-2026-.jpg');
    expect(sanitizeFilename('../../etc/passwd')).toBe('etc-passwd');
    expect(sanitizeFilename('invoice\u202Efdp.exe')).toBe('invoicefdp.exe');
    expect(sanitizeFilename('CON.pdf')).toBe('file-CON.pdf');
    expect(sanitizeFilename('nul')).toBe('file-nul');
    expect(sanitizeFilename('...')).toBe('formzilo-output');

    const longName = `${'a'.repeat(220)}.pdf`;
    const capped = sanitizeUntrustedFilename(longName, 'fallback', 120);
    expect(capped.length).toBeLessThanOrEqual(120);
    expect(capped.endsWith('.pdf')).toBe(true);
  });

  it('validates external URLs, magic bytes, and safe error display', () => {
    expect(isSafeExternalUrl('https://formzilo.in/')).toBe(true);
    expect(isSafeExternalUrl('mailto:hello@formzilo.in')).toBe(true);
    expect(isSafeExternalUrl('java\tscript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('data:text/html,hi')).toBe(false);
    expect(isSafeExternalUrl('//evil.example')).toBe(false);

    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const pdfHeader = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    expect(hasAllowedMagicBytes(pngHeader, ['png', 'jpeg'])).toBe(true);
    expect(hasAllowedMagicBytes(pdfHeader, ['png', 'jpeg'])).toBe(false);
    expect(hasAllowedMagicBytes(pdfHeader, ['pdf'])).toBe(true);

    const safeMsg = formatSafeUserError(new Error('Failed reading /home/user/secret.pdf\n    at foo (bar.js:1:1)'));
    expect(safeMsg).toBe('Failed reading [local-path]');
    expect(safeMsg).not.toContain('/home/user/secret.pdf');
    expect(safeMsg).not.toContain('at foo');
  });

  it('preserves strict security headers and immutable caching rules in public/_headers', () => {
    const headers = fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8');
    for (const invariant of REQUIRED_SECURITY_HEADERS) {
      expect(headers).toContain(invariant);
    }
    expect(headers).toContain('/sw.js\n  Cache-Control: no-cache, no-store, must-revalidate');
    expect(headers).toContain('/assets/*\n  Cache-Control: public, max-age=31536000, immutable');
    expect(headers).toContain('/hi/*\n  X-Robots-Tag: noindex, follow');
    expect(headers).toContain('/ta/*\n  X-Robots-Tag: noindex, follow');
  });

  it('keeps CSP capabilities scoped to actual integrations and avoids duplicate or expanded transport policy', () => {
    const headers = fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8');
    const globalBlock = headers.split(/\n\s*\n/, 1)[0];
    for (const header of [
      'Strict-Transport-Security',
      'X-Content-Type-Options',
      'X-Frame-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'Content-Security-Policy',
    ]) {
      expect(globalBlock.match(new RegExp(`^  ${header}:`, 'gm'))).toHaveLength(1);
    }
    const policy = headers.match(/^  Content-Security-Policy: (.+)$/m)?.[1];
    expect(policy).toBeTruthy();
    const directives = policy.split(';').map((part) => part.trim()).filter(Boolean);
    const directiveNames = directives.map((part) => part.split(/\s+/, 1)[0]);
    expect(new Set(directiveNames).size).toBe(directiveNames.length);

    const value = (name) => directives.find((part) => part.startsWith(`${name} `)) || '';
    expect(value('script-src')).toContain("'wasm-unsafe-eval'");
    expect(value('script-src')).toContain("'unsafe-inline'");
    expect(value('script-src')).toContain('https://pagead2.googlesyndication.com');
    expect(value('script-src')).not.toContain('plausible.io');
    expect(value('connect-src')).not.toContain('cdn.jsdelivr.net');
    expect(value('connect-src')).toContain('https://plausible.io');
    expect(value('worker-src')).toContain('blob:');
    expect(value('img-src')).toContain('data:');
    expect(value('img-src')).toContain('blob:');
    expect(value('frame-src')).toContain('https://fundingchoicesmessages.google.com');
    expect(headers).toContain('Permissions-Policy: camera=(self), microphone=(), geolocation=(), interest-cohort=()');

    const hsts = headers.match(/^  Strict-Transport-Security: (.+)$/m)?.[1];
    expect(hsts).toBe('max-age=31536000');
    expect(hsts).not.toMatch(/includeSubDomains|preload/i);
  });

  it('maintains WCAG 2.2 AA reduced-motion, visible focus, touch targets, and hidden-input focus cue', () => {
    const tokensCss = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');
    const controlsCss = fs.readFileSync(path.join(ROOT, 'src/styles/controls.css'), 'utf8');
    const photoChecker = fs.readFileSync(path.join(ROOT, 'src/components/PhotoCheckerTool.jsx'), 'utf8');

    expect(tokensCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(tokensCss).toContain('--es-target: 2.75rem;');
    expect(controlsCss).toContain(':focus-visible');
    expect(controlsCss).toContain('.file-drop:focus-within');
    expect(photoChecker).toContain('file-drop');
    expect(photoChecker).toContain('focus-within:ring-2');
    expect(photoChecker).toContain('role="alert"');
  });

  it('keeps heavy vendor libraries isolated via manualChunks in vite.config.js', () => {
    const viteConfig = fs.readFileSync(path.join(ROOT, 'vite.config.js'), 'utf8');
    expect(viteConfig).toContain("return 'pdf-vendor'");
    expect(viteConfig).toContain("return 'zip-vendor'");
    expect(viteConfig).toContain("return 'heic-vendor'");
    expect(viteConfig).toContain("return 'crop-vendor'");
    expect(viteConfig).toContain("return 'react-vendor'");
    expect(viteConfig).toContain('sourcemap: false');
  });
});

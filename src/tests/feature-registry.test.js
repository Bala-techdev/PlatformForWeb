import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { FEATURE_REGISTRY, FEATURE_BY_ROUTE } from '../data/featureRegistry.js';
import { EXAMS } from '../data/exams.js';
import { EXAMS_META } from '../data/examsMeta.js';
import { DOCUMENT_TOOLS } from '../data/documentTools.js';
import { STUDENT_TOOLS } from '../data/studentTools.js';
import { findPhase3ToolByPath, PHASE3_TOOLS } from '../data/phase3Tools.js';
import { CALCULATOR_TOOLS } from '../data/calculators/index.js';
import { CALCULATOR_GUIDES } from '../data/calculatorGuides.js';
import guidesData from '../data/guides.json';
import { GUIDES_META, CALCULATOR_GUIDES_META } from '../data/guidesMeta.js';

describe('Phase 0: Feature Registry & Route Parity Safety Net', () => {
  it('contains valid required metadata for every registry entry', () => {
    expect(FEATURE_REGISTRY.length).toBeGreaterThan(100);
    for (const item of FEATURE_REGISTRY) {
      expect(item.id).toBeTruthy();
      expect(item.title).toBeTruthy();
      expect(item.route.startsWith('/')).toBe(true);
      expect(item.category).toBeTruthy();
      expect(Array.isArray(item.tags)).toBe(true);
      expect(Array.isArray(item.searchKeywords)).toBe(true);
      expect(item.shortDescription).toBeTruthy();
      expect(item.icon).toBeTruthy();
      expect(typeof item.popularity).toBe('number');
      expect(['active', 'new']).toContain(item.status);
    }
  });

  it('registers every existing exam, document tool, student tool, phase 3 tool, calculator, and guide', () => {
    for (const exam of EXAMS) {
      expect(FEATURE_BY_ROUTE.has(exam.canonicalPath)).toBe(true);
    }
    for (const tool of DOCUMENT_TOOLS) {
      expect(FEATURE_BY_ROUTE.has(tool.path)).toBe(true);
    }
    for (const tool of STUDENT_TOOLS) {
      expect(FEATURE_BY_ROUTE.has(tool.path)).toBe(true);
    }
    for (const tool of PHASE3_TOOLS) {
      expect(FEATURE_BY_ROUTE.has(tool.path)).toBe(true);
    }
    for (const calc of CALCULATOR_TOOLS) {
      expect(FEATURE_BY_ROUTE.has(calc.path)).toBe(true);
    }
    for (const guide of guidesData.guides) {
      expect(FEATURE_BY_ROUTE.has(`/blog/${guide.slug}`)).toBe(true);
    }
    expect(EXAMS_META.length).toBe(EXAMS.length);
    expect(GUIDES_META.length).toBe(guidesData.guides.length);
    expect(CALCULATOR_GUIDES_META.length).toBe(CALCULATOR_GUIDES.length);
  });

  it('redirects the legacy scan-to-pdf route to the single document scanner tool', () => {
    expect(findPhase3ToolByPath('/document-scanner')?.kind).toBe('document-scanner');
    expect(findPhase3ToolByPath('/scan-to-pdf')).toBeNull();
    expect(FEATURE_BY_ROUTE.has('/scan-to-pdf')).toBe(false);

    const redirects = readFileSync(resolve(process.cwd(), 'public/_redirects'), 'utf8');
    expect(redirects).toContain('/scan-to-pdf /document-scanner 301');
    expect(redirects).toContain('/ta/scan-to-pdf /ta/document-scanner 301');
    expect(redirects).toContain('/hi/scan-to-pdf /hi/document-scanner 301');
  });

  it('does not redirect indexable checklist and background pages to noindex aliases', () => {
    const redirects = readFileSync(resolve(process.cwd(), 'public/_redirects'), 'utf8');
    expect(redirects).not.toContain('/exam-checklist /document-checklist 301');
    expect(redirects).not.toContain('/photo-background /background-tools 301');
    expect(redirects).not.toContain('/document-checklist /exam-checklist 301');
    expect(redirects).not.toContain('/background-tools /photo-background 301');

    const cloudflare = JSON.parse(readFileSync(resolve(process.cwd(), 'wrangler.jsonc'), 'utf8'));
    expect(cloudflare.assets).toMatchObject({
      not_found_handling: '404-page',
      html_handling: 'drop-trailing-slash',
    });
  });
});

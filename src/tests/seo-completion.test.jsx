import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { SeoHead } from '../components/SeoHead.jsx';
import { renderParagraphWithLinks } from '../pages/GuideArticlePage.jsx';
import { INDEXABLE_TOOL_ALLOWLIST, TOOL_SEO_PATHS } from '../data/pageContent/index.js';
import {
  ensureGoogleConsentDefaults,
  loadAdSenseScriptIfConsented,
  updateGoogleConsentMode,
} from '../utils/adScriptLoader.js';
import guidesData from '../data/guides.json';
import { CALCULATOR_GUIDES } from '../data/calculatorGuides.js';

describe('SEO Completion: Tool Indexability, P2 Linking & Multilingual Canonicals', () => {
  it('keeps INDEXABLE_TOOL_ALLOWLIST focused on the 20 priority tools and keeps Group C routes gated', () => {
    expect(INDEXABLE_TOOL_ALLOWLIST.size).toBe(20);
    expect(INDEXABLE_TOOL_ALLOWLIST.has('/compress-pdf-to-50kb')).toBe(true);
    expect(INDEXABLE_TOOL_ALLOWLIST.has('/compress-pdf-to-100kb')).toBe(true);
    expect(INDEXABLE_TOOL_ALLOWLIST.has('/flow')).toBe(true);
    expect(INDEXABLE_TOOL_ALLOWLIST.has('/custom-kb-resizer')).toBe(true);
    expect(INDEXABLE_TOOL_ALLOWLIST.has('/pdf-to-word')).toBe(true);

    const groupC = [
      '/background-tools',
      '/document-checklist',
      '/flow/batch-processing',
      '/tnpsc-signature-resizer',
      '/resume-maker-for-freshers',
      '/exam-photo-checker',
    ];
    for (const route of groupC) {
      expect(TOOL_SEO_PATHS.has(route)).toBe(true);
      expect(INDEXABLE_TOOL_ALLOWLIST.has(route)).toBe(false);
    }
  });

  it('parses internal markdown links in guide paragraphs safely into anchor tags', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <p>
          {renderParagraphWithLinks(
            'Use [Custom KB Resizer](/custom-kb-resizer) or read [our photo guide](/blog/reduce-photo-to-50kb).'
          )}
        </p>
      </MemoryRouter>
    );
    expect(html).toContain('href="/custom-kb-resizer"');
    expect(html).toContain('href="/blog/reduce-photo-to-50kb"');
    expect(html).toContain('Custom KB Resizer');
  });

  it('ensures all 39 guides have contextual internal links, valid relatedGuides, and zero redirect-source links', () => {
    const allGuides = [...guidesData.guides, ...CALCULATOR_GUIDES];
    const allSlugs = new Set(allGuides.map((g) => g.slug));
    const redirectsRaw = fs.readFileSync(path.resolve(process.cwd(), 'public/_redirects'), 'utf8');
    const redirectSources = new Set(
      redirectsRaw
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'))
        .map((l) => l.split(/\s+/)[0])
    );

    const linkRe = /\[[^\]]+\]\((\/[a-zA-Z0-9\-_/?=&]+)\)/g;
    for (const guide of allGuides) {
      const bodyText = guide.sections.flatMap((s) => s.paragraphs).join(' ');
      const matches = [...bodyText.matchAll(linkRe)].map((m) => m[1]);
      expect(matches.length, `Expected inline contextual links in ${guide.slug}`).toBeGreaterThanOrEqual(2);
      for (const target of matches) {
        const cleanPath = target.split('?')[0];
        expect(redirectSources.has(cleanPath), `Redirect source ${cleanPath} linked in ${guide.slug}`).toBe(false);
      }

      expect(Array.isArray(guide.relatedGuides)).toBe(true);
      expect(guide.relatedGuides.length).toBeGreaterThanOrEqual(2);
      for (const relSlug of guide.relatedGuides) {
        expect(allSlugs.has(relSlug), `Unknown relatedGuide ${relSlug} in ${guide.slug}`).toBe(true);
      }
    }
  });

  it('avoids conflicting hreflang tags on non-self-canonical Tamil and Hindi routes', () => {
    const prevCanUseDOM = HelmetProvider.canUseDOM;
    HelmetProvider.canUseDOM = false;
    try {
      const helmetContext = {};
      renderToStaticMarkup(
        <HelmetProvider context={helmetContext}>
          <MemoryRouter initialEntries={['/ta/tnpsc-photo-resizer']}>
            <LanguageProvider initialLanguage="ta">
              <SeoHead
                title="TNPSC Photo & Signature Resizer | Formzilo"
                description="Prepare TNPSC photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice."
                path="/tnpsc-photo-resizer"
              />
            </LanguageProvider>
          </MemoryRouter>
        </HelmetProvider>
      );

      const linkTags = helmetContext.helmet?.link?.toString() || '';
      const metaTags = helmetContext.helmet?.meta?.toString() || '';
      expect(metaTags).toContain('noindex, follow');
      expect(linkTags).toContain('rel="canonical" href="https://formzilo.in/tnpsc-photo-resizer"');
      expect(linkTags).toContain('hrefLang="en"');
      expect(linkTags).toContain('hrefLang="x-default"');
      expect(linkTags).not.toContain('hrefLang="ta"');
      expect(linkTags).not.toContain('hrefLang="hi"');
    } finally {
      HelmetProvider.canUseDOM = prevCanUseDOM;
    }
  });

  it('sets denied Consent Mode v2 defaults and keeps ad_personalization denied on update', () => {
    window.dataLayer = [];
    delete window.gtag;
    ensureGoogleConsentDefaults();
    expect(typeof window.gtag).toBe('function');
    expect(window.dataLayer.length).toBeGreaterThanOrEqual(1);

    const defaultArgs = Array.from(window.dataLayer[0]);
    expect(defaultArgs[0]).toBe('consent');
    expect(defaultArgs[1]).toBe('default');
    expect(defaultArgs[2].ad_storage).toBe('denied');
    expect(defaultArgs[2].ad_personalization).toBe('denied');
    expect(defaultArgs[2].analytics_storage).toBe('denied');

    updateGoogleConsentMode({ ads: true, analytics: true });
    const updateArgs = Array.from(window.dataLayer[window.dataLayer.length - 1]);
    expect(updateArgs[0]).toBe('consent');
    expect(updateArgs[1]).toBe('update');
    expect(updateArgs[2].ad_storage).toBe('granted');
    expect(updateArgs[2].ad_personalization).toBe('denied');
    expect(updateArgs[2].analytics_storage).toBe('granted');

    // Never loads AdSense without both consent and a configured client ID
    expect(loadAdSenseScriptIfConsented(false, 'ca-pub-1234567890123456')).toBe(false);
    expect(loadAdSenseScriptIfConsented(true, '')).toBe(false);
  });
});

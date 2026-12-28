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

  it('sets denied Consent Mode v2 defaults and keeps ads denied through local opt-in and withdrawal', () => {
    const advertisingDenied = {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    };
    window.dataLayer = [];
    delete window.gtag;
    ensureGoogleConsentDefaults();
    expect(typeof window.gtag).toBe('function');
    expect(window.dataLayer.length).toBeGreaterThanOrEqual(1);

    const [defaultCommand, defaultAction, defaults] = Array.from(window.dataLayer[0]);
    expect([defaultCommand, defaultAction]).toEqual(['consent', 'default']);
    expect(defaults).toMatchObject({ ...advertisingDenied, analytics_storage: 'denied' });

    updateGoogleConsentMode({ ads: true, analytics: true });
    const [updateCommand, updateAction, update] = Array.from(window.dataLayer.at(-1));
    expect([updateCommand, updateAction]).toEqual(['consent', 'update']);
    expect(update).toMatchObject({ ...advertisingDenied, analytics_storage: 'granted' });
    expect(loadAdSenseScriptIfConsented(true, document.body)).toBe(false);
    expect(loadAdSenseScriptIfConsented(true, null)).toBe(false);

    updateGoogleConsentMode({ ads: false, analytics: false });
    const [withdrawalCommand, withdrawalAction, withdrawal] = Array.from(window.dataLayer.at(-1));
    expect([withdrawalCommand, withdrawalAction]).toEqual(['consent', 'update']);
    expect(withdrawal).toMatchObject({ ...advertisingDenied, analytics_storage: 'denied' });
    expect(loadAdSenseScriptIfConsented(false, document.body)).toBe(false);
    expect(document.querySelector('script[data-formzilo-adsense="true"]')).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { parse } from 'parse5';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import AllToolsPage from '../pages/AllToolsPage.jsx';
import { FEATURE_REGISTRY } from '../data/featureRegistry.js';

describe('P2-2 All Tools card links', () => {
  it.each(['en', 'ta', 'hi'])('renders one crawlable card link per resource in %s', (language) => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[language === 'en' ? '/all-tools' : `/${language}/all-tools`]}>
        <LanguageProvider initialLanguage={language}>
          <HelmetProvider>
            <AllToolsPage />
          </HelmetProvider>
        </LanguageProvider>
      </MemoryRouter>
    );
    const prefix = language === 'en' ? '' : `/${language}`;
    const cards = [];
    const walk = (node) => {
      if (node.tagName === 'div' && (node.attrs || []).some(({ name, value }) => name === 'class' && value.split(/\s+/).includes('fz-tool'))) {
        cards.push(node);
      }
      for (const child of node.childNodes || []) walk(child);
    };
    walk(parse(html));
    expect(cards).toHaveLength(FEATURE_REGISTRY.length);
    for (const card of cards) {
      const links = [];
      const findLinks = (node) => {
        if (node.tagName === 'a') links.push(node.attrs.find(({ name }) => name === 'href')?.value);
        for (const child of node.childNodes || []) findLinks(child);
      };
      findLinks(card);
      expect(links).toHaveLength(1);
      expect(FEATURE_REGISTRY.some((item) => `${prefix}${item.href || item.route}` === links[0])).toBe(true);
    }
    expect(html).toContain('Open Tool');
  });
});

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { GlobalSearchModal } from '../components/GlobalSearchModal.jsx';
import { HomeActivity } from '../components/HomeTasks.jsx';
import { runGuidedAssistant } from '../utils/assistantEngine.js';
import {
  FEATURE_REGISTRY, searchRegistry, recordFeatureUsage, getRecentRoutes,
  getFavouriteRoutes, toggleFavouriteRoute, featureKind,
} from '../data/featureRegistry.js';

it('ranks every registered title first, without duplicate results', () => {
  for (const entry of FEATURE_REGISTRY) {
    const results = searchRegistry(entry.title);
    expect(results[0].route).toBe(entry.route);
    expect(new Set(results.map(item => item.route)).size).toBe(results.length);
  }
});

it.each([
  ['Compress PDF below 200 KB', '/pdf-compressor?target=200'],
  ['Resize image to 50 KB', '/custom-kb-resizer?maxKB=50'],
  ['Signature rejected', '/signature-cleaner'],
  ['Tamil image to text', '/tamil-ocr'],
  ['Calculate attendance', '/attendance-calculator'],
  ['Prepare TNPSC documents', '/tnpsc-photo-resizer'],
  ['Convert WhatsApp text to Excel', '/text-to-excel'],
  ['पीडीएफ ५० केबी', '/compress-pdf-to-50kb'],
  ['படம் ௫௦ கேபி', '/custom-kb-resizer?maxKB=50'],
  ['வருகைப்பதிவு', '/attendance-calculator'],
  ['हाजिरी', '/attendance-calculator'],
  ['हिंदी फोटो से टेक्स्ट', '/hindi-ocr'],
  ['தமிழ் படம் எழுத்து', '/tamil-ocr'],
  ['pdf compresor', '/pdf-compressor'],
  ['resmue', '/resume-maker'],
  ['attendence', '/attendance-calculator'],
  ['convert jpg to png', '/jpg-to-png'],
  ['pdf', '/pdf-tools'],
  ['combine PDF', '/pdf-merger'],
  ['student loan', '/education-loan-emi-calculator'],
])('resolves %s to the intended task and supported preset', (query, destination) => {
  const [item] = searchRegistry(query);
  expect(item.href || item.route).toBe(destination);
});

it('respects filters, separates result types and never invents a size route', () => {
  expect(searchRegistry('pdf 100 kb', { category: 'Calculators' })).toEqual([]);
  expect(searchRegistry('pdf 500 kb')[0].href).toBe('/pdf-compressor?target=500');
  expect(searchRegistry('pdf 123 kb')[0].route).toBe('/pdf-compressor');
  expect(searchRegistry('zzzzzqqqqq')).toEqual([]);
  expect(new Set(FEATURE_REGISTRY.map(featureKind))).toEqual(new Set(['Guide','Collection','Tool','Exam kit','Page']));
  expect(runGuidedAssistant('pdf 100 kb').actions[0].to).toBe('/compress-pdf-to-100kb');
});

let root, host;
function mount(node) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<MemoryRouter>{node}</MemoryRouter>));
}
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  vi.unstubAllGlobals();
  localStorage.clear();
});

it('navigates the command palette by keyboard and retains the locale and size', () => {
  function Location() {
    const { pathname, search } = useLocation();
    return <output>{pathname + search}</output>;
  }
  mount(<><GlobalSearchModal isOpen language="ta" onClose={() => {}} /><Location /></>);
  const input = host.querySelector('input');
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'pdf 200 kb');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const key = key => act(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })));
  key('ArrowDown');
  expect(document.activeElement).toBe(host.querySelector('li button'));
  key('ArrowUp');
  expect(document.activeElement).toBe(input);
  key('Enter');
  expect(host.querySelector('output').textContent).toBe('/ta/pdf-compressor?target=200');
});

it('keeps only registry routes, clears both history stores and preserves favourites', () => {
  recordFeatureUsage('/hi/flow/?private=discard');
  recordFeatureUsage('/unknown');
  recordFeatureUsage('/flow');
  toggleFavouriteRoute('/datalab');
  localStorage.setItem('examsnap.recent.history.v1', JSON.stringify([{path:'/flow',label:'Last setting'}]));
  expect(getRecentRoutes()).toEqual(['/flow']);
  mount(<HomeActivity />);
  act(() => host.querySelector('button').click());
  expect(getRecentRoutes()).toEqual([]);
  expect(localStorage.getItem('examsnap.recent.history.v1')).toBeNull();
  expect(getFavouriteRoutes()).toEqual(['/datalab']);
  expect(host.querySelector('a').pathname).toBe('/datalab');
});

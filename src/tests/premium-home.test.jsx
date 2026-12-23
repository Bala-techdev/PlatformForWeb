import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { GlobalSearchModal } from '../components/GlobalSearchModal.jsx';
import { getTop15Tools, TOP_15_TOOL_ROUTES } from '../data/topTools.js';
import { FEATURE_BY_ROUTE, searchRegistry } from '../data/featureRegistry.js';

it('keeps featured routes unique and both PDF presets in the registry', () => {
  const routes = getTop15Tools().map((tool) => tool.route);
  expect([...new Set(routes)]).toEqual(TOP_15_TOOL_ROUTES);
  for (const kb of [50, 100]) {
    expect(searchRegistry(`PDF ${kb} KB`)[0].route).toBe(`/compress-pdf-to-${kb}kb`);
    expect(FEATURE_BY_ROUTE.has(`/compress-pdf-to-${kb}kb`)).toBe(true);
  }
});

it('wraps search focus in both directions and restores the opener', async () => {
  const opener = document.createElement('button');
  const host = document.createElement('div');
  document.body.append(opener, host);
  const root = createRoot(host);
  const close = vi.fn();
  try {
    opener.focus();
    await act(async () => {
      root.render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <GlobalSearchModal isOpen onClose={close} />
        </MemoryRouter>
      );
    });
    const input = host.querySelector('input');
    expect(document.activeElement).toBe(input);
    const press = (key, shiftKey = false) =>
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true }));
    press('Tab', true);
    expect(document.activeElement).toBe([...host.querySelectorAll('button')].at(-1));
    press('Tab');
    expect(document.activeElement).toBe(input);
    press('Escape');
    expect(close).toHaveBeenCalledOnce();
    await act(async () => root.render(null));
    expect(document.activeElement).toBe(opener);
  } finally {
    await act(async () => root.unmount());
    opener.remove();
    host.remove();
  }
});

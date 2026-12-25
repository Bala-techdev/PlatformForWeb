import { act } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FlowWorkspace } from '../components/flow/FlowWorkspace.jsx';
import { BatchResizerTool } from '../components/BatchResizerTool.jsx';

let root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  document.body.innerHTML = '<div id="test"></div>';
});
afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  localStorage.clear();
  vi.unstubAllGlobals();
});

it('hydrates numeric preferences before saving and removes non-settings during migration', async () => {
  const host = document.getElementById('test');
  const view = <BatchResizerTool />;
  host.innerHTML = renderToString(view);
  const legacy = 'examsnap.batch.settings.v1';
  const current = 'formzilo.batch.settings.v1';
  localStorage.setItem(legacy, JSON.stringify({ widthPx: '640', heightPx: 480, filename: 'private.jpg' }));
  const onRecoverableError = vi.fn();
  await act(async () => { root = hydrateRoot(host, view, { onRecoverableError }); });
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(host.querySelector('#batch-w').value).toBe('640');
  expect(localStorage.getItem(legacy)).toBeNull();
  expect(JSON.parse(localStorage.getItem(current))).toEqual({ widthPx: 640, heightPx: 480, minKB: 10, maxKB: 50 });
});

it('uses a single tab stop, wraps by keyboard and links the selected tab to its panel', async () => {
  const host = document.getElementById('test');
  root = createRoot(host);
  await act(async () => root.render(<MemoryRouter><FlowWorkspace /></MemoryRouter>));
  const tabs = host.querySelectorAll('[role="tab"]');
  tabs[0].focus();
  for (const [key, index] of [['ArrowLeft', tabs.length - 1], ['Home', 0], ['ArrowRight', 1], ['ArrowRight', 2], ['End', tabs.length - 1]]) {
    await act(async () => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })));
    expect(document.activeElement).toBe(tabs[index]);
    expect([...tabs].filter(tab => tab.tabIndex === 0)).toEqual([tabs[index]]);
    expect(host.querySelector('[role="tabpanel"]').getAttribute('aria-labelledby')).toBe(tabs[index].id);
  }
});

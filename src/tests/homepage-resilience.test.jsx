import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import App from '../App.jsx';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';
import { prepare } from '../locales/runtime.js';

vi.mock('../components/FormziloAssistant.jsx', () => {
  throw new Error('Simulated assistant chunk failure');
});

let root;
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  document.body.replaceChildren();
  document.documentElement.lang = 'en';
  history.replaceState({}, '', '/');
  vi.restoreAllMocks();
});

it('keeps the homepage mounted after the lazy assistant fails', async () => {
  await prepare('en', true);
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  root = createRoot(document.body.appendChild(document.createElement('div')));
  await act(async () => root.render(<App />));
  await vi.waitFor(() => expect(errors.mock.calls.flat().map(String).join(" ")).toMatch(/FormziloAssistant|Simulated assistant|mocking a module/i));
  expect(document.querySelector('main#main-content h1')).toBeTruthy();
  expect(document.querySelectorAll('main')).toHaveLength(1);
  expect(document.body.textContent).not.toContain('Something went wrong');
});

it('gives the full-page fallback a main landmark and restores the URL language', async () => {
  function Broken() { throw new Error('test failure'); }
  vi.spyOn(console, 'error').mockImplementation(() => {});
  history.replaceState({}, '', '/ta/');
  await prepare('ta', true);
  document.documentElement.removeAttribute('lang');
  root = createRoot(document.body.appendChild(document.createElement('div')));
  await act(async () => root.render(<ErrorBoundary fullPage><Broken /></ErrorBoundary>));
  expect(document.documentElement.lang).toBe('ta');
  expect(document.querySelector('main a').getAttribute('href')).toBe('/ta');
});

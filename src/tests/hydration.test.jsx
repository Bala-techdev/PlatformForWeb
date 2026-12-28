import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import App from '../App.jsx';
import { extractLangFromPathname } from '../context/LanguageContext.jsx';
import { isDirectory, prepare } from '../locales/runtime.js';

function extractRootInnerHtml(filePath) {
  const html = fs.readFileSync(path.resolve(process.cwd(), filePath), 'utf8');
  const startMarker = '<div id="root">';
  const startIdx = html.indexOf(startMarker);
  if (startIdx === -1) throw new Error(`Missing #root in ${filePath}`);
  const afterStart = html.slice(startIdx + startMarker.length);
  const bodyEndIdx = afterStart.lastIndexOf('</body>');
  if (bodyEndIdx === -1) throw new Error(`Could not locate </body> in ${filePath}`);
  const beforeBodyEnd = afterStart.slice(0, bodyEndIdx);
  const rootCloseIdx = beforeBodyEnd.lastIndexOf('</div>');
  if (rootCloseIdx === -1) throw new Error(`Could not locate closing </div> of #root in ${filePath}`);
  return beforeBodyEnd.slice(0, rootCloseIdx);
}

describe('Production SSR -> CSR Hydration Parity', () => {
  it.each([
    ['/', 'dist/index.html'],
    ['/pdf-compressor', 'dist/pdf-compressor/index.html'],
    ['/image-to-text', 'dist/image-to-text/index.html'],
    ['/tnpsc-photo-resizer', 'dist/tnpsc-photo-resizer/index.html'],
    ['/all-tools', 'dist/all-tools/index.html'],
    ['/ta/all-tools', 'dist/ta/all-tools/index.html'],
    ['/hi/all-tools', 'dist/hi/all-tools/index.html'],
    ['/hi/', 'dist/hi/index.html'],
    ['/hi/pdf-compressor', 'dist/hi/pdf-compressor/index.html'],
    ['/ta/pdf-compressor', 'dist/ta/pdf-compressor/index.html'],
    ['/hi/pdf-merger', 'dist/hi/pdf-merger/index.html'],
    ['/ta/image-to-pdf', 'dist/ta/image-to-pdf/index.html'],
    ['/ta/compress-pdf-to-100kb', 'dist/ta/compress-pdf-to-100kb/index.html'],
  ])('hydrates %s without React hydration mismatch errors', async (routePath, distRelPath) => {
    const distFile = path.resolve(process.cwd(), distRelPath);
    if (!fs.existsSync(distFile)) return;

    await prepare(extractLangFromPathname(routePath) || 'en', isDirectory(routePath));
    const rootHtml = extractRootInnerHtml(distRelPath);
    expect(rootHtml).not.toContain('<!--$!-->');
    document.body.innerHTML = `<div id="root">${rootHtml}</div>`;
    window.history.pushState({}, '', routePath);

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let root;
    try {
      await act(async () => {
        root = hydrateRoot(document.getElementById('root'), <App />);
        await new Promise((r) => setTimeout(r, 400));
      });
      const allErrors = errorSpy.mock.calls.map((args) => args.map(String).join(' '));
      const hydrationErrors = allErrors.filter((msg) =>
        /hydrat|did not match|expected server html|418|419|422|423|425/i.test(msg)
      );
      expect(hydrationErrors).toEqual([]);
    } finally {
      if (root) {
        await act(async () => {
          root.unmount();
        });
      }
      errorSpy.mockRestore();
    }
  });
});

import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  SW_RELOAD_GUARD_KEY,
  canReloadForControllerChange,
  clearActiveWorkFlags,
  detectActiveWork,
  markControllerReloadExecuted,
  recordUpdateReloadIntent,
  setActiveWorkBusy,
} from '../utils/offlineManager.js';

const ROOT = process.cwd();

describe('Level 25.9.2 — Service Worker safe update lifecycle', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    clearActiveWorkFlags();
    document.body.innerHTML = '<main></main>';
  });

  it('removes unconditional skipWaiting on install and scopes clients.claim to true first install', () => {
    const sw = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');
    const installBlock = sw.slice(sw.indexOf("addEventListener('install'"), sw.indexOf("addEventListener('activate'"));
    const activateBlock = sw.slice(sw.indexOf("addEventListener('activate'"), sw.indexOf("addEventListener('message'"));

    expect(installBlock).not.toContain('self.skipWaiting()');
    expect(activateBlock).toContain('if (isFirstInstall)');
    expect(activateBlock).toContain('await self.clients.claim()');
    expect(activateBlock).toContain('const deferFormziloCleanup = controlledClients.length > 1');
    expect(sw).toContain('isSameOriginSource(event)');
    expect(sw).toContain("data.type === 'SKIP_WAITING'");
    expect(sw).toContain('!url.search');
    expect(sw).toContain("url.pathname.startsWith('/api/')");
  });

  it('registers /sw.js with updateViaCache: none and listens for controllerchange safely', () => {
    const main = fs.readFileSync(path.join(ROOT, 'src/main.jsx'), 'utf8');
    const pwa = fs.readFileSync(path.join(ROOT, 'src/components/PwaStatusBar.jsx'), 'utf8');

    expect(main).toContain("register('/sw.js', { updateViaCache: 'none' })");
    expect(pwa).toContain("addEventListener?.('controllerchange', onControllerChange)");
    expect(pwa).toContain('detectActiveWork()');
    expect(pwa).toContain('canReloadForControllerChange');
    expect(pwa).toContain('Update ready');
    expect(pwa).toContain('activated in another tab');
    expect(pwa).toContain('SKIP_WAITING');
    expect(pwa).not.toContain('window.location.reload()');
  });

  it('detects active work from busy flags, progressbars, selected files, and edited fields', () => {
    expect(detectActiveWork(document)).toEqual({ busy: false, reasons: [] });

    setActiveWorkBusy('word-to-pdf', true);
    expect(detectActiveWork(document)).toEqual({ busy: true, reasons: ['processing'] });
    setActiveWorkBusy('word-to-pdf', false);
    expect(detectActiveWork(document).busy).toBe(false);

    const main = document.querySelector('main');
    main.innerHTML = '<textarea>Draft content</textarea>';
    expect(detectActiveWork(document)).toEqual({ busy: true, reasons: ['unsaved-input'] });

    // Searchboxes and explicitly ignored inputs must not trigger false active-work warnings.
    main.innerHTML = '<input type="text" role="searchbox" value="query" /><input type="text" data-sw-ignore-dirty value="x" />';
    expect(detectActiveWork(document)).toEqual({ busy: false, reasons: [] });

    main.innerHTML = '<div role="progressbar" aria-valuenow="50"></div>';
    expect(detectActiveWork(document)).toEqual({ busy: true, reasons: ['processing'] });
  });

  it('prevents reload loops for the same worker transition inside cooldown window', () => {
    expect(canReloadForControllerChange('/sw.js?v=2', 30000)).toBe(true);
    recordUpdateReloadIntent('/sw.js?v=2');
    expect(canReloadForControllerChange('/sw.js?v=2', 30000)).toBe(true); // intent alone does not block first reload
    markControllerReloadExecuted('/sw.js?v=2');
    expect(canReloadForControllerChange('/sw.js?v=2', 30000)).toBe(false);
    // A subsequent distinct worker transition is allowed again.
    expect(canReloadForControllerChange('/sw.js?v=3', 30000)).toBe(true);
    expect(window.sessionStorage.getItem(SW_RELOAD_GUARD_KEY)).toBeTruthy();
  });
});

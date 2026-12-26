import { afterEach, expect, it, vi } from 'vitest';
import { sanitizeEventPayload, setAnalyticsConsent } from '../utils/analytics.js';
import { validPublisher, isEditorialPlacement } from '../utils/adScriptLoader.js';
import { CUSTOMER_KEY } from '../utils/customerSession.js';

const key = 'formzilo.consent.v1';
afterEach(() => {
  setAnalyticsConsent(false);
  localStorage.removeItem(key);
  localStorage.removeItem(CUSTOMER_KEY);
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('rejects personal data even inside allowed properties and excludes unmeasured tools', () => {
  for (const id of ['doc-pdf-compressor', 'resume-maker', 'private.pdf', 'custom-kb-resizer?secret']) {
    expect(sanitizeEventPayload('tool_started', { toolId:id }).ok).toBe(false);
  }
  expect(sanitizeEventPayload('tool_started', {
    toolId:'formzilo-flow', language:'secret', errorCode:'filename', category:'secret', outcome:'private',
  }).props).toEqual({toolId:'formzilo-flow'});
});

it('rejects invalid publishers and excludes all but the exact editorial index', () => {
  for (const client of ['', 'invalid', 'ca-pub-', 'ca-pub-0000000000000000']) {
    expect(validPublisher(client, '')).toBe(false);
  }
  for (const route of ['/blog/a','/blog?private','/flow','/ta/resume-maker','/hi/custom-kb-resizer','/browsing-centre','/sign-pdf']) {
    expect(isEditorialPlacement(route)).toBe(false);
  }
  expect(isEditorialPlacement('/ta/blog/')).toBe(true);
});

it('aborts pending posts, forgets duplicates and invalidates old completions across grants', async () => {
  vi.stubEnv('VITE_ANALYTICS_ENABLED','true');
  vi.stubEnv('VITE_PLAUSIBLE_DOMAIN','formzilo.in');
  vi.resetModules();
  const analytics = await import('../utils/analytics.js');
  const post = vi.fn(() => new Promise(() => {}));
  vi.stubGlobal('fetch',post);
  localStorage.setItem(key, JSON.stringify({decided:true,analytics:true}));
  analytics.setAnalyticsConsent(true);
  const finish = analytics.beginMeasurement('workflow_started','/flow');
  analytics.trackTool('workflow_started','/flow');
  expect(post).toHaveBeenCalledTimes(1);
  analytics.setAnalyticsConsent(false);
  expect(post.mock.calls[0][1].signal.aborted).toBe(true);
  analytics.setAnalyticsConsent(true);
  finish('workflow_completed');
  expect(post).toHaveBeenCalledTimes(1);
  analytics.trackTool('workflow_started','/flow');
  expect(post).toHaveBeenCalledTimes(2);
  localStorage.setItem(CUSTOMER_KEY,'active:1');
  analytics.trackTool('tool_view','/flow');
  expect(post.mock.calls[1][1].signal.aborted).toBe(true);
  expect(post).toHaveBeenCalledTimes(2);
});

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  ALLOWED_ANALYTICS_EVENTS,
  __resetAnalyticsForTests,
  sanitizeEventPayload,
  setAnalyticsConsent,
  trackPrivacyEvent,
} from '../utils/analytics.js';

describe('Level 22: Privacy-Safe Analytics', () => {
  beforeEach(() => {
    __resetAnalyticsForTests();
  });

  it('exposes the exact 12 allowlisted events and blocks unknown events', () => {
    expect(ALLOWED_ANALYTICS_EVENTS.size).toBe(12);
    expect(sanitizeEventPayload('custom_secret_event', {}).ok).toBe(false);
    expect(sanitizeEventPayload('tool_view', { toolId: 'custom-kb-resizer', language: 'ta' }).ok).toBe(true);
  });

  it('strips sensitive keys and sentinel values unconditionally', () => {
    const res = sanitizeEventPayload('processing_success', {
      toolId: 'custom-kb-resizer',
      category: 'pdf',
      language: 'en',
      outcome: 'ok',
      filename: 'aadhaar-123456789012.pdf',
      ocrText: 'Secret citizen data',
      query: 'my name',
      dob: '1999-01-01',
      password: 'secret-password',
      upiId: 'user@okaxis',
      errorCode: 'user@example.com',
    });
    expect(res.ok).toBe(true);
    expect(res.props).toEqual({
      toolId: 'custom-kb-resizer',
      category: 'pdf',
      language: 'en',
      outcome: 'ok',
    });
    expect(JSON.stringify(res.props)).not.toContain('aadhaar');
    expect(JSON.stringify(res.props)).not.toContain('secret');
    expect(JSON.stringify(res.props)).not.toContain('@');
  });

  it('enforces consent denied, granted, deduplication, and revoked states', () => {
    const transport = vi.fn();

    // Denied by default
    expect(trackPrivacyEvent('tool_view', { toolId: 'custom-kb-resizer' }, { transport }).sent).toBe(false);
    expect(transport).not.toHaveBeenCalled();

    // Granted -> sends once, suppresses rapid duplicate
    setAnalyticsConsent(true);
    expect(trackPrivacyEvent('tool_view', { toolId: 'custom-kb-resizer' }, { transport, now: 1000 }).sent).toBe(true);
    expect(trackPrivacyEvent('tool_view', { toolId: 'custom-kb-resizer' }, { transport, now: 1500 }).reason).toBe('duplicate-suppressed');
    expect(trackPrivacyEvent('tool_view', { toolId: 'custom-kb-resizer' }, { transport, now: 4000 }).sent).toBe(true);
    expect(transport).toHaveBeenCalledTimes(2);

    // Revoked -> blocks immediately
    setAnalyticsConsent(false);
    expect(trackPrivacyEvent('download_completed', { toolId: 'custom-kb-resizer' }, { transport, now: 5000 }).reason).toBe('consent-denied');
    expect(transport).toHaveBeenCalledTimes(2);
  });

  it('does not send externally when analytics providers are unconfigured', () => {
    setAnalyticsConsent(true);
    const res = trackPrivacyEvent('tool_started', { toolId: 'custom-kb-resizer' });
    expect(res.sent).toBe(false);
    expect(res.reason).toBe('provider-not-configured');
  });
});

import { describe, it, expect } from 'vitest';
import { runGuidedAssistant, sanitizeUserQueryForAi } from '../utils/assistantEngine.js';

describe('Phase 4: Formzilo Guided Assistant & PII Safeguards', () => {
  it('matches Tanglish/Hinglish phrases and returns deep-link tool actions', () => {
    const res = runGuidedAssistant('photo size kammi pannanum');
    expect(res.understood).toBe(true);
    expect(res.actions.length).toBeGreaterThan(0);
  });

  it('answers exam-rule queries using verifiedRules.json and never marks unverified rules verified', () => {
    const res = runGuidedAssistant('Which size does tnpsc need?');
    expect(res.understood).toBe(true);
    expect(res.verification?.status).toBe('unverified');
    expect(res.reply).toContain('NOT YET CONFIRMED');
    expect(res.verification?.sourceUrl).toContain('tnpsc.gov.in');
  });

  it('handles troubleshooting flows such as HEIC and PDF password', () => {
    const heic = runGuidedAssistant('my iphone heic photo not opening');
    expect(heic.actions.some((a) => a.to === '/heic-to-jpg')).toBe(true);

    const pdfPw = runGuidedAssistant('aadhaar pdf password locked');
    expect(pdfPw.actions.some((a) => a.to === '/unlock-pdf')).toBe(true);
  });

  it('returns fallback links when query is unrecognized', () => {
    const res = runGuidedAssistant('xyzqwertyunknown123');
    expect(res.understood).toBe(false);
    expect(res.actions.some((a) => a.to === '/all-tools')).toBe(true);
    expect(res.actions.some((a) => a.to === '/contact')).toBe(true);
  });

  it('strips emails, phone numbers, and 12-digit Aadhaar numbers before AI requests', () => {
    const cleaned = sanitizeUserQueryForAi(
      'Check 1234 5678 9012 or call 9876543210 or mail user@example.com'
    );
    expect(cleaned).not.toContain('1234 5678 9012');
    expect(cleaned).not.toContain('9876543210');
    expect(cleaned).not.toContain('user@example.com');
  });
});

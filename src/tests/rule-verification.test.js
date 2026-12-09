import { describe, it, expect } from 'vitest';
import { OFFICIAL_DOMAINS, isAllowlistedOfficialUrl } from '../config/officialDomains.js';
import {
  validateVerifiedRule,
  evaluateRuleStatus,
  getExamRuleSummary,
} from '../utils/ruleVerification.js';
import verifiedRulesData from '../data/verifiedRules.json';

describe('Phase 1: Rule Verification & Allowlist Logic', () => {
  it('accepts allowlisted official government/exam domains and rejects non-official domains', () => {
    expect(isAllowlistedOfficialUrl('https://www.tnpsc.gov.in/notice.pdf', OFFICIAL_DOMAINS)).toBe(true);
    expect(isAllowlistedOfficialUrl('https://exams.nta.ac.in/NEET/', OFFICIAL_DOMAINS)).toBe(true);
    expect(isAllowlistedOfficialUrl('https://random-coaching-blog.com/tnpsc', OFFICIAL_DOMAINS)).toBe(false);
    expect(isAllowlistedOfficialUrl('not-a-url', OFFICIAL_DOMAINS)).toBe(false);
  });

  it('requires complete evidence, allowlisted URL, and verifiedOn for verified rules', () => {
    const validRule = {
      status: 'verified',
      sourceUrl: 'https://www.tnpsc.gov.in/document.pdf',
      sourceDocTitle: 'TNPSC Group 4 Notification',
      verifiedBy: 'Reviewer',
      verifiedOn: '2026-12-01',
      evidence: {
        type: 'official-pdf',
        pageOrSection: 'Page 4, Section 12',
        contentHash: 'abc123',
      },
    };
    expect(validateVerifiedRule(validRule).valid).toBe(true);

    const missingEvidence = { ...validRule, evidence: { type: 'official-pdf', pageOrSection: '', contentHash: '' } };
    expect(validateVerifiedRule(missingEvidence).valid).toBe(false);

    const badDomain = { ...validRule, sourceUrl: 'https://unofficial-blog.in/tnpsc' };
    expect(validateVerifiedRule(badDomain).valid).toBe(false);
  });

  it('downgrades verified rules older than 90 days or with open monitor alerts to needs-recheck', () => {
    const now = new Date('2026-12-09T00:00:00Z');
    const fresh = evaluateRuleStatus(
      { status: 'verified', verifiedOn: '2026-11-01', sourceUrl: 'https://www.tnpsc.gov.in/' },
      { now }
    );
    expect(fresh.effectiveStatus).toBe('verified');

    const stale = evaluateRuleStatus(
      { status: 'verified', verifiedOn: '2026-06-01', sourceUrl: 'https://www.tnpsc.gov.in/' },
      { now }
    );
    expect(stale.effectiveStatus).toBe('needs-recheck');
    expect(stale.reason).toBe('review-cycle-expired');

    const alerted = evaluateRuleStatus(
      { status: 'verified', verifiedOn: '2026-12-05', sourceUrl: 'https://www.tnpsc.gov.in/', examSlug: 'tnpsc' },
      { now, openMonitorAlerts: [{ examSlug: 'tnpsc', resolved: false }] }
    );
    expect(alerted.effectiveStatus).toBe('needs-recheck');
    expect(alerted.reason).toBe('open-monitor-alert');
  });

  it('seeds all initial exam rules as unverified with zero pre-marked verified rules', () => {
    const summary = getExamRuleSummary('tnpsc', verifiedRulesData);
    expect(summary.overallStatus).toBe('unverified');
    expect(summary.rules.length).toBeGreaterThan(0);
    for (const exam of Object.values(verifiedRulesData.exams)) {
      for (const r of exam.rules) {
        expect(r.status).toBe('unverified');
      }
    }
  });
});

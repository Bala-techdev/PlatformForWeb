import { OFFICIAL_DOMAINS, REVIEW_DAYS, isAllowlistedOfficialUrl } from '../config/officialDomains.js';

export const RULE_STATUS_LABELS = {
  verified: 'Verified from official notice',
  'needs-recheck': 'Needs re-check - confirm on official site',
  unverified: 'Not yet confirmed - always check the latest official notification',
};

export function formatMonthYear(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function daysBetweenIso(fromIso, toDate = new Date()) {
  if (!fromIso) return Infinity;
  const from = new Date(fromIso);
  if (Number.isNaN(from.getTime())) return Infinity;
  return Math.floor((toDate.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Validates that a rule marked "verified" has complete evidence, allowlisted domain, and verifiedOn.
 */
export function validateVerifiedRule(rule, allowlist = OFFICIAL_DOMAINS) {
  const errors = [];
  if (!rule || typeof rule !== 'object') {
    return { valid: false, errors: ['Rule entry must be an object'] };
  }
  if (rule.status !== 'verified') {
    return { valid: true, errors: [] };
  }
  if (!isAllowlistedOfficialUrl(rule.sourceUrl, allowlist)) {
    errors.push(`sourceUrl "${rule.sourceUrl || ''}" is not on OFFICIAL_DOMAINS allowlist`);
  }
  if (!rule.verifiedOn) {
    errors.push('verifiedOn date is required for verified rules');
  }
  if (!rule.verifiedBy) {
    errors.push('verifiedBy is required for verified rules');
  }
  if (!rule.sourceDocTitle) {
    errors.push('sourceDocTitle is required for verified rules');
  }
  const ev = rule.evidence;
  if (!ev || typeof ev !== 'object') {
    errors.push('evidence object is required for verified rules');
  } else {
    if (ev.type !== 'official-page' && ev.type !== 'official-pdf') {
      errors.push('evidence.type must be "official-page" or "official-pdf"');
    }
    if (!ev.pageOrSection) {
      errors.push('evidence.pageOrSection is required');
    }
    if (!ev.contentHash) {
      errors.push('evidence.contentHash is required');
    }
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Computes the effective runtime status of a rule, downgrading stale or monitor-flagged rules.
 */
export function evaluateRuleStatus(
  rule,
  { now = new Date(), reviewDays = REVIEW_DAYS, openMonitorAlerts = [] } = {}
) {
  if (!rule) {
    return { effectiveStatus: 'unverified', reason: 'missing-rule', daysSinceVerified: Infinity };
  }
  if (rule.status === 'unverified') {
    return { effectiveStatus: 'unverified', reason: 'not-yet-verified', daysSinceVerified: Infinity };
  }
  if (rule.status === 'needs-recheck') {
    return {
      effectiveStatus: 'needs-recheck',
      reason: 'marked-needs-recheck',
      daysSinceVerified: daysBetweenIso(rule.verifiedOn, now),
    };
  }

  const days = daysBetweenIso(rule.verifiedOn, now);
  if (days > reviewDays) {
    return {
      effectiveStatus: 'needs-recheck',
      reason: 'review-cycle-expired',
      daysSinceVerified: days,
    };
  }

  const hasOpenAlert = Array.isArray(openMonitorAlerts) && openMonitorAlerts.some((alert) => {
    if (!alert || alert.resolved) return false;
    if (alert.examSlug && rule.examSlug && alert.examSlug === rule.examSlug) return true;
    if (alert.url && rule.sourceUrl && alert.url === rule.sourceUrl) return true;
    return false;
  });

  if (hasOpenAlert) {
    return {
      effectiveStatus: 'needs-recheck',
      reason: 'open-monitor-alert',
      daysSinceVerified: days,
    };
  }

  return {
    effectiveStatus: 'verified',
    reason: 'verified-and-current',
    daysSinceVerified: days,
  };
}

/**
 * Summarizes all rules for an exam slug so UI components can display consistent badges and dates.
 */
export function getExamRuleSummary(examSlug, verifiedRulesDoc, monitorStatusMap = {}, now = new Date()) {
  const examEntry = verifiedRulesDoc?.exams?.[examSlug] || null;
  const rules = examEntry?.rules || [];
  const openAlerts = verifiedRulesDoc?.openMonitorAlerts || [];

  const evaluated = rules.map((r) => ({
    ...r,
    evaluation: evaluateRuleStatus({ ...r, examSlug }, { now, openMonitorAlerts: openAlerts }),
  }));

  const anyNeedsRecheck = evaluated.some((r) => r.evaluation.effectiveStatus === 'needs-recheck');
  const allVerified = evaluated.length > 0 && evaluated.every((r) => r.evaluation.effectiveStatus === 'verified');
  const anyVerified = evaluated.some((r) => r.evaluation.effectiveStatus === 'verified');

  const overallStatus = anyNeedsRecheck
    ? 'needs-recheck'
    : allVerified
    ? 'verified'
    : anyVerified
    ? 'needs-recheck'
    : 'unverified';

  const verifiedDates = evaluated
    .map((r) => r.verifiedOn)
    .filter(Boolean)
    .sort()
    .reverse();

  const monitorEntry = monitorStatusMap?.[examSlug] || monitorStatusMap?.[examEntry?.sourceId] || null;

  return {
    examSlug,
    overallStatus,
    rulesLastVerified: verifiedDates[0] || null,
    monitorLastChecked: monitorEntry?.lastChecked || null,
    monitorStatus: monitorEntry?.status || 'pending',
    rules: evaluated,
  };
}

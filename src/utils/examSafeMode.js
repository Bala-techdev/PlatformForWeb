import verifiedRulesData from '../data/verifiedRules.json';
import { liveOnly } from './imageReview.js';
import { getExamRuleSummary } from './ruleVerification.js';

/**
 * Audit classifications from docs/v3/25-4-verification-matrix.json for rules
 * confirmed OUTDATED (superseded by portal live capture) or CONFLICTING
 * (conflicting portal/notification summaries).
 *
 * This map contains NO fabricated citations, dates, or content hashes.
 * Once a rule is genuinely verified with archived evidence + SHA-256 hash in
 * src/data/verifiedRules.json (passing scripts/check-rules.mjs),
 * getSlotSafeMode() automatically restores that slot to verified-official mode.
 */
export const EXAM_RULE_AUDIT_FLAGS = {
  // OUTDATED — portal live photograph capture replaces static photo upload (15 rules / 5 kits)
  'ssc-cgl:photo-dimensions': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'ssc-cgl:photo-file-size': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'ssc-cgl:photo-dpi-format': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'ssc-chsl:photo-dimensions': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'ssc-chsl:photo-file-size': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'ssc-chsl:photo-dpi-format': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'ssc-gd:photo-dimensions': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'ssc-gd:photo-file-size': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'ssc-gd:photo-dpi-format': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'rrb-ntpc:photo-dimensions': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'rrb-ntpc:photo-file-size': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'rrb-ntpc:photo-dpi-format': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'rrb-group-d:photo-dimensions': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'rrb-group-d:photo-file-size': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },
  'rrb-group-d:photo-dpi-format': { status: 'OUTDATED', note: 'Official portal uses live photograph capture instead of static photo uploads.' },

  // CONFLICTING — differing or mode-dependent specifications found in review (11 rules / 8 kits)
  'tnpsc:photo-dimensions': { status: 'CONFLICTING', note: 'Portal summaries vary across notifications/OTR guides. Enter exact pixel/KB values from your active TNPSC notice.' },
  'tnpsc:signature-dimensions': { status: 'CONFLICTING', note: 'Conflicting historical values found. Confirm exact signature dimensions in your active TNPSC notice.' },
  'tnpsc-group-4:photo-dimensions': { status: 'CONFLICTING', note: 'Portal summaries vary across TNPSC OTR/Group 4 notices. Enter values from your active notification PDF.' },
  'upsc:photo-dimensions': { status: 'CONFLICTING', note: 'UPSC CAF instructions may require live capture alongside uploaded JPG rules. Confirm current limits on upsconline.nic.in.' },
  'upsc:signature-dimensions': { status: 'CONFLICTING', note: 'Triple-signature vertical layout and pixel bounds vary by cycle. Confirm exact requirements on upsconline.nic.in.' },
  'neet-ug:signature-file-size': { status: 'CONFLICTING', note: 'Conflicting signature KB ranges reported across bulletins. Confirm exact limits in the active NEET UG bulletin.' },
  'tnea:signature-file-size': { status: 'CONFLICTING', note: 'Conflicting signature KB limits reported across notices. Confirm exact limits on tneaonline.org.' },
  'pan-nsdl:photo-file-size': { status: 'CONFLICTING', note: 'Limits differ between DSC mode and e-Sign/online mode. Confirm your chosen submission mode on Protean NSDL.' },
  'pan-nsdl:signature-file-size': { status: 'CONFLICTING', note: 'Limits differ between DSC mode and e-Sign/online mode. Confirm your chosen submission mode on Protean NSDL.' },
  'canada-ircc:photo-dimensions': { status: 'CONFLICTING', note: 'Digital photo specs differ between PR Card and Passport uploads. Enter specs for your exact IRCC application type.' },
  'cuet:signature-file-size': { status: 'CONFLICTING', note: 'Conflicting signature KB ranges reported across bulletins. Confirm exact limits in the active CUET bulletin.' },
};

export const TECHNICAL_CHECK_DISCLAIMER =
  'Technical file checks verify only pixel dimensions, bytes, format, and metadata removal against the values shown. They do not verify official eligibility or guarantee portal acceptance.';

function slotRuleKeys(slot) {
  const prefix = slot?.documentType || slot?.id || 'photo';
  return [`${prefix}-dimensions`, `${prefix}-file-size`, `${prefix}-dpi-format`];
}

/**
 * Evaluates conservative safe-mode policy for an individual exam kit slot.
 *
 * Restoration contract: once ALL 3 rule keys for a slot reach effectiveStatus === 'verified'
 * in verifiedRules.json (passing strict validateVerifiedRule evidence checks and within
 * REVIEW_DAYS with no open monitor alerts), this function automatically returns
 * mode: 'verified-official' and allowAutoPrefill: true with zero code edits.
 */
export function getSlotSafeMode(
  examSlug,
  slot,
  verifiedRulesDoc = verifiedRulesData,
  now = new Date()
) {
  const summary = getExamRuleSummary(examSlug, verifiedRulesDoc, {}, now);
  const keys = slotRuleKeys(slot);
  const slotRules = keys.map((key) => summary.rules.find((r) => r.ruleKey === key) || null);
  const allSlotVerified =
    slotRules.length === 3 &&
    slotRules.every((r) => r && r.evaluation?.effectiveStatus === 'verified');

  if (allSlotVerified) {
    return {
      mode: 'verified-official',
      auditStatus: 'VERIFIED',
      allowAutoPrefill: true,
      suppressed: false,
      badgeLabel: 'Verified from official notice',
      reason: 'All dimension, file-size, and format rules for this slot have current verified evidence.',
    };
  }

  if (slot?.documentType === 'photo' && liveOnly(examSlug)) {
    return {
      mode: 'live-capture-only',
      auditStatus: 'OUTDATED',
      allowAutoPrefill: false,
      suppressed: true,
      badgeLabel: 'Live capture only (preset suppressed)',
      reason:
        'Static photo upload preset suppressed: this authority uses live photograph capture on its portal. Follow the active official notification.',
    };
  }

  const flaggedEntries = keys
    .map((key) => EXAM_RULE_AUDIT_FLAGS[`${examSlug}:${key}`])
    .filter(Boolean);
  const conflict = flaggedEntries.find((entry) => entry.status === 'CONFLICTING');
  if (conflict) {
    return {
      mode: 'manual-safe-mode',
      auditStatus: 'CONFLICTING',
      allowAutoPrefill: false,
      suppressed: true,
      badgeLabel: 'Conflicting — preset suppressed',
      reason: conflict.note,
    };
  }

  const outdated = flaggedEntries.find((entry) => entry.status === 'OUTDATED');
  if (outdated) {
    return {
      mode: 'manual-safe-mode',
      auditStatus: 'OUTDATED',
      allowAutoPrefill: false,
      suppressed: true,
      badgeLabel: 'Outdated — preset suppressed',
      reason: outdated.note,
    };
  }

  const anyNeedsRecheck = slotRules.some((r) => r?.evaluation?.effectiveStatus === 'needs-recheck');
  if (anyNeedsRecheck) {
    return {
      mode: 'manual-safe-mode',
      auditStatus: 'UNVERIFIED',
      allowAutoPrefill: false,
      suppressed: true,
      badgeLabel: 'Needs re-check — manual input',
      reason:
        'Previous verification requires re-checking against the active official notification. Enter current requirements manually.',
    };
  }

  return {
    mode: 'manual-safe-mode',
    auditStatus: 'UNVERIFIED',
    allowAutoPrefill: false,
    suppressed: false,
    badgeLabel: 'Unverified — manual input',
    reason:
      'Not yet verified against an archived official notification. Enter the exact dimensions and KB limits from your current official notice.',
  };
}

export function getExamSafeModeSummary(
  exam,
  verifiedRulesDoc = verifiedRulesData,
  now = new Date()
) {
  const slots = Array.isArray(exam?.slots) ? exam.slots : [];
  const statuses = slots.map((slot) => ({
    slotId: slot.id,
    documentType: slot.documentType,
    ...getSlotSafeMode(exam.slug, slot, verifiedRulesDoc, now),
  }));
  return {
    examSlug: exam?.slug || '',
    allVerified: statuses.length > 0 && statuses.every((s) => s.allowAutoPrefill),
    hasLiveCapturePhoto: statuses.some((s) => s.mode === 'live-capture-only'),
    hasConflictingSlots: statuses.some((s) => s.auditStatus === 'CONFLICTING'),
    hasOutdatedSlots: statuses.some((s) => s.auditStatus === 'OUTDATED'),
    unverifiedSlotCount: statuses.filter((s) => !s.allowAutoPrefill).length,
    slots: statuses,
  };
}

export function formatSafeSlotSummary(
  examSlug,
  slot,
  verifiedRulesDoc = verifiedRulesData,
  now = new Date()
) {
  const safety = getSlotSafeMode(examSlug, slot, verifiedRulesDoc, now);
  if (safety.allowAutoPrefill) {
    const dpiText = slot.dpi ? `, ${slot.dpi} DPI` : '';
    return `${slot.widthPx} × ${slot.heightPx} px • ${slot.minKB}–${slot.maxKB} KB • ${slot.outputFormat || 'JPG'}${dpiText}`;
  }
  if (safety.mode === 'live-capture-only') {
    return 'Live capture on official portal — static upload preset suppressed';
  }
  if (safety.auditStatus === 'CONFLICTING') {
    return 'Conflicting values suppressed — confirm exact limits in active official notice';
  }
  return 'Unverified — enter exact dimensions, KB range, and format from active official notice';
}

/**
 * Validates user-supplied manual requirements before enabling ImageEditorPanel.
 */
export function validateManualSlotInput(raw = {}) {
  const widthPx = Number(raw.widthPx);
  const heightPx = Number(raw.heightPx);
  const minKB = raw.minKB === '' || raw.minKB == null ? 0 : Number(raw.minKB);
  const maxKB = Number(raw.maxKB);
  const dpi = raw.dpi === '' || raw.dpi == null ? 200 : Number(raw.dpi);
  const outputFormat = String(raw.outputFormat || 'JPG').toUpperCase() === 'PNG' ? 'PNG' : 'JPG';

  const errors = [];
  if (!Number.isInteger(widthPx) || widthPx < 32 || widthPx > 4000) {
    errors.push('Enter a whole-number Width between 32 and 4000 px.');
  }
  if (!Number.isInteger(heightPx) || heightPx < 32 || heightPx > 4000) {
    errors.push('Enter a whole-number Height between 32 and 4000 px.');
  }
  if (!Number.isFinite(minKB) || minKB < 0 || minKB > 10000) {
    errors.push('Min KB must be 0 or greater (leave blank if no minimum is stated).');
  }
  if (!Number.isFinite(maxKB) || maxKB <= 0 || maxKB > 10000) {
    errors.push('Enter a positive Max KB limit (up to 10000 KB).');
  }
  if (Number.isFinite(minKB) && Number.isFinite(maxKB) && minKB > maxKB) {
    errors.push('Min KB cannot exceed Max KB.');
  }
  if (!Number.isFinite(dpi) || dpi < 72 || dpi > 600) {
    errors.push('DPI must be between 72 and 600 (leave blank for 200 DPI default metadata).');
  }

  if (errors.length > 0) {
    return { valid: false, errors, config: null };
  }

  return {
    valid: true,
    errors: [],
    config: {
      widthPx,
      heightPx,
      minKB,
      maxKB,
      dpi: Math.round(dpi),
      outputFormat,
      requiresNameDate: Boolean(raw.requiresNameDate),
    },
  };
}

// Withhold complete instructions. Replacing individual numbers leaves misleading
// fragments such as "between the notice limit and 45 KB" or a false guarantee.
const uploadClaim = /\d\s*(?:[×x:]\s*\d|(?:kb|mb|px|pixels?|dpi|mm|cm|inch(?:es)?)\b)|\b(?:guarantee[sd]?|auto(?:matically)?[- ]?(?:resize|crop|apply)|preset|passport[- ]size|postcard[- ]size)\b/i;

export function sanitizeUnverifiedExamText(text, rulesVerified = false) {
  const raw = String(text || '');
  if (rulesVerified || !uploadClaim.test(raw)) return raw;
  return 'Confirm the upload requirements in the current official notice before preparing your file.';
}

// The visible guide and FAQ schema must use the same selection. Keep reference
// links and unrelated study material, and let the layout supply its manual guide.
export function safeExamGuide(detail, rulesVerified) {
  if (!detail || rulesVerified) return detail;
  const safe = (entry) => {
    const text = typeof entry === 'string' ? entry : Object.values(entry).join(' ');
    // Qualitative upload instructions can be equally specific (ink, dress,
    // background, date strip, file format). Defer these to the current notice.
    return !uploadClaim.test(text) &&
      !/\b(?:photos?|photographs?|signatures?|ink|portrait|background|thumb|jpg|jpeg|png|dpi|pixels?|dimensions?|biometric|headwear|crop|webcam|selfie|stamp|upload limits?)\b/i.test(text);
  };
  return {
    ...detail,
    overview: detail.overview?.filter(safe),
    applicationSteps: detail.applicationSteps?.filter(safe),
    preparationTips: detail.preparationTips?.filter(safe),
    portalQuirks: detail.portalQuirks?.filter(safe),
    commonRejectionReasons: detail.commonRejectionReasons?.filter(safe),
    faqs: detail.faqs?.filter(safe),
  };
}

import { getSlotSafeMode } from './examSafeMode.js';
import { liveOnly } from './imageReview.js';
import { getExamRuleSummary } from './ruleVerification.js';
import { OFFICIAL_DOMAINS, isAllowlistedOfficialUrl } from '../config/officialDomains.js';

export const REQUIREMENT_SCHEMA_VERSION = 2;

export const TAMIL_NADU_EXAM_SLUGS = new Set([
  'tnpsc',
  'tnpsc-group-4',
  'tnea',
  'tnusrb',
  'trb',
]);

export const TAMIL_INSTRUCTIONS_BY_SLUG = {
  tnpsc:
    'TNPSC ஒரு முறைப் பதிவு (OTR): சமீபத்திய அறிவிப்பின்படி புகைப்படம் மற்றும் கையொப்ப அளவுகளை tnpsc.gov.in இல் சரிபார்த்த பிறகே பதிவேற்றவும்.',
  'tnpsc-group-4':
    'TNPSC குரூப் 4 / VAO: புகைப்படத்தில் பெயர் மற்றும் தேதி (DD-MM-YYYY) தேவையா என்பதை தற்போதைய அதிகாரப்பூர்வ அறிவிப்பில் உறுதிசெய்யவும்.',
  tnea:
    'TNEA பொறியியல் கலந்தாய்வு: பாஸ்போர்ட் புகைப்படம், கையொப்பம் மற்றும் மதிப்பெண் சான்றிதழ்களை tneaonline.org வழிகாட்டுதலின்படி சரிபார்க்கவும்.',
  tnusrb:
    'TNUSRB சீருடைப் பணியாளர் தேர்வு: வெள்ளைப் பின்னணியில் தெளிவான புகைப்படம் மற்றும் கையொப்பத்தை tnusrb.tn.gov.in அறிவிப்புடன் ஒப்பிடவும்.',
  trb:
    'TRB ஆசிரியர் தேர்வு வாரியம்: பதிவேற்றும் முன் trb.tn.gov.in இல் வெளியிடப்பட்ட தற்போதைய அறிவிப்பின் கோப்பு அளவை உறுதிசெய்யவும்.',
};

function findSlot(exam, type) {
  return (exam?.slots || []).find((s) => s.documentType === type) || null;
}

function formatSlotReq(slot) {
  if (!slot) return null;
  return {
    id: slot.id,
    documentType: slot.documentType || slot.id,
    label: slot.label,
    widthPx: slot.widthPx,
    heightPx: slot.heightPx,
    minKB: slot.minKB,
    maxKB: slot.maxKB,
    dpi: slot.dpi || null,
    outputFormat: slot.outputFormat || 'JPG',
    requiresNameDate: Boolean(slot.requiresNameDate),
    notes: slot.notes || '',
  };
}

/**
 * Builds a versioned (v2) exam/application requirement record from the actual
 * tool registry, verifiedRules.json, and ruleChanges.json without inventing facts.
 */
export function buildExamRequirementRecord(exam, verifiedRulesDoc = null, ruleChangesDoc = null, now = new Date()) {
  if (!exam || !exam.slug) return null;
  const summary = verifiedRulesDoc
    ? getExamRuleSummary(exam.slug, verifiedRulesDoc, {}, now)
    : { overallStatus: 'unverified', rulesLastVerified: null, rules: [] };
  const ruleEntry = verifiedRulesDoc?.exams?.[exam.slug] || null;
  const firstRule = (ruleEntry?.rules || [])[0] || null;

  const changeHistory = [];
  for (const r of ruleEntry?.rules || []) {
    for (const entry of r.changeLog || []) {
      changeHistory.push({ ruleKey: r.ruleKey, ...entry });
    }
  }
  for (const c of ruleChangesDoc?.changes || []) {
    if (c?.examSlug === exam.slug) changeHistory.push(c);
  }

  return {
    schemaVersion: REQUIREMENT_SCHEMA_VERSION,
    slug: exam.slug,
    canonicalPath: exam.canonicalPath || `/exam-kits/${exam.slug}`,
    authority: exam.conductingBody || exam.fullName || exam.name,
    examination: exam.name,
    fullName: exam.fullName || exam.name,
    category: exam.category || 'Exam',
    applicationCycle: exam.notificationYear ? String(exam.notificationYear) : null,
    notificationTitle: firstRule?.sourceDocTitle || null,
    notificationNumber: firstRule?.notificationNo || null,
    officialUrl: exam.officialSourceUrl || ruleEntry?.suggestedOfficialSite || null,
    directDocumentUrl: firstRule?.sourceUrl && firstRule.sourceUrl !== exam.officialSourceUrl
      ? firstRule.sourceUrl
      : null,
    pageNumber: firstRule?.evidence?.pageOrSection || null,
    verificationDate: summary.rulesLastVerified || null,
    effectivePeriod: null,
    photoRequirements: formatSlotReq(findSlot(exam, 'photo')),
    signatureRequirements: formatSlotReq(findSlot(exam, 'signature')),
    declarationRequirements: formatSlotReq(findSlot(exam, 'declaration')),
    thumbImpressionRequirements: formatSlotReq(findSlot(exam, 'thumb')),
    supportingDocuments: (exam.slots || [])
      .filter((s) => !['photo', 'signature', 'declaration', 'thumb'].includes(s.documentType))
      .map(formatSlotReq)
      .filter(Boolean),
    liveCaptureRequirement: liveOnly(exam.slug),
    verificationStatus: summary.overallStatus || 'unverified',
    changeHistory,
    tamilInstructions: TAMIL_INSTRUCTIONS_BY_SLUG[exam.slug] || null,
  };
}

/**
 * Validates structural and evidence integrity for a v2 requirement record.
 */
export function validateExamRequirementRecord(record, allowlist = OFFICIAL_DOMAINS) {
  const errors = [];
  const warnings = [];
  if (!record || typeof record !== 'object') {
    return { valid: false, errors: ['Requirement record must be an object'], warnings };
  }
  if (record.schemaVersion !== REQUIREMENT_SCHEMA_VERSION) {
    errors.push(`Expected schemaVersion ${REQUIREMENT_SCHEMA_VERSION}`);
  }
  if (!record.slug) errors.push('Missing slug');
  if (!record.examination) errors.push('Missing examination name');
  if (!record.authority) errors.push('Missing authority');
  if (!record.officialUrl) {
    warnings.push('Missing officialUrl');
  } else if (!isAllowlistedOfficialUrl(record.officialUrl, allowlist)) {
    warnings.push(`officialUrl "${record.officialUrl}" is not on OFFICIAL_DOMAINS allowlist`);
  }
  if (!['verified', 'needs-recheck', 'unverified'].includes(record.verificationStatus)) {
    errors.push(`Invalid verificationStatus "${record.verificationStatus}"`);
  }
  if (record.verificationStatus === 'verified' && !record.verificationDate) {
    errors.push('Verified record must include verificationDate');
  }
  if (record.verificationStatus === 'verified' && !record.notificationTitle) {
    errors.push('Verified record must include notificationTitle');
  }
  for (const key of ['photoRequirements', 'signatureRequirements', 'declarationRequirements', 'thumbImpressionRequirements']) {
    const slot = record[key];
    if (!slot) continue;
    if (!Number.isFinite(slot.widthPx) || slot.widthPx <= 0 || !Number.isFinite(slot.heightPx) || slot.heightPx <= 0) {
      errors.push(`${key} has invalid pixel dimensions`);
    }
    if (!Number.isFinite(slot.minKB) || !Number.isFinite(slot.maxKB) || slot.minKB > slot.maxKB) {
      errors.push(`${key} has invalid KB range`);
    }
  }
  return { valid: errors.length === 0, errors, warnings };
}

function summarizeSlot(slot) {
  if (!slot) return 'Not listed in preset';
  const dpi = slot.dpi ? `, ${slot.dpi} DPI` : '';
  return `${slot.widthPx} × ${slot.heightPx} px | ${slot.minKB}–${slot.maxKB} KB (${slot.outputFormat}${dpi})`;
}

/**
 * Produces side-by-side comparison rows for any two exam/application records.
 * Pass { safeMode: true, verifiedRulesDoc } in user-facing UI to suppress
 * outdated, conflicting, and unverified preset values.
 */
export function compareExamRequirements(recordA, recordB, options = {}) {
  if (!recordA || !recordB) return [];
  const { safeMode = false, verifiedRulesDoc = null, now = new Date() } = options;

  const formatSlotForCompare = (record, slot) => {
    if (!slot) return 'Not listed in preset';
    if (!safeMode) return summarizeSlot(slot);
    const safety = getSlotSafeMode(record.slug, slot, verifiedRulesDoc, now);
    if (safety.allowAutoPrefill) return summarizeSlot(slot);
    if (safety.mode === 'live-capture-only') return 'Live capture on portal (preset suppressed)';
    if (safety.auditStatus === 'CONFLICTING') return 'Conflicting — confirm in active official notice';
    return 'Unverified — confirm in active official notice';
  };

  const extraSlotForCompare = (record) => {
    const slot = record.thumbImpressionRequirements || record.declarationRequirements;
    if (!slot) return '—';
    return formatSlotForCompare(record, slot);
  };

  return [
    { label: 'Authority', a: recordA.authority, b: recordB.authority },
    { label: 'Category', a: recordA.category, b: recordB.category },
    { label: 'Photo', a: formatSlotForCompare(recordA, recordA.photoRequirements), b: formatSlotForCompare(recordB, recordB.photoRequirements) },
    { label: 'Signature', a: formatSlotForCompare(recordA, recordA.signatureRequirements), b: formatSlotForCompare(recordB, recordB.signatureRequirements) },
    { label: 'Thumb / Declaration', a: extraSlotForCompare(recordA), b: extraSlotForCompare(recordB) },
    { label: 'Live Capture Flag', a: recordA.liveCaptureRequirement ? 'Live capture on portal' : 'Check active official notice', b: recordB.liveCaptureRequirement ? 'Live capture on portal' : 'Check active official notice' },
    { label: 'Verification Status', a: recordA.verificationStatus, b: recordB.verificationStatus },
    { label: 'Official URL', a: recordA.officialUrl || '—', b: recordB.officialUrl || '—' },
  ];
}

export function buildExamKitChecklist(record) {
  if (!record) return [];
  const items = [];
  for (const slot of [record.photoRequirements, record.signatureRequirements, record.declarationRequirements, record.thumbImpressionRequirements, ...(record.supportingDocuments || [])]) {
    if (!slot) continue;
    items.push({
      id: slot.id,
      label: `${slot.label}: ${slot.widthPx} × ${slot.heightPx} px, ${slot.minKB}–${slot.maxKB} KB (${slot.outputFormat}${slot.dpi ? `, ${slot.dpi} DPI` : ''})`,
    });
  }
  if (record.officialUrl) {
    items.push({
      id: 'official-verify',
      label: `Verify active notification rules at ${record.officialUrl}`,
    });
  }
  return items;
}

/**
 * Generates a privacy-safe plain-text manifest for application-specific kit ZIP exports.
 */
export function buildKitManifestText(record, readyOutputs = []) {
  const lines = [
    `Formzilo Application Kit — ${record?.fullName || record?.examination || 'Exam Kit'}`,
    `Schema Version: v${REQUIREMENT_SCHEMA_VERSION}`,
    `Verification Status: ${record?.verificationStatus || 'unverified'}`,
    `Mode: ${record?.verificationStatus === 'verified' ? 'Verified official rule' : 'Manual safe mode (user-entered requirements)'}`,
    `Official Source: ${record?.officialUrl || 'Check official portal'}`,
    `Note: Prepared 100% locally in browser. Technical file checks do not verify official eligibility or guarantee portal acceptance. Always confirm final values in the active official notification.`,
    '',
    'Prepared Files:',
  ];
  for (const entry of readyOutputs) {
    const name = entry?.output?.outputFileName || 'file';
    const bytes = entry?.output?.blob?.size;
    lines.push(`- ${name}${Number.isFinite(bytes) ? ` (${(bytes / 1024).toFixed(1)} KB)` : ''}`);
  }
  return lines.join('\n') + '\n';
}

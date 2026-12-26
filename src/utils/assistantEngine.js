import { EXAMS } from '../data/exams.js';
import { FEATURE_REGISTRY, searchRegistry } from '../data/featureRegistry.js';
import verifiedRulesData from '../data/verifiedRules.json';
import guidesData from '../data/guides.json';
import { getExamRuleSummary } from './ruleVerification.js';
import { liveOnly } from './imageReview.js';
import { getSlotSafeMode } from './examSafeMode.js';
import { readCompatStorage, writeCompatStorage } from './localStorageCompat.js';

export const ASSISTANT_FEEDBACK_KEY = 'formzilo.assistantFeedback.v1';
const LEGACY_ASSISTANT_FEEDBACK_KEY = 'examsnap.assistantFeedback.v1';

const SYNONYM_MAP = {
  kammi: 'compress resize reduce kb',
  chota: 'compress resize reduce kb',
  chhota: 'compress resize reduce kb',
  kurai: 'compress resize reduce kb',
  kuraiya: 'compress resize reduce kb',
  alavu: 'size dimensions pixel kb',
  kaiyezhuthu: 'signature',
  kayyezhuthu: 'signature',
  hastakshar: 'signature',
  photo: 'photo portrait image',
  padam: 'photo image',
  tasveer: 'photo image',
  kaagidham: 'document pdf',
  dastavez: 'document pdf',
  aadhar: 'aadhaar',
  adhaar: 'aadhaar',
  vayasu: 'age eligibility',
  umar: 'age eligibility',
  velai: 'exam job',
  naukri: 'exam job',
};

function expandQueryWithSynonyms(raw) {
  const tokens = String(raw || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const expanded = new Set(tokens);
  for (const t of tokens) {
    if (SYNONYM_MAP[t]) {
      for (const s of SYNONYM_MAP[t].split(' ')) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

/**
 * Strips emails, phone numbers, and 12-digit Aadhaar-like numbers before any optional Layer B request.
 */
export function sanitizeUserQueryForAi(text) {
  return String(text || '')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email-removed]')
    .replace(/\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, '[phone-removed]')
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[id-removed]')
    .trim()
    .slice(0, 500);
}

const TROUBLESHOOTING_FLOWS = [
  {
    id: 'file-too-large',
    triggers: ['too large', 'file big', 'size high', 'reduce size', 'heavy file', 'exceeds mb', 'file size error'],
    title: 'Troubleshooting: File Too Large',
    reply:
      'To shrink an oversized file cleanly in your browser: for JPG photos/signatures use Custom KB Resizer; for scanned PDFs use PDF Compressor (try Strong mode for scanned certificates under 200 KB).',
    actions: [
      { to: '/custom-kb-resizer', label: 'Open Custom KB Resizer' },
      { to: '/pdf-compressor', label: 'Open PDF Compressor' },
    ],
  },
  {
    id: 'photo-rejected',
    triggers: ['photo rejected', 'rejected', 'not accepted', 'blur', 'shadow', 'background'],
    title: 'Troubleshooting: Photo Rejected or Unclear',
    reply:
      'Run your photo through Smart Exam Photo Checker first to inspect blur, brightness, background uniformity, pixels, and KB size. If the background is dark or uneven, clean it with Photo Background Tools.',
    actions: [
      { to: '/photo-checker', label: 'Check Photo Quality' },
      { to: '/photo-background', label: 'Fix Photo Background' },
    ],
  },
  {
    id: 'target-kb-not-reached',
    triggers: ['target kb', 'min kb', 'minimum kb', 'not reaching', 'kb not reached', 'cannot reach'],
    title: 'Troubleshooting: Target KB Not Reached',
    reply:
      'If an image cannot reach the minimum KB, the pixel dimensions or source detail may be too small. Use Custom KB Resizer with "Exact Pixel" mode or upload a higher-resolution original photo.',
    actions: [
      { to: '/custom-kb-resizer', label: 'Open Custom KB Resizer' },
      { to: '/dpi-changer', label: 'Check DPI Settings' },
    ],
  },
  {
    id: 'heic-not-opening',
    triggers: ['heic', 'heif', 'iphone photo', 'apple photo', 'not opening'],
    title: 'Troubleshooting: HEIC / iPhone Photo Not Opening',
    reply:
      'iPhones save photos in HEIC format, which government portals reject. Convert HEIC to standard JPG locally using our HEIC to JPG Converter.',
    actions: [
      { to: '/heic-to-jpg', label: 'Convert HEIC to JPG' },
    ],
  },
  {
    id: 'pdf-password',
    triggers: ['password', 'locked pdf', 'e-aadhaar password', 'protected pdf', 'unlock'],
    title: 'Troubleshooting: Password-Protected PDF (e.g. e-Aadhaar)',
    reply:
      'Locked PDFs (like UIDAI e-Aadhaar) must be unlocked locally in your browser before compressing or merging. Use Unlock PDF first, then Compress Aadhaar PDF.',
    actions: [
      { to: '/unlock-pdf', label: 'Unlock PDF Locally' },
      { to: '/compress-aadhaar-pdf', label: 'Compress Aadhaar PDF' },
    ],
  },
];

function findMatchingExam(tokens) {
  const joined = tokens.join(' ');
  // Prefer longest/exact slug or name match
  let best = null;
  let bestScore = 0;
  for (const exam of EXAMS) {
    const slugTokens = exam.slug.split('-');
    const nameLower = exam.name.toLowerCase();
    let score = 0;
    if (joined.includes(nameLower)) score += 10;
    if (joined.includes(exam.slug)) score += 10;
    for (const st of slugTokens) {
      if (st.length >= 3 && tokens.includes(st)) score += 4;
    }
    if (score > bestScore) {
      bestScore = score;
      best = exam;
    }
  }
  return bestScore >= 4 ? best : null;
}

/**
 * Layer A: Deterministic, offline-capable guided assistant response.
 */
export function runGuidedAssistant(query) {
  const raw = String(query || '').trim();
  if (!raw) {
    return {
      mode: 'guided',
      reply: 'Pick a quick action below or type what you want to prepare (e.g. "TNPSC photo", "Compress PDF 200KB", "HEIC to JPG").',
      actions: [
        { to: '/custom-kb-resizer', label: 'Resize Photo' },
        { to: '/pdf-compressor', label: 'Compress PDF' },
        { to: '/all-tools', label: 'Browse All Tools' },
      ],
      guides: [],
      verification: null,
      understood: true,
    };
  }

  const lower = raw.toLowerCase();
  const tokens = expandQueryWithSynonyms(raw);

  // 1. Check troubleshooting decision trees first
  for (const flow of TROUBLESHOOTING_FLOWS) {
    if (flow.triggers.some((tr) => lower.includes(tr))) {
      return {
        mode: 'guided',
        title: flow.title,
        reply: flow.reply,
        actions: flow.actions,
        guides: [
          { to: '/blog/avoid-common-application-rejections', label: 'Avoid Common Application Rejections' },
        ],
        verification: null,
        understood: true,
      };
    }
  }

  // 2. Check if user is asking about a specific exam's rules/sizes
  const matchedExam = findMatchingExam(tokens);
  if (matchedExam) {
    const summary = getExamRuleSummary(matchedExam.slug, verifiedRulesData);
    const isVerified = summary.overallStatus === 'verified';
    const hasLivePhoto = liveOnly(matchedExam.slug);
    const slotPreview = isVerified
      ? (matchedExam.slots || [])
          .map((s) => `${s.label}: ${s.widthPx}×${s.heightPx} px (${s.minKB}–${s.maxKB} KB)`)
          .join('; ')
      : (matchedExam.slots || [])
          .map((s) => {
            const safety = getSlotSafeMode(matchedExam.slug, s, verifiedRulesData);
            return `${s.label}: ${safety.badgeLabel}`;
          })
          .join('; ');

    const reply = isVerified
      ? `${matchedExam.fullName} rules are verified from the official notice (${summary.rulesLastVerified}): ${slotPreview}.`
      : `${matchedExam.fullName} rules are currently NOT YET CONFIRMED against an active official PDF. ${hasLivePhoto ? 'Note: This authority uses live photograph capture on its portal, so static photo upload presets are suppressed. ' : ''}Unverified, outdated, and conflicting specifications are withheld from automatic defaults (${slotPreview}). Confirm exact requirements on the official portal and enter them manually in Formzilo.`;

    return {
      mode: 'guided',
      title: `${matchedExam.name} Specifications`,
      reply,
      verification: {
        status: summary.overallStatus,
        sourceUrl: matchedExam.officialSourceUrl,
        notificationYear: matchedExam.notificationYear,
        rulesLastVerified: summary.rulesLastVerified,
        monitorLastChecked: summary.monitorLastChecked,
      },
      actions: [
        { to: matchedExam.canonicalPath, label: `Open ${matchedExam.name} Kit` },
        { to: '/photo-checker', label: 'Check My Photo' },
        { to: '/exam-checklist', label: 'Exam Document Checklist' },
      ],
      guides: [
        { to: '/how-we-verify', label: 'How Formzilo Verifies Rules' },
      ],
      understood: true,
    };
  }

  // 3. Search featureRegistry using expanded tokens
  const scored = FEATURE_REGISTRY.map((item) => {
    let score = 0;
    const hay = `${item.title} ${item.shortDescription} ${(item.searchKeywords || []).join(' ')} ${item.route}`.toLowerCase();
    for (const tok of tokens) {
      if (tok.length >= 2 && hay.includes(tok)) {
        score += item.title.toLowerCase().includes(tok) ? 5 : 2;
      }
    }
    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (b.item.popularity || 0) - (a.item.popularity || 0));

  const matches = searchRegistry(raw);
  if (matches.length) {
    const routes = new Set(matches.map(item => item.route));
    const remaining = scored.filter(entry => !routes.has(entry.item.route));
    scored.splice(0, scored.length, ...matches.map(item => ({ item, score: 5 })), ...remaining);
  }
  if (scored.length > 0 && scored[0].score >= 4) {
    const topTools = scored
      .filter((s) => s.item.category !== 'Learn')
      .slice(0, 3)
      .map((s) => ({ to: s.item.href || s.item.route, label: s.item.title }));
    const topGuides = guidesData.guides
      .filter((g) => tokens.some((t) => t.length >= 3 && g.title.toLowerCase().includes(t)))
      .slice(0, 2)
      .map((g) => ({ to: `/blog/${g.slug}`, label: g.title }));

    const primary = scored[0].item;
    return {
      mode: 'guided',
      title: primary.title,
      reply: primary.shortDescription,
      actions: topTools.length > 0 ? topTools : [{ to: primary.route, label: `Open ${primary.title}` }],
      guides: topGuides,
      verification: null,
      understood: true,
    };
  }

  // 4. Fallback when not understood
  return {
    mode: 'guided',
    title: 'Could not match a specific tool',
    reply:
      'Try searching in the All Tools directory or report a missing exam rule/problem via our Contact page.',
    actions: [
      { to: '/all-tools', label: 'Browse All Tools' },
      { to: '/exam-kits', label: 'View Exam Kits' },
      { to: '/contact', label: 'Report a Problem' },
    ],
    guides: [{ to: '/blog', label: 'Browse Guides' }],
    verification: null,
    understood: false,
  };
}

export function saveAssistantFeedback(query, vote) {
  if (typeof window === 'undefined') return;
  try {
    const list = JSON.parse(
      readCompatStorage(ASSISTANT_FEEDBACK_KEY, LEGACY_ASSISTANT_FEEDBACK_KEY) || '[]'
    );
    list.unshift({ query: String(query || '').slice(0, 120), vote, at: new Date().toISOString() });
    writeCompatStorage(
      ASSISTANT_FEEDBACK_KEY,
      JSON.stringify(list.slice(0, 50)),
      LEGACY_ASSISTANT_FEEDBACK_KEY
    );
  } catch {
    // ignore
  }
}

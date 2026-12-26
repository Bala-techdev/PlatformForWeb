import { customerStorage } from './customerSession.js';
import { readCompatStorage } from './localStorageCompat.js';

export const MY_EXAMS_STORAGE_KEY = 'formzilo.myExams.v1';
export const LEGACY_MY_EXAMS_STORAGE_KEY = 'examsnap.myExams.v1';
export const PROFILE_STORAGE_KEY = 'formzilo.profile.v1';
export const LEGACY_PROFILE_STORAGE_KEY = 'examsnap.profile.v1';

export const APPLICATION_STATUSES = [
  { id: 'planning', label: 'Planning' },
  { id: 'applying', label: 'Applying' },
  { id: 'applied', label: 'Applied' },
  { id: 'fee-paid', label: 'Fee Paid' },
  { id: 'hall-ticket-downloaded', label: 'Hall Ticket Downloaded' },
  { id: 'exam-done', label: 'Exam Done' },
];

/**
 * Validates that a value is a real calendar date in strict YYYY-MM-DD format.
 */
export function isValidIsoDate(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

function getExportTargetDate(item) {
  if (isValidIsoDate(item?.lastDate)) return item.lastDate.trim();
  if (isValidIsoDate(item?.examDate)) return item.examDate.trim();
  return '';
}

function toIcsDate(isoDate) {
  return String(isoDate || '').replace(/-/g, '').slice(0, 8);
}

function addDaysIcs(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return '';
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10).replace(/-/g, '');
}

function escapeIcsText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Generates an .ics calendar file string locally with 3-day and 1-day reminders.
 * Returns null if neither lastDate nor examDate is a valid YYYY-MM-DD calendar date.
 */
export function generateNotificationIcs(item) {
  const targetDate = getExportTargetDate(item);
  if (!targetDate) return null;

  const dtStart = toIcsDate(targetDate);
  const dtEnd = addDaysIcs(targetDate, 1) || dtStart;
  const uid = `${item?.id || 'exam'}-${dtStart}@formzilo.in`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const title = item?.exam || item?.notificationTitle || 'Exam Deadline';
  const officialUrl = item?.officialLink || item?.sourceUrl || '';
  const description = [
    item?.notificationTitle || title,
    officialUrl ? `Official link: ${officialUrl}` : '',
    'Always verify exact dates and timings on the official site.',
  ]
    .filter(Boolean)
    .join('\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Formzilo//Exam Notifications//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${escapeIcsText(`${title} — Last Date / Reminder`)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    ...(officialUrl ? [`URL:${officialUrl}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`3 days left: ${title} (verify on official site)`)}`,
    'TRIGGER:-P3D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`1 day left: ${title} (verify on official site)`)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Builds a Google Calendar reminder URL.
 * Returns null if neither lastDate nor examDate is a valid YYYY-MM-DD calendar date.
 */
export function buildGoogleCalendarUrl(item) {
  const targetDate = getExportTargetDate(item);
  if (!targetDate) return null;

  const dtStart = toIcsDate(targetDate);
  const dtEnd = addDaysIcs(targetDate, 1) || dtStart;
  const title = `${item?.exam || 'Exam'} — Official Deadline Reminder`;
  const details = `${item?.notificationTitle || ''}\nOfficial site: ${item?.officialLink || ''}\nAlways verify exact dates on the official site.`.trim();

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${dtStart}/${dtEnd}`,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function getDaysUntilDate(isoDate, now = new Date()) {
  if (!isValidIsoDate(isoDate)) return null;
  const target = new Date(`${isoDate.trim()}T23:59:59`);
  if (Number.isNaN(target.getTime())) return null;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetStart = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((targetStart.getTime() - todayStart.getTime()) / 86400000);
}

/**
 * Returns saved exams whose verified or user-tracked lastDate closes within `withinDays` (0..withinDays).
 */
export function getClosingSoonSavedExams(savedExams = [], catalogNotifications = [], now = new Date(), withinDays = 3) {
  const catalogById = new Map(catalogNotifications.map((n) => [n.id, n]));
  const matches = [];

  for (const saved of savedExams) {
    const cat = catalogById.get(saved.id);
    const effectiveLastDate =
      (isValidIsoDate(saved.lastDate) ? saved.lastDate : '') ||
      (cat?.verificationStatus === 'verified' && isValidIsoDate(cat?.lastDate) ? cat.lastDate : '');
    const daysLeft = getDaysUntilDate(effectiveLastDate, now);
    if (daysLeft !== null && daysLeft >= 0 && daysLeft <= withinDays) {
      matches.push({
        ...saved,
        lastDate: effectiveLastDate,
        daysLeft,
      });
    }
  }
  return matches.sort((a, b) => a.daysLeft - b.daysLeft);
}

export function loadSavedExams() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = readCompatStorage(MY_EXAMS_STORAGE_KEY, LEGACY_MY_EXAMS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedExams(list) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    customerStorage().setItem(MY_EXAMS_STORAGE_KEY, JSON.stringify(list));
    if (LEGACY_MY_EXAMS_STORAGE_KEY && LEGACY_MY_EXAMS_STORAGE_KEY !== MY_EXAMS_STORAGE_KEY) {
      customerStorage().removeItem(LEGACY_MY_EXAMS_STORAGE_KEY);
    }
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save to browser storage.' };
  }
  try {
    window.dispatchEvent(new CustomEvent('formzilo:myexams-updated'));
  } catch {
    // Ignore custom event errors
  }
  return { ok: true };
}

export function loadLocalProfile() {
  if (typeof window === 'undefined') {
    return { candidateName: '', preferredExamIds: [], defaultPhotoPreset: 'tnpsc' };
  }
  try {
    const raw = readCompatStorage(PROFILE_STORAGE_KEY, LEGACY_PROFILE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      candidateName: parsed?.candidateName || '',
      preferredExamIds: Array.isArray(parsed?.preferredExamIds) ? parsed.preferredExamIds : [],
      defaultPhotoPreset: parsed?.defaultPhotoPreset || 'tnpsc',
    };
  } catch {
    return { candidateName: '', preferredExamIds: [], defaultPhotoPreset: 'tnpsc' };
  }
}

export function saveLocalProfile(profile) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    customerStorage().setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    if (LEGACY_PROFILE_STORAGE_KEY && LEGACY_PROFILE_STORAGE_KEY !== PROFILE_STORAGE_KEY) {
      customerStorage().removeItem(LEGACY_PROFILE_STORAGE_KEY);
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save profile to browser storage.' };
  }
}

export const DEFAULT_CHECKLIST = {
  photoReady: false,
  signatureReady: false,
  idReady: false,
  feePaid: false,
};

const CHECKLIST_LABELS = {
  photoReady: 'Photograph',
  signatureReady: 'Signature',
  idReady: 'ID / Supporting Document',
  feePaid: 'Application Fee',
};

/**
 * Computes readiness progress, missing items, and deadline state for a tracked application.
 */
export function computeApplicationReadiness(item, now = new Date()) {
  const checklist = { ...DEFAULT_CHECKLIST, ...(item?.checklist || {}) };
  const keys = Object.keys(DEFAULT_CHECKLIST);
  const completed = keys.filter((k) => Boolean(checklist[k])).length;
  const missingItems = keys.filter((k) => !checklist[k]).map((k) => CHECKLIST_LABELS[k] || k);
  const percent = Math.round((completed / keys.length) * 100);

  const effectiveDate = isValidIsoDate(item?.lastDate)
    ? item.lastDate.trim()
    : isValidIsoDate(item?.examDate)
      ? item.examDate.trim()
      : '';
  const deadlineDaysLeft = effectiveDate ? getDaysUntilDate(effectiveDate, now) : null;
  const deadlineState =
    deadlineDaysLeft === null
      ? 'none'
      : deadlineDaysLeft < 0
        ? 'overdue'
        : deadlineDaysLeft === 0
          ? 'today'
          : deadlineDaysLeft <= 3
            ? 'urgent'
            : 'upcoming';

  return {
    total: keys.length,
    completed,
    percent,
    missingItems,
    deadlineDaysLeft,
    deadlineState,
    dateSource: effectiveDate ? (item?.dateVerified ? 'verified' : 'user-entered') : 'unset',
  };
}

/**
 * Safely updates a matching tracked exam checklist slot from a compatible tool.
 * Stores boolean status and numeric validation summary ONLY — never file bytes or names.
 */
export function markExamChecklistSlotReady(examSlug, documentType, validationSummary = null) {
  if (typeof window === 'undefined' || !examSlug) return { ok: false, updated: 0 };
  const key =
    documentType === 'photo'
      ? 'photoReady'
      : documentType === 'signature'
        ? 'signatureReady'
        : 'idReady';
  const list = loadSavedExams();
  let updated = 0;
  const today = new Date().toISOString().slice(0, 10);
  const slugLower = String(examSlug).toLowerCase();

  const next = list.map((item) => {
    const matches =
      String(item.id || '').toLowerCase() === slugLower ||
      String(item.examSlug || '').toLowerCase() === slugLower ||
      String(item.kitPath || '').toLowerCase().includes(slugLower);
    if (!matches) return item;
    updated += 1;
    const prevSummaries =
      item.validationSummaries && typeof item.validationSummaries === 'object'
        ? item.validationSummaries
        : {};
    const safeSummary =
      validationSummary && typeof validationSummary === 'object'
        ? {
            width: Number(validationSummary.width) || null,
            height: Number(validationSummary.height) || null,
            bytes: Number(validationSummary.bytes) || null,
            updatedAt: today,
          }
        : null;
    return {
      ...item,
      checklist: { ...DEFAULT_CHECKLIST, ...(item.checklist || {}), [key]: true },
      ...(safeSummary ? { validationSummaries: { ...prevSummaries, [key]: safeSummary } } : {}),
      updatedAt: today,
    };
  });

  if (updated > 0) {
    const saved = saveSavedExams(next);
    return { ...saved, updated };
  }
  return { ok: true, updated: 0 };
}

/**
 * Clears all local application tracking and profile preferences safely.
 */
export function clearAllApplicationData() {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    customerStorage().removeItem(MY_EXAMS_STORAGE_KEY);
    customerStorage().removeItem(LEGACY_MY_EXAMS_STORAGE_KEY);
    customerStorage().removeItem(PROFILE_STORAGE_KEY);
    customerStorage().removeItem(LEGACY_PROFILE_STORAGE_KEY);
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to clear browser storage.' };
  }
  try {
    window.dispatchEvent(new CustomEvent('formzilo:myexams-updated'));
  } catch {
    // Ignore custom event errors
  }
  return { ok: true };
}

/**
 * Serializes local readiness data without any binary or identity file contents.
 */
export function exportApplicationDataJson(savedExams = [], profile = null) {
  return JSON.stringify(
    {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      savedExams: Array.isArray(savedExams) ? savedExams : [],
      profile: profile || { candidateName: '', preferredExamIds: [], defaultPhotoPreset: 'tnpsc' },
    },
    null,
    2
  );
}

/**
 * Validates and sanitizes an imported JSON backup, stripping invalid dates and binary payloads.
 */
export function parseImportedApplicationData(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'Backup file is empty.' };
  }
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Backup file is not valid JSON.' };
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.savedExams)) {
    return { ok: false, error: 'Backup must contain a savedExams array.' };
  }
  // Reject the whole backup instead of replacing a good list with filtered rows.
  const ids = new Set();
  for (const [index, item] of parsed.savedExams.entries()) {
    if (typeof item?.exam !== 'string' || !item.exam.trim()) {
      return { ok: false, error: 'Invalid exam in backup row ' + (index + 1) + '.' };
    }
    const id = String(item.id || ('imported-' + index));
    if (ids.has(id)) return { ok: false, error: 'Duplicate exam ID in backup.' };
    ids.add(id);
  }
  const savedExams = parsed.savedExams.map((item, index) => ({
      id: String(item.id || ('imported-' + index)),
      exam: String(item.exam).trim(),
      officialLink: typeof item.officialLink === 'string' ? item.officialLink.trim() : '',
      kitPath: typeof item.kitPath === 'string' ? item.kitPath.trim() : '/exam-kits',
      status: APPLICATION_STATUSES.some((s) => s.id === item.status) ? item.status : 'planning',
      lastDate: isValidIsoDate(item.lastDate) ? item.lastDate.trim() : '',
      examDate: isValidIsoDate(item.examDate) ? item.examDate.trim() : '',
      dateVerified: false, // A user backup cannot authenticate a notification.
      notes: typeof item.notes === 'string' ? item.notes : '',
      checklist: {
        photoReady: item.checklist?.photoReady === true,
        signatureReady: item.checklist?.signatureReady === true,
        idReady: item.checklist?.idReady === true,
        feePaid: item.checklist?.feePaid === true,
      },
      updatedAt: isValidIsoDate(item.updatedAt) ? item.updatedAt.trim() : new Date().toISOString().slice(0, 10),
    }));
  const profile = {
    candidateName: typeof parsed.profile?.candidateName === 'string' ? parsed.profile.candidateName.slice(0, 120) : '',
    preferredExamIds: Array.isArray(parsed.profile?.preferredExamIds) ? parsed.profile.preferredExamIds.filter((x) => typeof x === 'string') : [],
    defaultPhotoPreset: typeof parsed.profile?.defaultPhotoPreset === 'string' ? parsed.profile.defaultPhotoPreset : 'tnpsc',
  };
  return { ok: true, savedExams, profile };
}

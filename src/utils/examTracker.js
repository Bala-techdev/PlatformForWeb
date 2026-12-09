export const MY_EXAMS_STORAGE_KEY = 'examsnap.myExams.v1';
export const PROFILE_STORAGE_KEY = 'examsnap.profile.v1';

export const APPLICATION_STATUSES = [
  { id: 'planning', label: 'Planning' },
  { id: 'applying', label: 'Applying' },
  { id: 'applied', label: 'Applied' },
  { id: 'fee-paid', label: 'Fee Paid' },
  { id: 'hall-ticket-downloaded', label: 'Hall Ticket Downloaded' },
  { id: 'exam-done', label: 'Exam Done' },
];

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
 */
export function generateNotificationIcs(item) {
  const targetDate = item?.lastDate || item?.examDate || new Date().toISOString().slice(0, 10);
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

export function buildGoogleCalendarUrl(item) {
  const targetDate = item?.lastDate || item?.examDate || new Date().toISOString().slice(0, 10);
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
  if (!isoDate) return null;
  const target = new Date(`${isoDate}T23:59:59`);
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
      saved.lastDate || (cat?.verificationStatus === 'verified' ? cat?.lastDate : '');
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
    const raw = window.localStorage.getItem(MY_EXAMS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedExams(list) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MY_EXAMS_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('examsnap:myexams-updated'));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalProfile() {
  if (typeof window === 'undefined') {
    return { candidateName: '', preferredExamIds: [], defaultPhotoPreset: 'tnpsc' };
  }
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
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
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

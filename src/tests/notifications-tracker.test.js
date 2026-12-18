import { describe, it, expect } from 'vitest';
import {
  buildGoogleCalendarUrl,
  generateNotificationIcs,
  getClosingSoonSavedExams,
} from '../utils/examTracker.js';

describe('Phase 2: Notifications .ics & Deadline Banner Logic', () => {
  it('generates valid .ics calendar content with 3-day and 1-day VALARM reminders and official link', () => {
    const ics = generateNotificationIcs({
      id: 'tnpsc-group4',
      exam: 'TNPSC Group 4',
      notificationTitle: 'TNPSC Group IV Recruitment',
      officialLink: 'https://www.tnpsc.gov.in/',
      lastDate: '2026-12-20',
    });

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261220');
    expect(ics).toContain('TRIGGER:-P3D');
    expect(ics).toContain('TRIGGER:-P1D');
    expect(ics).toContain('https://www.tnpsc.gov.in/');
    expect(ics).toContain('Always verify exact dates and timings on the official site.');
  });

  it('builds a Google Calendar reminder URL containing official verification note', () => {
    const url = buildGoogleCalendarUrl({
      exam: 'UPSC CSE',
      notificationTitle: 'UPSC Civil Services',
      officialLink: 'https://upsc.gov.in/',
      lastDate: '2026-12-25',
    });
    expect(url).toContain('https://calendar.google.com/calendar/render');
    expect(url).toContain('20261225%2F20261226');
    expect(url).toContain('upsc.gov.in');
  });

  it('detects saved exams closing within 3 days while ignoring unverified catalog dates', () => {
    const now = new Date('2026-12-09T10:00:00Z');
    const saved = [
      { id: 'ex1', exam: 'Exam A', lastDate: '2026-12-11' },
      { id: 'ex2', exam: 'Exam B', lastDate: '2026-12-12' },
      { id: 'ex3', exam: 'Exam C', lastDate: '2026-12-20' },
      { id: 'unverified-cat', exam: 'Unverified Exam', lastDate: '' },
    ];
    const catalog = [
      { id: 'unverified-cat', verificationStatus: 'unverified', lastDate: '2026-12-10' },
    ];

    const soon = getClosingSoonSavedExams(saved, catalog, now, 3);
    expect(soon.map((s) => s.id)).toEqual(['ex1', 'ex2']);
    expect(soon[0].daysLeft).toBe(2);
    expect(soon[1].daysLeft).toBe(3);
  });

  it('returns null instead of today’s date when generating ICS or Google Calendar URLs without a valid ISO date', () => {
    expect(generateNotificationIcs({ exam: 'SSC CGL', lastDate: '', examDate: '' })).toBeNull();
    expect(generateNotificationIcs({ exam: 'SSC CGL', lastDate: '2026-02-30' })).toBeNull();
    expect(buildGoogleCalendarUrl({ exam: 'SSC CGL', lastDate: '' })).toBeNull();
    expect(buildGoogleCalendarUrl({ exam: 'SSC CGL', lastDate: 'not-a-date' })).toBeNull();
  });
});

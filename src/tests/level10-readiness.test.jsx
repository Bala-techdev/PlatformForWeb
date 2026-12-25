import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  clearAllApplicationData,
  computeApplicationReadiness,
  exportApplicationDataJson,
  isValidIsoDate,
  loadSavedExams,
  markExamChecklistSlotReady,
  parseImportedApplicationData,
  saveSavedExams,
} from '../utils/examTracker.js';

describe('Level 10: Application Readiness Dashboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates date boundaries accurately (leap years, invalid dates, overdue/today/urgent/upcoming)', () => {
    expect(isValidIsoDate('2024-02-29')).toBe(true);
    expect(isValidIsoDate('2026-02-29')).toBe(false);
    expect(isValidIsoDate('2026-02-30')).toBe(false);

    const now = new Date('2026-12-25T12:00:00');
    expect(computeApplicationReadiness({ lastDate: '2026-12-24', checklist: {} }, now).deadlineState).toBe('overdue');
    expect(computeApplicationReadiness({ lastDate: '2026-12-25', checklist: {} }, now).deadlineState).toBe('today');
    expect(computeApplicationReadiness({ lastDate: '2026-12-27', checklist: {} }, now).deadlineState).toBe('urgent');
    expect(computeApplicationReadiness({ lastDate: '2027-01-10', checklist: {} }, now).deadlineState).toBe('upcoming');
    expect(computeApplicationReadiness({ lastDate: '', checklist: {} }, now).deadlineState).toBe('none');
  });

  it('tracks readiness progress, missing items, and verified vs user-entered date sources', () => {
    const partial = computeApplicationReadiness({
      lastDate: '2026-12-30',
      dateVerified: false,
      checklist: { photoReady: true, signatureReady: true, idReady: false, feePaid: false },
    }, new Date('2026-12-25T12:00:00'));
    expect(partial.completed).toBe(2);
    expect(partial.total).toBe(4);
    expect(partial.percent).toBe(50);
    expect(partial.missingItems).toEqual(['ID / Supporting Document', 'Application Fee']);
    expect(partial.dateSource).toBe('user-entered');

    const verified = computeApplicationReadiness({
      lastDate: '2026-12-30',
      dateVerified: true,
      checklist: { photoReady: true, signatureReady: true, idReady: true, feePaid: true },
    }, new Date('2026-12-25T12:00:00'));
    expect(verified.percent).toBe(100);
    expect(verified.missingItems).toEqual([]);
    expect(verified.dateSource).toBe('verified');
  });

  it('auto-updates matching exam checklist metadata without storing file bytes', () => {
    saveSavedExams([
      {
        id: 'tnpsc',
        exam: 'TNPSC',
        kitPath: '/tnpsc-photo-resizer',
        status: 'planning',
        checklist: { photoReady: false, signatureReady: false, idReady: false, feePaid: false },
      },
    ]);
    const res = markExamChecklistSlotReady('tnpsc', 'photo', { width: 276, height: 354, bytes: 32768 });
    expect(res.ok).toBe(true);
    expect(res.updated).toBe(1);

    const updated = loadSavedExams();
    expect(updated[0].checklist.photoReady).toBe(true);
    expect(updated[0].validationSummaries.photoReady.width).toBe(276);
    expect(updated[0].validationSummaries.photoReady.height).toBe(354);
    expect(updated[0].validationSummaries.photoReady.bytes).toBe(32768);
    expect(JSON.stringify(updated)).not.toContain('data:image');
  });

  it('exports, validates imports, rejects corrupt JSON, and clears all application data', () => {
    const exported = exportApplicationDataJson(
      [{ id: 'a', exam: 'TNPSC', status: 'applied', lastDate: '2026-12-31', checklist: { photoReady: true } }],
      { candidateName: 'Test Candidate', preferredExamIds: ['tnpsc'], defaultPhotoPreset: 'tnpsc' }
    );
    const parsed = parseImportedApplicationData(exported);
    expect(parsed.ok).toBe(true);
    expect(parsed.savedExams[0].exam).toBe('TNPSC');
    expect(parsed.savedExams[0].checklist.photoReady).toBe(true);

    expect(parseImportedApplicationData('not-json').ok).toBe(false);
    expect(parseImportedApplicationData('{}').ok).toBe(false);

    const badDate = parseImportedApplicationData(
      JSON.stringify({ savedExams: [{ exam: 'SSC', lastDate: '2026-02-30' }] })
    );
    expect(badDate.ok).toBe(true);
    expect(badDate.savedExams[0].lastDate).toBe('');

    saveSavedExams(parsed.savedExams);
    expect(loadSavedExams().length).toBe(1);
    const cleared = clearAllApplicationData();
    expect(cleared.ok).toBe(true);
    expect(loadSavedExams()).toEqual([]);
  });

  it('handles storage failures gracefully without crashing', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const res = saveSavedExams([{ id: 'x', exam: 'UPSC' }]);
    expect(res.ok).toBe(false);
    expect(res.error).toContain('QuotaExceededError');
    spy.mockRestore();
  });
});

import { renderToString } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { EXAMS } from '../data/exams.js';
import verifiedRules from '../data/verifiedRules.json';
import ruleChanges from '../data/ruleChanges.json';
import {
  REQUIREMENT_SCHEMA_VERSION,
  TAMIL_NADU_EXAM_SLUGS,
  buildExamKitChecklist,
  buildExamRequirementRecord,
  buildKitManifestText,
  compareExamRequirements,
  validateExamRequirementRecord,
} from '../utils/examRequirementSchema.js';
import { ExamRequirementComparison } from '../components/ExamRequirementComparison.jsx';

describe('Level 9: Exam and Application Kits (v2 Requirement Schema)', () => {
  it('builds and validates a v2 requirement record for every discovered kit (29 kits)', () => {
    expect(EXAMS.length).toBeGreaterThanOrEqual(29);
    const seen = new Set();

    for (const exam of EXAMS) {
      expect(seen.has(exam.slug)).toBe(false);
      seen.add(exam.slug);

      const record = buildExamRequirementRecord(exam, verifiedRules, ruleChanges);
      expect(record.schemaVersion).toBe(REQUIREMENT_SCHEMA_VERSION);
      expect(record.examination).toBe(exam.name);
      expect(record.officialUrl).toBeTruthy();

      const validation = validateExamRequirementRecord(record);
      expect(validation.valid).toBe(true);
      expect(validation.errors).toEqual([]);

      // Unverified rules must never claim verified status without evidence
      if (record.verificationStatus === 'verified') {
        expect(record.verificationDate).toBeTruthy();
        expect(record.notificationTitle).toBeTruthy();
      }
    }
  });

  it('rejects malformed or falsely verified requirement records', () => {
    const bad = validateExamRequirementRecord({
      schemaVersion: 2,
      slug: 'fake',
      examination: 'Fake',
      authority: 'Fake',
      officialUrl: 'https://www.tnpsc.gov.in/',
      verificationStatus: 'verified',
      verificationDate: null,
      notificationTitle: null,
      photoRequirements: { widthPx: 0, heightPx: 100, minKB: 50, maxKB: 20 },
    });
    expect(bad.valid).toBe(false);
    expect(bad.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('provides Tamil instructions for relevant Tamil Nadu exams only', () => {
    for (const slug of TAMIL_NADU_EXAM_SLUGS) {
      const exam = EXAMS.find((e) => e.slug === slug);
      expect(exam).toBeTruthy();
      const rec = buildExamRequirementRecord(exam, verifiedRules, ruleChanges);
      expect(rec.tamilInstructions).toBeTruthy();
    }
    const upsc = buildExamRequirementRecord(
      EXAMS.find((e) => e.slug === 'upsc'),
      verifiedRules,
      ruleChanges
    );
    expect(upsc.tamilInstructions).toBeNull();
  });

  it('compares two exam kits side by side and builds privacy-safe checklist & ZIP manifest', () => {
    const tnpsc = buildExamRequirementRecord(EXAMS.find((e) => e.slug === 'tnpsc'), verifiedRules, ruleChanges);
    const ibps = buildExamRequirementRecord(EXAMS.find((e) => e.slug === 'ibps-po'), verifiedRules, ruleChanges);
    const rows = compareExamRequirements(tnpsc, ibps);
    expect(rows.length).toBeGreaterThanOrEqual(7);
    expect(rows.find((r) => r.label === 'Photo')?.a).toContain('276 × 354 px');
    expect(rows.find((r) => r.label === 'Thumb / Declaration')?.b).toContain('240 × 240 px');

    const checklist = buildExamKitChecklist(tnpsc);
    expect(checklist.length).toBeGreaterThanOrEqual(2);

    const manifest = buildKitManifestText(tnpsc, [
      { output: { outputFileName: 'tnpsc-photo.jpg', blob: { size: 32768 } } },
    ]);
    expect(manifest).toContain('Schema Version: v2');
    expect(manifest).toContain('tnpsc-photo.jpg (32.0 KB)');
    expect(manifest).toContain('https://www.tnpsc.gov.in/');
  });

  it('renders ExamRequirementComparison cleanly with selectors and table', () => {
    const html = renderToString(<ExamRequirementComparison defaultA="tnpsc" defaultB="upsc" />);
    expect(html).toContain('Compare Exam &amp; Application Kit Requirements');
    expect(html).toContain('First Exam / Portal');
    expect(html).toContain('Second Exam / Portal');
    expect(html).toContain('Photo');
  });
});

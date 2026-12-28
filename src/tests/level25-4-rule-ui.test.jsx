import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('Level 25.4: Exam Rule Verification Matrix & Honest Unverified UI', () => {
  it('accounts for all 231 rules across 29 kits with zero fabricated VERIFIED statuses', () => {
    const matrix = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'docs/v3/25-4-verification-matrix.json'), 'utf8')
    );
    const verifiedRules = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'src/data/verifiedRules.json'), 'utf8')
    );

    const expectedTotal = Object.values(verifiedRules.exams).reduce(
      (sum, exam) => sum + exam.rules.length,
      0
    );
    expect(matrix.totalExams).toBe(29);
    expect(matrix.totalRules).toBe(expectedTotal);
    expect(matrix.rules).toHaveLength(231);

    const sumCounts = Object.values(matrix.summaryCounts).reduce((a, b) => a + b, 0);
    expect(sumCounts).toBe(231);
    expect(matrix.summaryCounts.VERIFIED).toBe(0);

    // Every row includes required provenance fields.
    const validStatuses = new Set(['VERIFIED', 'OUTDATED', 'CONFLICTING', 'UNVERIFIED', 'NOT APPLICABLE']);
    for (const row of matrix.rules) {
      expect(validStatuses.has(row.status)).toBe(true);
      expect(row.authority).toBeTruthy();
      expect(row.examination).toBeTruthy();
      expect(row.ruleKey).toBeTruthy();
      expect(row.requirement).toBeTruthy();
      expect(row.officialSourceUrl).toMatch(/^https:\/\//);
      expect(row.verificationDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('prevents unverified presets from displaying authoritative compliance claims', () => {
    const badge = fs.readFileSync(path.join(ROOT, 'src/components/RuleVerificationBadge.jsx'), 'utf8');
    const layout = fs.readFileSync(path.join(ROOT, 'src/components/ToolPageLayout.jsx'), 'utf8');
    const workspace = fs.readFileSync(path.join(ROOT, 'src/components/ExamKitWorkspace.jsx'), 'utf8');

    expect(badge).not.toContain('Official baseline specification');
    expect(badge).not.toContain('Standard Portal Format');
    expect(badge).toContain('Unverified preparation preset');

    expect(layout).not.toContain('Standard Portal Format');
    expect(layout).not.toContain('Standard baseline specifications');
    expect(layout).not.toContain('140 × 60 px (3.5 × 1.5 cm)');
    expect(layout).not.toContain('230 × 75 px (6.0 × 2.0 cm)');
    expect(layout).toContain('rowVerified ? tr(slot.notes) : tr(slotSafety.reason)');

    expect(workspace).not.toContain('aria-label="Verified"');
    expect(workspace).toContain('liveOnly(preset.slug)');
  });
});

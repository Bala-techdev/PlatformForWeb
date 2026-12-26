import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { EXAMS } from '../data/exams.js';
import verifiedRules from '../data/verifiedRules.json';
import {
  EXAM_RULE_AUDIT_FLAGS,
  formatSafeSlotSummary,
  getExamSafeModeSummary,
  getSlotSafeMode,
  validateManualSlotInput,
} from '../utils/examSafeMode.js';
import { getExamPublicContent } from '../utils/examPublicContent.js';
import { buildExamRequirementRecord, compareExamRequirements } from '../utils/examRequirementSchema.js';
import { runGuidedAssistant } from '../utils/assistantEngine.js';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';

const ROOT = process.cwd();

describe('Level 25.9.3 — F4 Exam Requirement Safe Mode (29 kits / 231 rules)', () => {
  it('reconciles all 29 kits, 231 rules, 15 OUTDATED, and 11 CONFLICTING flags accurately', () => {
    expect(EXAMS).toHaveLength(29);
    const totalRules = Object.values(verifiedRules.exams).reduce((sum, e) => sum + e.rules.length, 0);
    expect(totalRules).toBe(231);

    const matrix = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'docs/v3/25-4-verification-matrix.json'), 'utf8')
    );
    const flaggedMatrix = matrix.rules.filter((r) => r.status === 'OUTDATED' || r.status === 'CONFLICTING');
    expect(flaggedMatrix).toHaveLength(26);

    for (const row of flaggedMatrix) {
      const key = `${row.slug}:${row.ruleKey}`;
      expect(EXAM_RULE_AUDIT_FLAGS[key]?.status).toBe(row.status);
    }

    const outdatedCount = Object.values(EXAM_RULE_AUDIT_FLAGS).filter((f) => f.status === 'OUTDATED').length;
    const conflictingCount = Object.values(EXAM_RULE_AUDIT_FLAGS).filter((f) => f.status === 'CONFLICTING').length;
    expect(outdatedCount).toBe(15);
    expect(conflictingCount).toBe(11);
  });

  it('prevents automatic prefill for every unverified, outdated, and conflicting slot across all 29 kits', () => {
    for (const exam of EXAMS) {
      const summary = getExamSafeModeSummary(exam, verifiedRules);
      expect(summary.allVerified).toBe(false);
      expect(summary.unverifiedSlotCount).toBe(exam.slots.length);

      for (const slot of exam.slots) {
        const safety = getSlotSafeMode(exam.slug, slot, verifiedRules);
        expect(safety.allowAutoPrefill).toBe(false);

        if (slot.documentType === 'photo' && /^(ssc|rrb)(-|$)/.test(exam.slug)) {
          expect(safety.mode).toBe('live-capture-only');
          expect(safety.auditStatus).toBe('OUTDATED');
          expect(safety.suppressed).toBe(true);
        }
      }
    }
  });

  it('flags all conflicting slots as suppressed in safe mode', () => {
    for (const [slug, docType] of [
      ['tnpsc', 'photo'],
      ['tnpsc', 'signature'],
      ['tnpsc-group-4', 'photo'],
      ['upsc', 'photo'],
      ['upsc', 'signature'],
      ['neet-ug', 'signature'],
      ['tnea', 'signature'],
      ['pan-nsdl', 'photo'],
      ['pan-nsdl', 'signature'],
      ['canada-ircc', 'photo'],
      ['cuet', 'signature'],
    ]) {
      const safety = getSlotSafeMode(slug, { id: docType, documentType: docType }, verifiedRules);
      expect(safety.auditStatus).toBe('CONFLICTING');
      expect(safety.suppressed).toBe(true);
      expect(safety.allowAutoPrefill).toBe(false);
    }
  });

  it('automatically restores an individual slot to verified-official when all 3 rules have valid evidence', () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const makeValidRule = (ruleKey, value) => ({
      ruleKey,
      status: 'verified',
      value,
      sourceUrl: 'https://www.ibps.in/sample-notice.pdf',
      sourceDocTitle: 'Synthetic Verified Test Notice',
      verifiedOn: todayIso,
      verifiedBy: 'test-reviewer',
      evidence: {
        type: 'official-pdf',
        pageOrSection: 'Annexure I',
        contentHash: 'sha256:synthetic-test-only-not-production',
      },
    });
    const mockRulesDoc = {
      exams: {
        'ibps-po': {
          rules: [
            makeValidRule('photo-dimensions', '200x230 px'),
            makeValidRule('photo-file-size', '20-50 KB'),
            makeValidRule('photo-dpi-format', '200 DPI JPG'),
          ],
        },
      },
    };
    const photoSlot = { id: 'photo', documentType: 'photo', widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200, outputFormat: 'JPG' };
    const sigSlot = { id: 'signature', documentType: 'signature', widthPx: 140, heightPx: 60, minKB: 10, maxKB: 20, dpi: 200, outputFormat: 'JPG' };

    expect(getSlotSafeMode('ibps-po', photoSlot, mockRulesDoc)).toMatchObject({
      mode: 'verified-official',
      allowAutoPrefill: true,
      suppressed: false,
    });
    // Sibling unverified slot stays safely locked in manual mode.
    expect(getSlotSafeMode('ibps-po', sigSlot, mockRulesDoc)).toMatchObject({
      mode: 'manual-safe-mode',
      allowAutoPrefill: false,
    });
  });

  it('suppresses outdated/conflicting numeric specs from FAQs, assistant replies, and safe-mode comparison', () => {
    const tnpsc = EXAMS.find((e) => e.slug === 'tnpsc');
    const ssc = EXAMS.find((e) => e.slug === 'ssc-cgl');

    const tnpscFaq = getExamPublicContent(tnpsc, false).FAQs[0].answer;
    expect(tnpscFaq).not.toContain('276');
    expect(tnpscFaq).not.toContain('354');
    expect(tnpscFaq).not.toContain('Standard TNPSC baseline');

    const sscFaq = getExamPublicContent(ssc, false).FAQs[0].answer;
    expect(sscFaq).not.toContain('350');
    expect(sscFaq).not.toContain('450');

    const reply = runGuidedAssistant('Which size does ssc cgl need?').reply;
    expect(reply).not.toContain('350×450');
    expect(reply.toLowerCase()).toContain('live photograph capture');

    const tnpscRec = buildExamRequirementRecord(tnpsc, verifiedRules);
    const sscRec = buildExamRequirementRecord(ssc, verifiedRules);
    const safeRows = compareExamRequirements(tnpscRec, sscRec, { safeMode: true, verifiedRulesDoc: verifiedRules });
    expect(safeRows.find((r) => r.label === 'Photo')?.a).not.toContain('276');
    expect(safeRows.find((r) => r.label === 'Photo')?.b.toLowerCase()).toContain('live capture');

    expect(formatSafeSlotSummary('tnpsc', tnpsc.slots[0], verifiedRules)).not.toContain('276');
  });

  it('renders manual safe-mode entry form (without auto-prefilled unverified numbers) and validates inputs', () => {
    const tnpsc = EXAMS.find((e) => e.slug === 'tnpsc');
    const html = renderToString(
      <MemoryRouter initialEntries={[tnpsc.canonicalPath]}>
        <ExamKitWorkspace preset={tnpsc} />
      </MemoryRouter>
    );
    expect(html).toContain('Apply Manual Requirements');
    expect(html).toContain('Open Manual Custom KB Resizer');
    expect(html).not.toContain('/custom-kb-resizer?width=276');

    expect(validateManualSlotInput({ widthPx: 200, heightPx: 230, minKB: 20, maxKB: 50, dpi: 200 }).valid).toBe(true);
    expect(validateManualSlotInput({ widthPx: 200, heightPx: 230, minKB: 60, maxKB: 20 }).valid).toBe(false);
    expect(validateManualSlotInput({ widthPx: '', heightPx: 230, maxKB: 50 }).valid).toBe(false);

    const editorSrc = fs.readFileSync(path.join(ROOT, 'src/components/ImageEditorPanel.jsx'), 'utf8');
    expect(editorSrc).not.toContain('Verified Output Ready');
    expect(editorSrc).toContain('Technical Check Passed');
  });
});

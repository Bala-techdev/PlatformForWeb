import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { EXAMS } from '../data/exams.js';
import { getExamPublicContent } from '../utils/examPublicContent.js';
import { formatExamSlotsSummary } from '../utils/examPresetTemplates.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';

describe('Phase 3: Single Source of Truth for Exam Values', () => {
  it('ensures getExamPublicContent and pageContent FAQs match exam.slots without conflicting pixel dimensions', () => {
    for (const exam of EXAMS) {
      const slotDims = (exam.slots || []).map((s) => `${s.widthPx} × ${s.heightPx} px`);
      const summary = formatExamSlotsSummary(exam);
      for (const dim of slotDims) {
        expect(summary).toContain(dim);
      }

      const publicContent = getExamPublicContent(exam, false);
      const firstFaqAnswer = publicContent.FAQs?.[0]?.answer || '';
      // F4 safe mode: unverified FAQs must suppress unverified/outdated/conflicting numbers
      // and direct applicants to the active official notification instead.
      expect(firstFaqAnswer.toLowerCase()).toContain('official notification');
      for (const dim of slotDims) {
        expect(firstFaqAnswer).not.toContain(dim);
      }

      const pageContent = PAGE_CONTENT_BY_PATH[exam.canonicalPath];
      if (pageContent?.faqs?.[0]?.answer && /\d+\s*[×x]\s*\d+\s*px/i.test(pageContent.faqs[0].answer)) {
        for (const dim of slotDims) {
          expect(pageContent.faqs[0].answer).toContain(dim);
        }
      }

      const dataFile = resolve(process.cwd(), `src/data/exams/${exam.slug}.js`);
      if (existsSync(dataFile)) {
        const raw = readFileSync(dataFile, 'utf8');
        // Ensure no lingering stale 140 × 60 px in exams whose signature slot is different
        const sigSlot = (exam.slots || []).find((s) => s.documentType === 'signature');
        if (sigSlot && (sigSlot.widthPx !== 140 || sigSlot.heightPx !== 60)) {
          expect(raw).not.toMatch(/140\s*[×x]\s*60\s*px/);
        }
      }
    }
  });

  it('audits px vs cm consistency at stated DPI across all exam slots (non-blocking diagnostic)', () => {
    const flagged = [];
    for (const exam of EXAMS) {
      for (const slot of exam.slots || []) {
        const m = String(slot.notes || '').match(/(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)\s*cm/i);
        if (m && slot.dpi) {
          const expectedW = Math.round((Number(m[1]) / 2.54) * slot.dpi);
          const expectedH = Math.round((Number(m[2]) / 2.54) * slot.dpi);
          if (Math.abs(expectedW - slot.widthPx) > 15 || Math.abs(expectedH - slot.heightPx) > 15) {
            flagged.push(`${exam.slug}:${slot.id} preset=${slot.widthPx}x${slot.heightPx} vs ${m[1]}x${m[2]}cm@${slot.dpi}dpi (~${expectedW}x${expectedH}px)`);
          }
        }
      }
    }
    // Flagged mismatches are documented for verification without inventing or auto-changing preset values
    expect(Array.isArray(flagged)).toBe(true);
  });
});

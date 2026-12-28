import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { PageContentSections } from '../components/PageContentSections.jsx';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { EXAMS } from '../data/exams.js';
import { EXAM_DATA_BY_SLUG } from '../data/exams/index.js';
import { STUDENT_TOOLS_BY_PATH } from '../data/studentTools.js';
import verifiedRules from '../data/verifiedRules.json';
import {
  clearActiveWorkFlags,
  detectActiveWork,
  installDirtyInputTracker,
  registerActiveWork,
  subscribeActiveWork,
  unregisterActiveWork,
} from '../utils/offlineManager.js';
import { safeExamGuide, sanitizeUnverifiedExamText } from '../utils/examSafeMode.js';
import { evaluatePhotoAgainstExam } from '../utils/photoChecker.js';
import { ExamKitRichSections } from '../components/ExamKitRichSections.jsx';
import { ValidationResult } from '../components/ui/ToolControls.jsx';

const ROOT = process.cwd();

describe('Level 25.9.5 — Active-work protection & TNPSC/Exam safe-mode suppression', () => {
  beforeEach(() => {
    clearActiveWorkFlags();
    document.body.innerHTML = '<main></main>';
  });

  it('tracks numeric, date, select, checkbox, and contenteditable edits and prunes detached/reset fields', () => {
    const uninstall = installDirtyInputTracker(document);
    const main = document.querySelector('main');

    const num = document.createElement('input');
    num.type = 'number';
    num.defaultValue = '';
    main.appendChild(num);

    expect(detectActiveWork(document)).toEqual({ busy: false, reasons: [] });

    // Reproduce Level 25.9.4 TNPSC width=287 case, including React 18 mutating defaultValue
    num.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    num.value = '287';
    num.defaultValue = '287';
    num.dispatchEvent(new Event('input', { bubbles: true }));
    expect(detectActiveWork(document)).toEqual({ busy: true, reasons: ['unsaved-input'] });

    // Clearing back to '' clears dirty flag even if React leaves defaultValue='287'
    num.value = '';
    num.dispatchEvent(new Event('input', { bubbles: true }));
    expect(detectActiveWork(document)).toEqual({ busy: false, reasons: [] });

    // Detached dirty element must not leave stale guard
    num.value = '287';
    num.dispatchEvent(new Event('input', { bubbles: true }));
    expect(detectActiveWork(document).busy).toBe(true);
    num.remove();
    expect(detectActiveWork(document)).toEqual({ busy: false, reasons: [] });

    // Date, select, checkbox, and contenteditable controls
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.defaultValue = '';
    main.appendChild(dateInput);
    dateInput.value = '2026-12-26';
    dateInput.dispatchEvent(new Event('change', { bubbles: true }));
    expect(detectActiveWork(document).busy).toBe(true);
    dateInput.remove();

    const sel = document.createElement('select');
    sel.innerHTML = '<option value="a" selected>A</option><option value="b">B</option>';
    main.appendChild(sel);
    expect(detectActiveWork(document).busy).toBe(false);
    sel.value = 'b';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    expect(detectActiveWork(document).busy).toBe(true);
    sel.remove();

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.defaultChecked = false;
    main.appendChild(cb);
    cb.checked = true;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
    expect(detectActiveWork(document).busy).toBe(true);
    cb.remove();

    // Ignorable search input must stay ignored
    const search = document.createElement('input');
    search.type = 'search';
    main.appendChild(search);
    search.value = 'tnpsc';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    expect(detectActiveWork(document)).toEqual({ busy: false, reasons: [] });

    uninstall();
  });

  it('notifies Update-when-safe subscribers only when active work registers and clears', () => {
    const snapshots = [];
    const unsubscribe = subscribeActiveWork((snap) => snapshots.push(snap));

    registerActiveWork('photo-checker', 'retained-result');
    expect(detectActiveWork(document)).toEqual({ busy: true, reasons: ['retained-result'] });

    registerActiveWork('resume-maker', 'resume-draft');
    expect(detectActiveWork(document).reasons).toEqual(
      expect.arrayContaining(['retained-result', 'resume-draft'])
    );

    unregisterActiveWork('photo-checker');
    expect(detectActiveWork(document)).toEqual({ busy: true, reasons: ['resume-draft'] });

    unregisterActiveWork('resume-maker');
    expect(detectActiveWork(document)).toEqual({ busy: false, reasons: [] });

    unsubscribe();
    expect(snapshots[0]).toEqual({ busy: true, reasons: ['retained-result'] });
    expect(snapshots.at(-1)).toEqual({ busy: false, reasons: [] });
  });

  it('exposes postponed/queued/confirm controls in PwaStatusBar and wires useActiveWork across workspaces', () => {
    const pwa = fs.readFileSync(path.join(ROOT, 'src/components/PwaStatusBar.jsx'), 'utf8');
    expect(pwa).toContain('installDirtyInputTracker');
    expect(pwa).toContain('subscribeActiveWork');
    expect(pwa).toContain('Update later');
    expect(pwa).toContain('Update when safe');
    expect(pwa).toContain('Cancel queued update');
    expect(pwa).toContain('>{tr("Update & reload")}</button>');
    expect(pwa).toContain('Keep working');
    expect(pwa).not.toContain('window.location.reload()');

    const wiredFiles = [
      'src/components/PhotoCheckerTool.jsx',
      'src/components/ExamKitWorkspace.jsx',
      'src/components/ImageEditorPanel.jsx',
      'src/components/SignatureCleanerTool.jsx',
      'src/components/OcrTool.jsx',
      'src/components/WordToPdfTool.jsx',
      'src/components/ResumeMakerTool.jsx',
      'src/components/SpreadsheetCleanerTool.jsx',
      'src/components/StudentCalcSuiteTool.jsx',
      'src/components/DocumentPackTool.jsx',
      'src/components/WordFormatterTool.jsx',
      'src/components/WordCounterTool.jsx',
      'src/pages/SmartFixPage.jsx',
      'src/components/ThumbCleanerTool.jsx',
    ];
    for (const rel of wiredFiles) {
      expect(fs.readFileSync(path.join(ROOT, rel), 'utf8'), rel).toContain('useActiveWork(');
    }
  });

  it('suppresses unverified TNPSC Group 4 targets in photoChecker safe mode and honors manualTarget', () => {
    const group4 = EXAMS.find((e) => e.slug === 'tnpsc-group-4');
    const metrics = {
      sizeKB: 12,
      width: 300,
      height: 400,
      mimeType: 'image/jpeg',
      isJpeg: true,
      laplacianVariance: 120,
      meanBrightness: 150,
      contrastStdDev: 45,
      borderStdDev: 10,
      meanBorderBrightness: 220,
      isLightBackground: true,
      shadowRisk: false,
      faceDetected: true,
      centerOffsetRatio: 0.05,
    };

    const safeReport = evaluatePhotoAgainstExam(metrics, group4, {
      safeMode: true,
      verifiedRulesDoc: verifiedRules,
    });
    expect(safeReport.safeModeSuppressed).toBe(true);
    expect(safeReport.targetSlot).toBeNull();
    expect(safeReport.totalCount).toBe(4); // only image quality checks scored
    for (const id of ['format', 'kb', 'dimensions']) {
      const check = safeReport.checks.find((c) => c.id === id);
      expect(check.pass).toBeNull();
      expect(check.status).toBe('manual');
      expect(check.label).not.toMatch(/276|354|20–50/);
    }

    const manualReport = evaluatePhotoAgainstExam(metrics, group4, {
      safeMode: true,
      manualTarget: { widthPx: 300, heightPx: 400, minKB: 5, maxKB: 25, outputFormat: 'JPG' },
      verifiedRulesDoc: verifiedRules,
    });
    expect(manualReport.safeModeSuppressed).toBe(false);
    expect(manualReport.totalCount).toBe(7);
    expect(manualReport.overallPass).toBe(true);

    // ValidationResult renders neutral manual state without marking pass or fail
    const manualHtml = renderToString(
      <ValidationResult check={safeReport.checks.find((c) => c.id === 'dimensions')} />
    );
    expect(manualHtml).toContain('data-pass="manual"');
    expect(manualHtml).toContain('Manual review');
    expect(manualHtml).toContain('Next step:');
  });

  it('keeps unsupported diagram verdicts and dimensions out of manual kits', () => {
    for (const exam of EXAMS) {
      for (const slot of exam.slots) expect(slot.label).not.toMatch(/\d\s*[x×]\s*\d/i);
      const content = PAGE_CONTENT_BY_PATH[exam.canonicalPath];
      if (!content) continue;
      const html = renderToString(
        <MemoryRouter>
          <PageContentSections content={content} showRuleStatus rulesVerified={false} />
        </MemoryRouter>
      );
      expect(html).not.toMatch(/80% face|4×6 inch|Accepted:|Rejected:|20 KB passport/i);
      for (const faq of content.faqs || []) expect(html).toContain(faq.question.replaceAll("'", '&#x27;'));
    }
  });

  it('withholds entire unsupported instructions and FAQ pairs including mixed units', () => {
    const detail = {
      applicationSteps: [{ title: 'Upload', text: 'Use 60 KB–4 MB.' }],
      preparationTips: ['Keep a copy.', 'Export <50 KB', 'Use a 5:7 ratio'],
      faqs: [{ question: 'What format?', answer: '35 × 45 mm, JPG ≤ 240 KB' }],
      portalQuirks: ['Use this preset to guarantee acceptance.'],
    };
    expect(safeExamGuide(detail, false)).toMatchObject({
      applicationSteps: [], preparationTips: ['Keep a copy.'], faqs: [], portalQuirks: [],
    });
    expect(safeExamGuide(detail, true)).toBe(detail);
  });

  it('sanitizes unverified pixel/KB/DPI claims when unverified and restores text when verified', () => {
    const sample = 'Upload 276 × 354 px at 200 DPI (20–50 KB) or 6.0 × 2.0 cm (230x75 px, 10–20 KB).';
    const sanitized = sanitizeUnverifiedExamText(sample, false);
    expect(sanitized).not.toMatch(/276|354|200 DPI|20–50 KB|230x75|10–20 KB|6\.0 × 2\.0 cm/);
    expect(sanitizeUnverifiedExamText(sample, true)).toBe(sample);
  });

  it('removes stale lastVerified and prefilled defaults from /tnpsc-signature-resizer and TNPSC guides', () => {
    const sigTool = STUDENT_TOOLS_BY_PATH['/tnpsc-signature-resizer'];
    expect(sigTool).toBeTruthy();
    expect(sigTool.examSlug).toBe('tnpsc');
    expect(sigTool.slotType).toBe('signature');
    expect(sigTool.lastVerified).toBeNull();
    expect(sigTool.defaultWidth).toBeUndefined();
    expect(sigTool.defaultHeight).toBeUndefined();
    expect(sigTool.defaultMinKb).toBeUndefined();
    expect(sigTool.defaultMaxKb).toBeUndefined();

    const g4 = EXAMS.find((e) => e.slug === 'tnpsc-group-4');
    const g4Notes = g4.slots.map((s) => s.notes).join(' ');
    expect(g4Notes).not.toMatch(/276|354|230|75|200 DPI/);

    const g4Detail = EXAM_DATA_BY_SLUG['tnpsc-group-4'];
    const g4Html = renderToString(
      <MemoryRouter initialEntries={['/tnpsc-group-4-photo']}>
        <ExamKitRichSections exam={g4} examData={g4Detail} hasPageContent={false} rulesVerified={false} />
      </MemoryRouter>
    );
    expect(g4Html).not.toMatch(/276\s*[×x]\s*354|230\s*[×x]\s*75|200\s*DPI|20–50\s*KB|10–20\s*KB/i);

    const tnpsc = EXAMS.find((e) => e.slug === 'tnpsc');
    const tnpscDetail = EXAM_DATA_BY_SLUG.tnpsc;
    const tnpscHtml = renderToString(
      <MemoryRouter initialEntries={['/tnpsc-photo-resizer']}>
        <ExamKitRichSections exam={tnpsc} examData={tnpscDetail} hasPageContent={false} rulesVerified={false} />
      </MemoryRouter>
    );
    expect(tnpscHtml).not.toMatch(/20\s*KB\s*photo|10\s*KB\s*signature|276\s*[×x]\s*354|230\s*[×x]\s*75/i);

    // Sanity check across all 29 kits: unverified rich sections leak zero raw NxM px or min-max KB claims
    const leakPattern = /\b\d+\s*[×x]\s*\d+\s*px\b|\b\d+\s*[–-]\s*\d+\s*KB\b|\b\d{2,3}\s*DPI\b/i;
    expect(EXAMS).toHaveLength(29);
    for (const exam of EXAMS) {
      const detail = EXAM_DATA_BY_SLUG[exam.slug];
      expect(detail).toBeDefined();
      const html = renderToString(
        <MemoryRouter initialEntries={[exam.canonicalPath]}>
          <ExamKitRichSections exam={exam} examData={detail} hasPageContent={false} rulesVerified={false} />
        </MemoryRouter>
      );
      // Ignore generic /blog/ guide link titles while verifying all exam kit prose sections.
      const proseOnly = html.replace(/<a[^>]*href="\/blog\/[^"]*"[^>]*>.*?<\/a>/gi, '');
      expect(proseOnly.replace(/<[^>]+>/g, ' '), exam.slug).not.toMatch(/\d\s*(?:KB|MB|mm|cm|inches|dpi)\b|formerly listed as/i);
      expect(proseOnly, `ExamKitRichSections leak in ${exam.slug}`).not.toMatch(leakPattern);
    }
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
import { exportToCsvString, loadXlsx, parseSpreadsheetFile } from '../utils/dataCleaner.js';
import {
  DATA_CLEANING_RECIPES,
  SHEET_SPLIT_TEMPLATES,
  UNIVERSITY_FORMATTING_PRESETS,
  analyzeWordFormattingLossWarnings,
  buildDepartmentSplitPlan,
  buildDocumentBeforeAfterPreview,
  buildTableOfContents,
  detectAmbiguousDates,
  detectParagraphsAndHeadings,
  exportWorkbookMultiSheetXlsx,
  findPossibleDuplicatesAndConflicts,
  flagPdfTableUncertainty,
  formatIndianNumberCell,
  inspectIdentifierAndFormatColumns,
  loadCleaningRecipes,
  parseWhatsappOrCopiedTable,
  saveCleaningRecipe,
} from '../utils/documentProductivity.js';

describe('Level 14: Document Productivity', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('recognizes WhatsApp copied chats and dash-separated lists', () => {
    const wa = parseWhatsappOrCopiedTable(
      '[12/05/26, 10:15 AM] Arun: Paid fee\n[12/05/26, 10:18 AM] Priya: Submitted தமிழ் form'
    );
    expect(wa.detectedFormat).toBe('whatsapp-chat');
    expect(wa.rows.length).toBe(3);
    expect(wa.rows[2][3]).toContain('தமிழ்');

    const dash = parseWhatsappOrCopiedTable('Arun - 9876543210 - CSE\nPriya - 9123456789 - ECE');
    expect(dash.detectedFormat).toBe('dash-list');
    expect(dash.rows[0][2]).toBe('CSE');
  });

  it('flags exact/conflicting duplicates, leading-zero IDs, phone numbers, and ambiguous dates without silent edits', () => {
    const rows = [
      ['RollNo', 'Name', 'Phone', 'Date', 'Fee'],
      ['00101', 'Arun', '+91 9876543210', '05/06/2026', '₹1,25,000'],
      ['00101', 'Arun', '+91 9876543210', '05/06/2026', '₹1,25,000'],
      ['00101', 'Arun K', '+91 9876543210', '25/06/2026', '₹1,25,000'],
      ['00102', 'हिन्दी Student', '04412345678', '08/09/2026', '2,50,500.5'],
    ];

    const dups = findPossibleDuplicatesAndConflicts(rows, 0, true);
    expect(dups.exactDuplicates.length).toBe(1);
    expect(dups.conflictingDuplicates.length).toBe(1);

    const idCols = inspectIdentifierAndFormatColumns(rows, true);
    expect(idCols.some((c) => c.header === 'RollNo' && c.leadingZeroCount > 0)).toBe(true);
    expect(idCols.some((c) => c.header === 'Phone' && c.phoneLikeCount > 0)).toBe(true);

    const ambig = detectAmbiguousDates(rows, true);
    expect(ambig.length).toBe(3); // 05/06 and 08/09 are ambiguous; 25/06 is unambiguous!
    expect(formatIndianNumberCell('125000.5')).toBe('1,25,000.5');
  });

  it('protects CSV exports against formula injection while preserving signed numbers', () => {
    const csv = exportToCsvString(
      [
        ['Name', 'Formula', 'Balance', 'Phone'],
        ['Test', '=CMD|"/C calc"!A0', '-125.50', '+91 9876543210'],
      ],
      { includeBom: false, protectFormulas: true }
    );
    expect(csv).toContain("'=CMD|");
    expect(csv).toContain('-125.50');
    expect(csv).toContain('+91 9876543210');
  });

  it('splits departments, exports multi-sheet XLSX preserving leading zeros, and reopens independently', async () => {
    const largeRows = [['ID', 'Dept', 'Fee']];
    for (let i = 1; i <= 1000; i += 1) {
      largeRows.push([String(i).padStart(5, '0'), i % 2 === 0 ? 'CSE' : 'ECE', '1,00,000']);
    }
    const split = buildDepartmentSplitPlan(largeRows, 1, true);
    expect(split.groupCount).toBe(2);
    expect(split.summary[0].rowCount).toBe(500);

    const bytes = await exportWorkbookMultiSheetXlsx({
      CSE: split.groups.get('CSE'),
      ECE: split.groups.get('ECE'),
    });
    const XLSX = await loadXlsx();
    const wb = XLSX.read(bytes, { type: 'array' });
    expect(wb.SheetNames).toEqual(['CSE', 'ECE']);
    expect(wb.Sheets.CSE.A2.v).toBe('00002');
    expect(wb.Sheets.CSE.A2.t).toBe('s');

    const reopened = await parseSpreadsheetFile({
      name: 'synthetic-roll-list.xlsx',
      arrayBuffer: async () => bytes.slice().buffer,
    });
    expect(reopened.sheetNames).toEqual(['CSE', 'ECE']);
    expect(reopened.sheetsData.CSE).toHaveLength(501);
    expect(reopened.sheetsData.CSE[1]).toEqual(['00002', 'CSE', '1,00,000']);
    expect(reopened.sheetsData.ECE[1]).toEqual(['00001', 'ECE', '1,00,000']);
  });

  it('flags PDF table uncertainty, saves cleaning recipes, and checks Word headings/warnings', () => {
    const flags = flagPdfTableUncertainty([
      ['Col1', 'Col2', 'Col3', 'Col4'],
      ['OnlyOne', '', '', ''],
      ['A', 'B', 'C', 'X'.repeat(100)],
    ]);
    expect(flags.uncertainCount).toBe(2);

    expect(DATA_CLEANING_RECIPES.length).toBeGreaterThanOrEqual(3);
    expect(SHEET_SPLIT_TEMPLATES.length).toBeGreaterThanOrEqual(3);
    expect(UNIVERSITY_FORMATTING_PRESETS.every((p) => p.verified === false)).toBe(true);

    const saved = saveCleaningRecipe({ name: 'My Recipe', options: { trimSpaces: true } });
    expect(saved.ok).toBe(true);
    expect(loadCleaningRecipes().some((r) => r.name === 'My Recipe')).toBe(true);

    const { headings, paragraphs } = detectParagraphsAndHeadings(
      '1. Introduction\nThis is a body paragraph.\n\n1.1 Scope\nSecond paragraph.'
    );
    expect(headings.length).toBe(2);
    expect(paragraphs.length).toBe(2);
    expect(buildTableOfContents(headings)[1].level).toBe(2);

    const warnings = analyzeWordFormattingLossWarnings({ fromPlainText: true, fontFamily: 'CustomFont' });
    expect(warnings.length).toBe(2);

    const preview = buildDocumentBeforeAfterPreview('One two', 'One two three\n\nFour');
    expect(preview.wordsAfter).toBe(4);
    expect(preview.paragraphsAfter).toBe(2);
  });
});

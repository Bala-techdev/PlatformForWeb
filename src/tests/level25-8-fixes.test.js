import { describe, expect, it } from 'vitest';
import { mergeSheetTables, parseDelimitedText } from '../utils/dataCleaner.js';

describe('Level 25.8: T072 trailing-newline CSV merge handling', () => {
  it('preserves blank rows in parseDelimitedText for cleanup reports', () => {
    const rows = parseDelimitedText('ID,Name\n1,Asha\n\n2,Bala\n');
    expect(rows).toHaveLength(5);
    expect(rows[2]).toEqual(['', '']);
  });

  it('merges CSV/XLSX tables cleanly without trailing phantom blank rows', () => {
    const a = parseDelimitedText('ID,Name\n1,Asha\n');
    const b = parseDelimitedText('ID,Name\r\n2,Bala\r\n\r\n');
    const merged = mergeSheetTables([a, b], { alignByHeader: true });
    expect(merged).toEqual([
      ['ID', 'Name'],
      ['1', 'Asha'],
      ['2', 'Bala'],
    ]);

    const mergedWithTrailingArray = mergeSheetTables(
      [
        [['ID', 'Name'], ['1', 'Asha'], ['', '']],
        [['ID', 'Name'], ['2', 'Bala'], ['  ', '']],
      ],
      { alignByHeader: true }
    );
    expect(mergedWithTrailingArray).toEqual([
      ['ID', 'Name'],
      ['1', 'Asha'],
      ['2', 'Bala'],
    ]);
  });
});

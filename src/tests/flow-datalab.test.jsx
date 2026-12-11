import { describe, expect, it } from 'vitest';
import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';

import { detectMagicFormat, inspectFlowFile } from '../utils/flow/fileDetector.js';
import { computeTargetDimensions } from '../utils/flow/imageFlowEngine.js';
import { deduplicateFilename, runFlowBatchQueue } from '../utils/flow/batchFlowEngine.js';
import {
  csvRowsToJsonObjects,
  detectMissingValues,
  filterCsvRows,
  findAndReplaceCells,
  parseCsvRfc4180,
  removeDuplicateRows,
  removeEmptyColumns,
  removeEmptyRows,
  serializeCsv,
  sortRowsByColumn,
  validateEmailColumn,
} from '../utils/datalab/csvEngine.js';
import {
  diffJsonValues,
  formatJsonText,
  jsonArrayToCsvString,
  jsonToTypeScript,
  minifyJsonText,
  parseJsonWithLocation,
  queryJsonPath,
  validateJsonSchemaSubset,
} from '../utils/datalab/jsonEngine.js';
import {
  formatXmlText,
  jsonToXmlText,
  parseYamlSafe,
  stringifyYamlSafe,
  xmlToJsonObject,
} from '../utils/datalab/xmlYamlEngine.js';
import {
  decodeBase64Utf8,
  diffTextLines,
  encodeBase64Utf8,
  formatSqlText,
  minifySqlText,
  parseMarkdownSafeBlocks,
  testRegexSafe,
  validateSqlBasic,
} from '../utils/datalab/devToolsEngine.js';
import {
  formatMeasurementUnit,
  formatRegionalCurrency,
  formatRegionalNumber,
} from '../utils/regionalFormat.js';
import FlowPage from '../pages/FlowPage.jsx';
import DataLabPage from '../pages/DataLabPage.jsx';

describe('Formzilo Flow engines', () => {
  it('detects magic bytes for JPEG, PNG, PDF and rejects empty/unsupported files', async () => {
    expect(detectMagicFormat(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpeg');
    expect(detectMagicFormat(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('png');
    expect(detectMagicFormat(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe('pdf');
    expect(detectMagicFormat(new Uint8Array([]))).toBe('empty');

    const fakeExe = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], 'photo.jpg', { type: 'image/jpeg' });
    const inspected = await inspectFlowFile(fakeExe);
    expect(inspected.valid).toBe(false);

    const renamedPng = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
      'photo.jpg',
      { type: 'image/jpeg' }
    );
    const mismatch = await inspectFlowFile(renamedPng);
    expect(mismatch.valid).toBe(true);
    expect(mismatch.detectedFormat).toBe('png');
    expect(mismatch.mismatchWarning).toContain('differs from detected PNG');
  });

  it('preserves aspect ratio without distortion and deduplicates batch filenames', async () => {
    expect(
      computeTargetDimensions({
        naturalWidth: 1000,
        naturalHeight: 500,
        targetWidth: 400,
        targetHeight: 0,
        lockAspectRatio: true,
      })
    ).toEqual({ width: 400, height: 200 });

    const used = new Set();
    expect(deduplicateFilename('photo.webp', used)).toBe('photo.webp');
    expect(deduplicateFilename('photo.webp', used)).toBe('photo-2.webp');

    const ctrl = new AbortController();
    ctrl.abort();
    const items = [
      { id: '1', status: 'queued' },
      { id: '2', status: 'queued', controller: ctrl },
    ];
    const results = await runFlowBatchQueue(
      items,
      async (item) => {
        if (item.controller?.signal.aborted) throw new Error('Operation cancelled.');
        return { ok: true };
      },
      { concurrency: 2 }
    );
    expect(results[0].status).toBe('done');
    expect(results[1].status).toBe('cancelled');
  });
});

describe('Formzilo DataLab engines', () => {
  it('parses RFC-4180 CSV with quoted commas, escaped quotes, newlines, and Unicode', () => {
    const csv = 'Name,Note,Score\n"Asha, R.","Uses ""quotes""\nand newlines",95\n"தமிழ்",Unicode,88\n"Asha, R.","Uses ""quotes""\nand newlines",95\n,,';
    const parsed = parseCsvRfc4180(csv);
    expect(parsed.rows.length).toBe(5);
    expect(parsed.rows[1][0]).toBe('Asha, R.');
    expect(parsed.rows[1][1]).toBe('Uses "quotes"\nand newlines');
    expect(parsed.rows[2][0]).toBe('தமிழ்');

    const noEmpty = removeEmptyRows(parsed.rows);
    expect(noEmpty.length).toBe(4);
    const deduped = removeDuplicateRows(noEmpty, true);
    expect(deduped.length).toBe(3);

    const sorted = sortRowsByColumn(deduped, 2, { hasHeader: true, descending: false });
    expect(sorted[1][2]).toBe('88');
    expect(filterCsvRows(deduped, { query: 'தமிழ்', hasHeader: true }).length).toBe(2);

    const replaced = findAndReplaceCells(deduped, 'Unicode', 'UTF-8');
    expect(replaced[2][1]).toBe('UTF-8');

    const withEmptyCol = [['A', 'Empty'], ['1', ''], ['2', '']];
    expect(removeEmptyColumns(withEmptyCol)[0]).toEqual(['A']);

    const emailCheck = validateEmailColumn([['Email'], ['ok@example.org'], ['bad']], 0, { hasHeader: true });
    expect(emailCheck.valid).toBe(1);
    expect(emailCheck.invalid).toBe(1);

    const missing = detectMissingValues([['A', 'B'], ['1', '']], { hasHeader: true });
    expect(missing.missingCount).toBe(1);

    const objs = csvRowsToJsonObjects(deduped, { hasHeader: true });
    expect(objs[0].Name).toBe('Asha, R.');
    expect(serializeCsv(deduped, ',')).toContain('"Asha, R."');
  });

  it('formats, validates, queries, diffs, and converts JSON safely', () => {
    expect(formatJsonText('{"a":1}').output).toContain('\n');
    expect(minifyJsonText('{\n "a": 1\n}').output).toBe('{"a":1}');
    expect(parseJsonWithLocation('{bad}').valid).toBe(false);

    const data = { users: [{ name: 'Bala', age: 25 }] };
    expect(queryJsonPath(data, '$.users[0].name')).toEqual({ found: true, result: 'Bala' });
    expect(diffJsonValues({ a: 1 }, { a: 2, b: 3 })).toHaveLength(2);
    expect(jsonToTypeScript(data, 'AppData')).toContain('export interface AppData');
    expect(
      validateJsonSchemaSubset(data, { type: 'object', required: ['users'] })
    ).toEqual([]);
    expect(jsonArrayToCsvString(data.users)).toContain('name,age');
  });

  it('parses and converts XML and YAML safely while blocking !!js tags', () => {
    const xmlOut = formatXmlText('<root id="1"><item>ok</item></root>');
    expect(xmlOut.valid).toBe(true);
    const xmlJson = xmlToJsonObject('<root id="1"><item>ok</item></root>');
    expect(xmlJson.valid).toBe(true);
    expect(jsonToXmlText(xmlJson.value)).toContain('<item>ok</item>');

    const yamlParsed = parseYamlSafe('name: Formzilo\nitems:\n  - Flow\n  - DataLab');
    expect(yamlParsed.valid).toBe(true);
    expect(yamlParsed.value).toEqual({ name: 'Formzilo', items: ['Flow', 'DataLab'] });
    expect(stringifyYamlSafe(yamlParsed.value)).toContain('name: Formzilo');
    expect(parseYamlSafe('hack: !!js/function "() => 1"').valid).toBe(false);
  });

  it('handles SQL, Regex, Text Diff, Base64, Safe Markdown, and Regional Formatting', () => {
    const formattedSql = formatSqlText('select id, name from users where active = 1');
    expect(formattedSql).toContain('SELECT');
    expect(minifySqlText(formattedSql)).not.toContain('\n');
    expect(validateSqlBasic(formattedSql, 'postgresql').valid).toBe(true);

    const rx = testRegexSafe('\\d+', 'g', 'a1 b22');
    expect(rx.valid).toBe(true);
    expect(rx.matches).toHaveLength(2);
    expect(testRegexSafe('a'.repeat(501), 'g', 'a').valid).toBe(false);

    expect(diffTextLines('a\nb', 'a\nc')[1].status).toBe('changed');
    expect(decodeBase64Utf8(encodeBase64Utf8('Formzilo தமிழ்'))).toBe('Formzilo தமிழ்');
    expect(parseMarkdownSafeBlocks('# Title\n- item')[0]).toEqual({ type: 'h1', text: 'Title' });

    expect(formatRegionalNumber(1234.5, { locale: 'en-US' })).toBe('1,234.5');
    expect(formatRegionalCurrency(100, { currency: 'USD', locale: 'en-US' })).toContain('100.00');
    expect(formatMeasurementUnit(1200, 'px', 'en-US')).toBe('1,200 px');
  });

  it('mounts FlowPage and DataLabPage cleanly with H1 and privacy badge', async () => {
    for (const [Comp, route] of [
      [FlowPage, '/flow'],
      [DataLabPage, '/datalab'],
    ]) {
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);
      await act(async () => {
        root.render(
          <HelmetProvider>
            <ThemeProvider>
              <ConsentProvider>
                <LanguageProvider>
                  <MemoryRouter initialEntries={[route]}>
                    <Comp />
                  </MemoryRouter>
                </LanguageProvider>
              </ConsentProvider>
            </ThemeProvider>
          </HelmetProvider>
        );
      });
      expect(container.querySelector('h1')?.textContent).toBeTruthy();
      expect(container.textContent).toContain('Processed on your device');
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });
});

# Formzilo DataLab — Technical Specification

**Route:** `/datalab`  
**Tagline:** *Clean. Explore. Transform. Export.*  
**Processing Model:** 100% browser-local (zero server uploads, no `eval()` or `Function()`)

---

## 1. CSV / TSV Workspace (`src/utils/datalab/csvEngine.js`)
- **RFC-4180 Compliant Parser & Serializer:** Handles quoted fields, embedded commas, embedded newlines, escaped quotes (`""`), Unicode, and delimiter auto-detection (`,`, `\t`, `;`, `|`).
- **Operations:** View & edit cells, toggle header row, remove duplicate rows, remove empty rows, remove empty columns, find & replace, sort by column (asc/desc, numeric-aware), filter records, rename/select/reorder columns, merge second CSV dataset, split dataset by column value, validate email column, detect missing values, undo/reset stack, export cleaned CSV or JSON.

## 2. JSON Workspace (`src/utils/datalab/jsonEngine.js`)
- Format (2/4 spaces), Minify, Validate with line/column error location, Collapsible Tree Viewer, Search keys/values, JSONPath-style explorer (`$.items[0].name`), Structural JSON Diff, JSON ↔ CSV (for array-of-objects), JSON → TypeScript interface generator, and Draft-07 subset Schema Validator (`type`, `required`, `properties`, `enum`, `minimum`, `maximum`, `minLength`, `maxLength`, `pattern`, `items`, `additionalProperties`).

## 3. XML & YAML Workspaces (`src/utils/datalab/xmlYamlEngine.js`)
- **XML:** Browser `DOMParser` validation & pretty-printer, unambiguous XML ↔ JSON conversion (attributes preserved under `@attributes`).
- **YAML:** Pure-JS safe YAML parser & serializer (mappings, sequences, comments, quoted strings, numbers, booleans, nulls; no unsafe JS tags or `eval`).

## 4. SQL & Developer Utilities (`src/utils/datalab/devToolsEngine.js`)
- **SQL:** Formatter, minifier, React-span syntax highlighter, basic statement & balanced-delimiter validator for Generic SQL / PostgreSQL / MySQL / SQLite dialects, keyword reference, and line diff. Never executes SQL remotely.
- **Developer Tools:** Regex tester (with match highlighting & safety guards), Text line diff, URL encode/decode, UTF-8 safe Base64 encode/decode, Safe React Markdown preview (zero `dangerouslySetInnerHTML`), Word/character counter (reusing `wordCounter.js`), and text cleanup.

## 5. Data Visualization (`src/components/datalab/DataChartPanel.jsx`)
- Pure SVG Bar, Line, and Pie charts rendered directly from selected category + numeric columns of the active dataset, with invalid numeric row handling and zero external network calls.

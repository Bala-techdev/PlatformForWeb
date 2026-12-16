/**
 * Central catalog and route metadata for the Formzilo Document Tools category.
 * Every title is <= 60 chars and every description is <= 160 chars for SEO validation.
 */

export const DOCUMENT_TOOLS_LAST_VERIFIED = '2026-12-08';

export const DOCUMENT_TOOL_CATEGORIES = [
  { id: 'all', label: 'All Document Tools' },
  { id: 'pdf', label: 'PDF Compression & Utilities' },
  { id: 'word', label: 'Word & Formatting' },
  { id: 'spreadsheet', label: 'Spreadsheets & Data Cleaning' },
  { id: 'text', label: 'Text & Writing' },
];

export const DOCUMENT_TOOLS = [
  // Tool 1: PDF Compressor + Target-KB Landing Pages
  {
    id: 'pdf-compressor',
    path: '/pdf-compressor',
    category: 'pdf',
    name: 'PDF Compressor',
    h1: 'Compress PDF Online Without Losing Quality',
    seoTitle: 'PDF Compressor to Target KB (Offline) | Formzilo',
    seoDescription:
      'Compress PDF files in your browser using Light lossless or Strong target-KB mode (50 KB, 100 KB, 200 KB). Zero uploads, page preview, and batch ZIP.',
    subtitle:
      'Reduce PDF file size locally with Light (selectable text) or Strong (target-KB binary search) compression, per-page rotate/delete, and batch ZIP export.',
    badge: 'PDF Compression',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/pdf-compressor?target=200', '/pdf-compressor?target=100', '/pdf-to-jpg', '/pdf-merger'],
    keywords: ['compress pdf', 'pdf compressor', 'reduce pdf size', 'pdf kb reducer'],
  },
  {
    id: 'compress-pdf-to-200kb',
    path: '/compress-pdf-to-200kb',
    canonicalPath: '/pdf-compressor',
    category: 'pdf',
    name: 'Compress PDF to 200 KB',
    h1: 'Compress PDF to 200 KB Online Free',
    seoTitle: 'Compress PDF to 200 KB Free | Formzilo',
    seoDescription:
      'Shrink certificates and application PDFs to 200 KB or less directly in your browser. Adaptive quality search, page thumbnails, and zero uploads.',
    subtitle:
      'Pre-configured for 200 KB portal limits (UPSC, TNPSC, SSC, Scholarship & University forms). Runs 100% locally in your browser.',
    badge: 'Target 200 KB',
    defaultTargetKb: 200,
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/pdf-compressor?target=100', '/pdf-compressor?target=50', '/pdf-compressor', '/image-to-pdf'],
    keywords: ['compress pdf to 200kb', 'pdf 200kb', 'reduce pdf under 200kb'],
  },
  {
    id: 'compress-pdf-to-100kb',
    path: '/compress-pdf-to-100kb',
    canonicalPath: '/pdf-compressor',
    category: 'pdf',
    name: 'Compress PDF to 100 KB',
    h1: 'Compress PDF to 100 KB for Portals',
    seoTitle: 'Compress PDF to 100 KB Free – No Upload | Formzilo',
    seoDescription:
      'Compress PDF files under 100 KB online for free. Shrink PDFs for SSC, UPSC, PAN KYC, and scholarship forms with private browser-local processing.',
    subtitle:
      'Pre-set for strict 100 KB document upload ceilings. Trim unwanted pages first, then binary-search optimal clarity.',
    badge: 'Target 100 KB',
    defaultTargetKb: 100,
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/pdf-compressor?target=200', '/pdf-compressor?target=50', '/pdf-compressor', '/pdf-to-jpg'],
    keywords: ['compress pdf to 100kb', 'pdf 100kb', 'reduce pdf under 100kb'],
  },
  {
    id: 'compress-pdf-to-50kb',
    path: '/compress-pdf-to-50kb',
    canonicalPath: '/pdf-compressor',
    category: 'pdf',
    name: 'Compress PDF to 50 KB',
    h1: 'Compress PDF to 50 KB Without Upload',
    seoTitle: 'Compress PDF to 50 KB Free – Instant | Formzilo',
    seoDescription:
      'Reduce 1-page PDFs under 50 KB online for free using adaptive scaling, page removal, and readability warnings. 100% browser-local with zero uploads.',
    subtitle:
      'Pre-set for tight 50 KB single-page PDF caps. Includes scale + JPEG binary search and honest feedback if multi-page files cannot fit.',
    badge: 'Target 50 KB',
    defaultTargetKb: 50,
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/pdf-compressor?target=100', '/pdf-compressor?target=200', '/pdf-compressor', '/custom-kb-resizer'],
    keywords: ['compress pdf to 50kb', 'pdf 50kb', 'reduce pdf under 50kb'],
  },

  // Tool 2: Word to PDF
  {
    id: 'word-to-pdf',
    path: '/word-to-pdf',
    category: 'word',
    name: 'Word to PDF Converter',
    h1: 'Convert Word (DOCX) to PDF in Browser',
    seoTitle: 'Word to PDF Converter (No Upload) | Formzilo',
    seoDescription:
      'Convert .docx Word files to selectable-text PDF locally in your browser. Choose A4 or Letter size, margins, orientation, and safe font fallback.',
    subtitle:
      'Best for text documents, resumes, and formal letters. Produces selectable vector text PDFs locally using Mammoth + jsPDF.',
    badge: 'DOCX to PDF',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/pdf-to-word', '/word-document-formatter', '/pdf-compressor', '/assignment-format-tool'],
    keywords: ['word to pdf', 'docx to pdf', 'convert word to pdf offline'],
  },

  // Tool 3: PDF to Word
  {
    id: 'pdf-to-word',
    path: '/pdf-to-word',
    category: 'word',
    name: 'PDF to Word Converter',
    h1: 'Convert PDF to Editable Word (DOCX)',
    seoTitle: 'PDF to Word Converter with OCR | Formzilo',
    seoDescription:
      'Extract text, headings, lists, and simple tables from PDF into .docx locally. Includes offline-cached Tesseract OCR for English, Tamil & Hindi.',
    subtitle:
      'Rebuilds editable .docx files in your browser with coordinate clustering, editable text preview, and built-in English/Tamil/Hindi OCR for scanned PDFs.',
    badge: 'PDF to DOCX + OCR',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/word-to-pdf', '/word-document-formatter', '/pdf-table-to-excel', '/word-counter'],
    keywords: ['pdf to word', 'pdf to docx', 'scanned pdf ocr tamil hindi'],
  },

  // Tool 4: Messy Data to Spreadsheet
  {
    id: 'text-to-excel',
    path: '/text-to-excel',
    category: 'spreadsheet',
    name: 'Messy Text to Excel',
    h1: 'Convert Messy Text & Lists to Excel',
    seoTitle: 'Text to Excel & CSV Cleaner | Formzilo',
    seoDescription:
      'Paste messy WhatsApp, web, or TXT tables and convert them into clean .xlsx or .csv spreadsheets with auto-delimiter, dedupe, and format fixes.',
    subtitle:
      'Auto-detect delimiters, clean Indian numbers (1,00,000) and dd/mm/yyyy dates, edit in a virtualised grid, and export styled .xlsx or .csv.',
    badge: 'Data to Excel',
    defaultTab: 'paste',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/pdf-table-to-excel', '/csv-cleaner', '/remove-duplicates-excel', '/excel-csv-merger'],
    keywords: ['text to excel', 'messy text to spreadsheet', 'whatsapp table to excel'],
  },
  {
    id: 'pdf-table-to-excel',
    path: '/pdf-table-to-excel',
    category: 'spreadsheet',
    name: 'PDF Table to Excel',
    h1: 'Extract PDF Tables to Excel (XLSX)',
    seoTitle: 'PDF Table to Excel Extractor | Formzilo',
    seoDescription:
      'Extract tables from text-based PDFs into editable Excel (.xlsx) or CSV grids locally. Adjust column boundaries visually before downloading.',
    subtitle:
      'Cluster PDF text coordinates into rows and columns, pick page ranges, adjust column splits, and export clean .xlsx.',
    badge: 'PDF to XLSX',
    defaultTab: 'pdf',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/text-to-excel', '/pdf-to-word', '/csv-cleaner', '/excel-to-csv'],
    keywords: ['pdf table to excel', 'extract table from pdf', 'pdf to xlsx'],
  },
  {
    id: 'csv-cleaner',
    path: '/csv-cleaner',
    category: 'spreadsheet',
    name: 'CSV Cleaner & Formatter',
    h1: 'Clean & Fix Messy CSV Files Online',
    seoTitle: 'CSV Cleaner & Format Fixer | Formzilo',
    seoDescription:
      'Trim extra spaces, fix broken delimiters, remove blank rows, standardize dates/numbers, and export clean CSV or XLSX in your browser.',
    subtitle:
      'Upload .csv, .txt, or .xlsx files to trim whitespace, remove blank rows, standardize case, find & replace, and inspect a clean report.',
    badge: 'CSV Cleaner',
    defaultTab: 'clean',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/remove-duplicates-excel', '/csv-to-excel', '/text-to-excel', '/excel-csv-merger'],
    keywords: ['csv cleaner', 'clean csv online', 'fix csv formatting'],
  },
  {
    id: 'remove-duplicates-excel',
    path: '/remove-duplicates-excel',
    category: 'spreadsheet',
    name: 'Remove Duplicates from Excel',
    h1: 'Remove Duplicate Rows in Excel & CSV',
    seoTitle: 'Remove Duplicates in Excel / CSV | Formzilo',
    seoDescription:
      'Deduplicate Excel (.xlsx) and CSV rows by chosen columns locally in your browser. View exact rows removed in the clean report.',
    subtitle:
      'Select one or more key columns to deduplicate large spreadsheets cleanly in your browser with undo/redo and clean audit counts.',
    badge: 'Deduplicate',
    defaultTab: 'dedupe',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/csv-cleaner', '/excel-csv-merger', '/split-sheet-by-column', '/text-to-excel'],
    keywords: ['remove duplicates excel', 'deduplicate csv', 'remove duplicate rows'],
  },
  {
    id: 'excel-csv-merger',
    path: '/excel-csv-merger',
    category: 'spreadsheet',
    name: 'Excel & CSV Merger',
    h1: 'Merge Multiple Excel & CSV Files',
    seoTitle: 'Merge Excel & CSV Files Free | Formzilo',
    seoDescription:
      'Combine multiple .xlsx and .csv sheets into one unified workbook or CSV locally in your browser with zero file uploads.',
    subtitle:
      'Drop multiple CSV or XLSX files, align columns automatically, deduplicate if needed, and export one clean spreadsheet.',
    badge: 'Sheet Merger',
    defaultTab: 'merge',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/split-sheet-by-column', '/csv-to-excel', '/excel-to-csv', '/csv-cleaner'],
    keywords: ['merge excel files', 'combine csv files', 'excel merger'],
  },
  {
    id: 'csv-to-excel',
    path: '/csv-to-excel',
    category: 'spreadsheet',
    name: 'CSV to Excel Converter',
    h1: 'Convert CSV to Styled Excel (XLSX)',
    seoTitle: 'CSV to Excel (XLSX) Converter | Formzilo',
    seoDescription:
      'Convert .csv files to formatted .xlsx Excel spreadsheets with auto column widths and header styling directly in your browser.',
    subtitle:
      'Auto-detect delimiter and encoding quirks, preview data in a fast grid, and download clean .xlsx with auto-sized columns.',
    badge: 'CSV to XLSX',
    defaultTab: 'convert-xlsx',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/excel-to-csv', '/csv-cleaner', '/text-to-excel', '/excel-csv-merger'],
    keywords: ['csv to excel', 'csv to xlsx', 'convert csv to xlsx'],
  },
  {
    id: 'excel-to-csv',
    path: '/excel-to-csv',
    category: 'spreadsheet',
    name: 'Excel to CSV Converter',
    h1: 'Convert Excel (XLSX) to Clean CSV',
    seoTitle: 'Excel to CSV Converter (Local) | Formzilo',
    seoDescription:
      'Convert .xlsx workbooks into clean UTF-8 CSV files locally without uploading confidential data to any server.',
    subtitle:
      'Pick a sheet from your .xlsx workbook, clean extra spaces or formatting if desired, and export standard UTF-8 CSV.',
    badge: 'XLSX to CSV',
    defaultTab: 'convert-csv',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/csv-to-excel', '/split-sheet-by-column', '/remove-duplicates-excel', '/csv-cleaner'],
    keywords: ['excel to csv', 'xlsx to csv', 'convert excel to csv'],
  },
  {
    id: 'split-sheet-by-column',
    path: '/split-sheet-by-column',
    category: 'spreadsheet',
    name: 'Split Sheet by Column Value',
    h1: 'Split Excel or CSV by Column Value',
    seoTitle: 'Split Sheet by Column Value | Formzilo',
    seoDescription:
      'Split an Excel or CSV file into separate files grouped by any column (department, city, status) and download as a ZIP.',
    subtitle:
      'Choose any column to group rows into separate .xlsx or .csv files and download everything together in one ZIP archive.',
    badge: 'Split Sheet',
    defaultTab: 'split',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/excel-csv-merger', '/csv-cleaner', '/remove-duplicates-excel', '/excel-to-csv'],
    keywords: ['split excel by column', 'split csv by column value', 'group spreadsheet'],
  },

  // Tool 5: Word Formatting & Alignment Tool
  {
    id: 'word-document-formatter',
    path: '/word-document-formatter',
    category: 'word',
    name: 'Word Document Formatter',
    h1: 'Format & Align Word (DOCX) Online',
    seoTitle: 'Word Document Formatter (DOCX) | Formzilo',
    seoDescription:
      'Fix alignment, line spacing, fonts, margins, first-line indents, and extra blank lines in .docx files locally without losing images.',
    subtitle:
      'Edit DOCX XML directly in your browser to preserve images and structure while applying clean alignment, spacing, margins, and typography.',
    badge: 'DOCX Formatter',
    defaultPresetId: 'official-letter',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/justify-text-online', '/assignment-format-tool', '/word-to-pdf', '/word-counter'],
    keywords: ['word formatter', 'docx formatter', 'format word document online'],
  },
  {
    id: 'justify-text-online',
    path: '/justify-text-online',
    category: 'word',
    name: 'Justify Text & DOCX Online',
    h1: 'Justify Text & Word Documents Online',
    seoTitle: 'Justify Text & DOCX Online Free | Formzilo',
    seoDescription:
      'Justify paragraphs, normalize line spacing, remove extra spaces, and export clean .docx or .pdf directly in your browser.',
    subtitle:
      'Instantly apply clean justified alignment, remove messy double spaces/blank lines, and export formatted .docx or .pdf.',
    badge: 'Justify & Clean',
    defaultPresetId: 'assignment-thesis',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/word-document-formatter', '/assignment-format-tool', '/word-to-pdf', '/word-counter'],
    keywords: ['justify text online', 'justify word document', 'align text docx'],
  },
  {
    id: 'assignment-format-tool',
    path: '/assignment-format-tool',
    category: 'word',
    name: 'Assignment Format Tool',
    h1: 'Format College Assignments & Theses',
    seoTitle: 'Assignment Format Tool (DOCX) | Formzilo',
    seoDescription:
      'Apply Times New Roman 12pt, 1.5 line spacing, 1-inch margins, page numbers, and justified text to your assignment .docx locally.',
    subtitle:
      'Pre-loaded with the Assignment / Thesis preset (Times New Roman 12pt, 1.5 spacing, justified, page numbers) plus editable custom presets.',
    badge: 'Assignment Preset',
    defaultPresetId: 'assignment-thesis',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/word-document-formatter', '/justify-text-online', '/word-to-pdf', '/pdf-to-word'],
    keywords: ['assignment format tool', 'thesis formatter', 'times new roman 1.5 spacing docx'],
  },

  // Tool 6: Quick Extras
  {
    id: 'pdf-to-jpg',
    path: '/pdf-to-jpg',
    category: 'pdf',
    name: 'PDF to JPG / PNG',
    h1: 'Convert PDF Pages to JPG or PNG',
    seoTitle: 'PDF to JPG & PNG Converter | Formzilo',
    seoDescription:
      'Render PDF pages into crisp JPG or PNG images locally in your browser. Choose scale/DPI and download all pages as a ZIP archive.',
    subtitle:
      'Convert multi-page PDFs into individual JPG or PNG images locally using pdf.js and export everything in a single ZIP.',
    badge: 'PDF to Image',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/image-to-pdf', '/pdf-compressor', '/custom-kb-resizer', '/pdf-tools'],
    keywords: ['pdf to jpg', 'pdf to png', 'extract pdf pages as images'],
  },
  {
    id: 'add-page-numbers-pdf',
    path: '/add-page-numbers-pdf',
    category: 'pdf',
    name: 'Add Page Numbers to PDF',
    h1: 'Add Page Numbers to PDF Online',
    seoTitle: 'Add Page Numbers to PDF Free | Formzilo',
    seoDescription:
      'Stamp clean page numbers (Page 1 of N, bottom center/right) onto any PDF locally in your browser with zero server uploads.',
    subtitle:
      'Add customizable page numbering (position, start number, format, font size) to multi-page PDFs locally with pdf-lib.',
    badge: 'PDF Numbering',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/watermark-pdf', '/pdf-merger', '/pdf-compressor', '/pdf-tools'],
    keywords: ['add page numbers to pdf', 'number pdf pages', 'pdf page numbering'],
  },
  {
    id: 'watermark-pdf',
    path: '/watermark-pdf',
    category: 'pdf',
    name: 'Add Watermark to PDF',
    h1: 'Add Text Watermark to PDF Locally',
    seoTitle: 'Add Watermark to PDF (Offline) | Formzilo',
    seoDescription:
      'Stamp diagonal or footer text watermarks ("CONFIDENTIAL", "SELF ATTESTED", etc.) onto PDFs in your browser without uploading.',
    subtitle:
      'Add custom diagonal or centered text watermarks with adjustable opacity, size, and rotation completely inside your browser.',
    badge: 'PDF Watermark',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/add-page-numbers-pdf', '/unlock-pdf', '/pdf-compressor', '/pdf-tools'],
    keywords: ['watermark pdf', 'add watermark to pdf', 'self attested pdf watermark'],
  },
  {
    id: 'unlock-pdf',
    path: '/unlock-pdf',
    category: 'pdf',
    name: 'Unlock PDF (Owner Password)',
    h1: 'Unlock Your Own Password PDF Locally',
    seoTitle: 'Unlock PDF Password Locally | Formzilo',
    seoDescription:
      'Unlock a password-protected PDF you own locally in your browser using its known password to save an unrestricted copy with zero server uploads.',
    subtitle:
      'Enter the password of a PDF you legally own (such as bank statements or e-Aadhaar) to create an unlocked copy locally.',
    badge: 'PDF Unlock',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/pdf-compressor', '/pdf-tools', '/pdf-merger', '/watermark-pdf'],
    keywords: ['unlock pdf', 'remove pdf password locally', 'open password pdf'],
  },
  {
    id: 'word-counter',
    path: '/word-counter',
    category: 'text',
    name: 'Word Counter & Text Cleaner',
    h1: 'Word Counter & Text Cleaner Tool',
    seoTitle: 'Word Counter & Text Cleaner | Formzilo',
    seoDescription:
      'Count words, characters, sentences, paragraphs, and reading time while cleaning extra spaces, line breaks, and case formatting locally.',
    subtitle:
      'Instant word/character/sentence counter with essay limits, reading time, extra-space cleanup, and case conversion.',
    badge: 'Text Utility',
    lastVerified: DOCUMENT_TOOLS_LAST_VERIFIED,
    relatedPaths: ['/justify-text-online', '/word-document-formatter', '/text-to-excel', '/pdf-to-word'],
    keywords: ['word counter', 'character counter', 'text cleaner', 'remove extra spaces'],
  },
];

export const DOCUMENT_TOOLS_BY_PATH = Object.fromEntries(
  DOCUMENT_TOOLS.map((tool) => [tool.path, tool])
);

export function getDocumentToolHref(tool) {
  if (tool?.canonicalPath && tool.defaultTargetKb) {
    return `${tool.canonicalPath}?target=${tool.defaultTargetKb}`;
  }
  return tool?.path || '/document-tools';
}

export function getDocumentToolLink(href) {
  const [toolPath, query = ''] = href.split('?');
  const tool = DOCUMENT_TOOLS_BY_PATH[toolPath];
  if (!tool) return null;

  const targetKb = Number(new URLSearchParams(query).get('target'));
  const targetTool = targetKb
    ? DOCUMENT_TOOLS.find(
        (candidate) =>
          candidate.canonicalPath === toolPath && candidate.defaultTargetKb === targetKb
      )
    : null;
  const linkTool = targetTool || tool;

  return { to: href, label: linkTool.name, description: linkTool.subtitle };
}

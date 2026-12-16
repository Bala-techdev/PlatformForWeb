import { DOCUMENT_TOOLS } from '../documentTools.js';
import { EXAMS } from '../exams.js';
import { PHASE3_TOOLS } from '../phase3Tools.js';
import { STUDENT_TOOLS } from '../studentTools.js';
import ibpsContent from './ibps-po-clerk-kit.js';
import aadhaarPdfContent from './compress-aadhaar-pdf.js';
import pdfCompressorContent from './pdf-compressor.js';
import sscContent from './ssc-photo-signature.js';
import tnpscContent from './tnpsc-photo-resizer.js';
import upscContent from './upsc-photo-resizer.js';
import neetJeeContent from './neet-jee-photo.js';
import photoNameDateContent from './photo-name-date-strip.js';
import customKbResizerContent from './custom-kb-resizer.js';
import imageToPdfContent from './image-to-pdf.js';

export const PAGE_CONTENT_BY_PATH = Object.fromEntries(
  [
    ibpsContent,
    aadhaarPdfContent,
    pdfCompressorContent,
    sscContent,
    tnpscContent,
    upscContent,
    neetJeeContent,
    photoNameDateContent,
    customKbResizerContent,
    imageToPdfContent,
  ].map((content) => [
    content.path,
    content,
  ])
);

const CUSTOM_TOOL_PATHS = [
  '/custom-kb-resizer',
  '/photo-name-date-strip',
  '/thumb-impression-cleaner',
  '/image-to-pdf',
  '/pdf-tools',
  '/signature-cleaner',
  '/dpi-changer',
  '/pdf-merger',
  '/photo-signature-joiner',
  '/passport-photo-sheet',
  '/batch-resizer',
  '/background-tools',
  '/document-checklist',
  '/preset-builder',
  '/datalab',
  '/flow',
  '/flow/image-workspace',
  '/flow/pdf-workspace',
  '/flow/batch-processing',
  '/my-exams',
];

export const INDEXABLE_TOOL_ALLOWLIST = new Set([
  '/flow',
  '/pdf-to-word',
  '/compress-pan-card-pdf',
  '/watermark-pdf',
  '/upi-qr-code-generator',
  '/custom-kb-resizer',
  '/image-to-pdf',
  '/pdf-merger',
  '/signature-cleaner',
  '/dpi-changer',
  '/passport-photo-sheet',
  '/batch-resizer',
  '/photo-signature-joiner',
  '/heic-to-jpg',
  '/unlock-pdf',
  '/word-to-pdf',
  '/document-scanner',
  '/resume-maker',
]);

export const TOOL_SEO_PATHS = new Set([
  ...DOCUMENT_TOOLS.map((tool) => tool.path),
  ...STUDENT_TOOLS.map((tool) => tool.path),
  ...PHASE3_TOOLS.map((tool) => tool.path),
  ...EXAMS.map((exam) => exam.canonicalPath),
  ...CUSTOM_TOOL_PATHS,
]);

export function getPageContentWordCount(content) {
  if (!content) return 0;
  const values = [];
  const collect = (value) => {
    if (typeof value === 'string') values.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect(content);
  return values.join(' ').match(/\b[\p{L}\p{N}]+\b/gu)?.length || 0;
}

export function hasCompletePageContent(content) {
  if (!content) return false;
  const introWords = content.intro?.trim().split(/\s+/).length || 0;
  return (
    introWords >= 30 &&
    introWords <= 60 &&
    content.steps?.length >= 3 &&
    content.steps.length <= 4 &&
    content.whyRejected?.length >= 3 &&
    content.beforeUpload?.length >= 3 &&
    content.mistakes?.length >= 3 &&
    content.deviceTips?.phone?.length >= 2 &&
    content.deviceTips?.laptop?.length >= 2 &&
    Boolean(content.workedExample?.asset && content.workedExample?.alt && content.workedExample?.caption) &&
    content.faqs?.length >= 5 &&
    content.faqs.length <= 8 &&
    getPageContentWordCount(content) >= 450
  );
}

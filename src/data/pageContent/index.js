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
import signatureCleanerContent from './signature-cleaner.js';
import resumeMakerContent from './resume-maker.js';
import wordToPdfContent from './word-to-pdf.js';
import pdfToWordContent from './pdf-to-word.js';
import watermarkPdfContent from './watermark-pdf.js';
import unlockPdfContent from './unlock-pdf.js';
import heicToJpgContent from './heic-to-jpg.js';
import compressPanCardPdfContent from './compress-pan-card-pdf.js';
import batchResizerContent from './batch-resizer.js';
import dpiChangerContent from './dpi-changer.js';
import photoBackgroundContent from './photo-background.js';
import passportPhotoSheetContent from './passport-photo-sheet.js';
import photoSignatureJoinerContent from './photo-signature-joiner.js';
import pdfMergerContent from './pdf-merger.js';
import documentScannerContent from './document-scanner.js';
import examChecklistContent from './exam-checklist.js';
import removeLineBreaksContent from './remove-line-breaks.js';
import unicodeToBaminiContent from './unicode-to-bamini.js';
import textCleanerContent from './text-cleaner.js';
import attendanceCalculatorContent from './attendance-calculator.js';
import hindiTypingTestContent from './hindi-typing-test.js';
import studyTimetableMakerContent from './study-timetable-maker.js';
import dateDifferenceCalculatorContent from './date-difference-calculator.js';
import typingTestContent from './typing-test.js';
import tamilFontConverterContent from './tamil-font-converter.js';
import averageMarksCalculatorContent from './average-marks-calculator.js';
import hindiOcrContent from './hindi-ocr.js';
import tamilOcrContent from './tamil-ocr.js';
import imageToTextContent from './image-to-text.js';
import compressPdf50kbContent from './compress-pdf-to-50kb.js';
import compressPdf100kbContent from './compress-pdf-to-100kb.js';
import { INTERNATIONAL_KIT_CONTENT } from './international-kits.js';
import { INDIAN_EXAM_KIT_CONTENT } from './indian-exam-kits.js';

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
    signatureCleanerContent,
    resumeMakerContent,
    wordToPdfContent,
    pdfToWordContent,
    watermarkPdfContent,
    unlockPdfContent,
    heicToJpgContent,
    compressPanCardPdfContent,
    batchResizerContent,
    dpiChangerContent,
    photoBackgroundContent,
    passportPhotoSheetContent,
    photoSignatureJoinerContent,
    pdfMergerContent,
    documentScannerContent,
    examChecklistContent,
    removeLineBreaksContent,
    unicodeToBaminiContent,
    textCleanerContent,
    attendanceCalculatorContent,
    hindiTypingTestContent,
    studyTimetableMakerContent,
    dateDifferenceCalculatorContent,
    typingTestContent,
    tamilFontConverterContent,
    averageMarksCalculatorContent,
    hindiOcrContent,
    tamilOcrContent,
    imageToTextContent,
    compressPdf50kbContent,
    compressPdf100kbContent,
    ...INTERNATIONAL_KIT_CONTENT,
    ...INDIAN_EXAM_KIT_CONTENT,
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
  '/compress-pdf-to-50kb',
  '/compress-pdf-to-100kb',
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

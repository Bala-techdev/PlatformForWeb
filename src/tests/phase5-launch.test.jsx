import PdfHealthPage from '../pages/PdfHealthPage.jsx';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';
import { Layout } from '../components/Layout.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { AppRoutes } from '../routes/AppRoutes.jsx';
import {
  compressCanvasToTargetKb,
  processImageToPng,
  processImageToTargetJpg,
} from '../utils/imageProcessor.js';
import { readJpegDpiMetadata } from '../utils/jpegDpi.js';
import { readBinaryBytes } from '../utils/validation.js';
import { EXAMS, TOP_LEVEL_EXAM_ROUTES } from '../data/exams.js';
import guidesData from '../data/guides.json';
import { CALCULATOR_GUIDES } from '../data/calculatorGuides.js';
import { CALCULATOR_EDITORIAL } from '../data/calculators/editorial.js';
import { decodePresetShareParam, encodePresetShareParam } from '../utils/customPresets.js';
import { extractPdfPages, loadPdfLib } from '../utils/pdfProcessor.js';
import { autoCropSignatureImageData } from '../utils/signatureCleaner.js';

import HomePage from '../pages/HomePage.jsx';
import SmartFixPage from '../pages/SmartFixPage.jsx';
import FlowPage from '../pages/FlowPage.jsx';
import DataLabPage from '../pages/DataLabPage.jsx';
import AllToolsPage from '../pages/AllToolsPage.jsx';
import ExamKitsPage from '../pages/ExamKitsPage.jsx';
import PresetPage from '../pages/PresetPage.jsx';
import CustomKbResizerPage from '../pages/CustomKbResizerPage.jsx';
import PhotoNameDatePage from '../pages/PhotoNameDatePage.jsx';
import ThumbCleanerPage from '../pages/ThumbCleanerPage.jsx';
import ImageToPdfPage from '../pages/ImageToPdfPage.jsx';
import PdfToolsPage from '../pages/PdfToolsPage.jsx';
import SignatureCleanerPage from '../pages/SignatureCleanerPage.jsx';
import DpiChangerPage from '../pages/DpiChangerPage.jsx';
import PdfMergerPage from '../pages/PdfMergerPage.jsx';
import PhotoSignatureJoinerPage from '../pages/PhotoSignatureJoinerPage.jsx';
import PhotoSheetMakerPage from '../pages/PhotoSheetMakerPage.jsx';
import BatchResizerPage from '../pages/BatchResizerPage.jsx';
import PhotoBackgroundPage from '../pages/PhotoBackgroundPage.jsx';
import ExamChecklistPage from '../pages/ExamChecklistPage.jsx';
import PresetBuilderPage from '../pages/PresetBuilderPage.jsx';
import DocumentToolsPage from '../pages/DocumentToolsPage.jsx';
import DocumentToolRoutePage from '../pages/DocumentToolRoutePage.jsx';
import StudentToolsPage from '../pages/StudentToolsPage.jsx';
import StudentToolRoutePage from '../pages/StudentToolRoutePage.jsx';
import Phase3ToolRoutePage from '../pages/Phase3ToolRoutePage.jsx';
import ExamNotificationsPage from '../pages/ExamNotificationsPage.jsx';
import MyExamsPage from '../pages/MyExamsPage.jsx';
import AboutPage from '../pages/AboutPage.jsx';
import HowItWorksPrivacyPage from '../pages/HowItWorksPrivacyPage.jsx';
import HowWeVerifyPage from '../pages/HowWeVerifyPage.jsx';
import RuleChangesPage from '../pages/RuleChangesPage.jsx';
import SitemapPage from '../pages/SitemapPage.jsx';
import GuidesPage from '../pages/GuidesPage.jsx';
import GuideArticlePage from '../pages/GuideArticlePage.jsx';
import ContactPage from '../pages/ContactPage.jsx';
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage.jsx';
import DisclaimerPage from '../pages/DisclaimerPage.jsx';
import TermsPage from '../pages/TermsPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import CalculatorsPage from '../pages/CalculatorsPage.jsx';
import AgeEligibilityCalculatorPage from '../pages/AgeEligibilityCalculatorPage.jsx';
import CgpaCalculatorPage from '../pages/CgpaCalculatorPage.jsx';
import EducationLoanCalculatorPage from '../pages/EducationLoanCalculatorPage.jsx';
import GovernmentSalaryCalculatorPage from '../pages/GovernmentSalaryCalculatorPage.jsx';
import SipCalculatorPage from '../pages/SipCalculatorPage.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const PAGES = {
  HomePage,
  SmartFixPage, PdfHealthPage,
  FlowPage,
  DataLabPage,
  AllToolsPage,
  ExamKitsPage,
  PresetPage,
  CustomKbResizerPage,
  PhotoNameDatePage,
  ThumbCleanerPage,
  ImageToPdfPage,
  PdfToolsPage,
  SignatureCleanerPage,
  DpiChangerPage,
  PdfMergerPage,
  PhotoSignatureJoinerPage,
  PhotoSheetMakerPage,
  BatchResizerPage,
  PhotoBackgroundPage,
  ExamChecklistPage,
  PresetBuilderPage,
  DocumentToolsPage,
  DocumentToolRoutePage,
  StudentToolsPage,
  StudentToolRoutePage,
  Phase3ToolRoutePage,
  ExamNotificationsPage,
  MyExamsPage,
  AboutPage,
  HowItWorksPrivacyPage,
  HowWeVerifyPage,
  RuleChangesPage,
  SitemapPage,
  GuidesPage,
  GuideArticlePage,
  ContactPage,
  PrivacyPolicyPage,
  DisclaimerPage,
  TermsPage,
  NotFoundPage,
  CalculatorsPage,
  AgeEligibilityCalculatorPage,
  CgpaCalculatorPage,
  EducationLoanCalculatorPage,
  GovernmentSalaryCalculatorPage,
  SipCalculatorPage,
};

const ALL_LAUNCH_ROUTES = [
  '/',
  '/all-tools',
  '/smart-fix', '/pdf-health-checker',
  '/exam-kits',
  ...Object.keys(TOP_LEVEL_EXAM_ROUTES),
  '/exam-kits/ssc-chsl',
  '/exam-kits/ibps-clerk',
  '/custom-kb-resizer',
  '/photo-name-date-strip',
  '/thumb-impression-cleaner',
  '/image-to-pdf',
  '/pdf-tools',
  '/pdf-compressor',
  '/signature-cleaner',
  '/dpi-changer',
  '/pdf-merger',
  '/photo-signature-joiner',
  '/passport-photo-sheet',
  '/batch-resizer',
  '/background-tools',
  '/document-checklist',
  '/preset-builder',
  '/exam-notifications',
  '/my-exams',
  '/calculators',
  '/age-eligibility-calculator',
  '/cgpa-to-percentage-calculator',
  '/education-loan-emi-calculator',
  '/government-salary-calculator',
  '/sip-calculator',
  '/about',
  '/how-it-works-privacy',
  '/how-we-verify',
  '/rule-changes',
  '/sitemap',
  '/blog',
  ...guidesData.guides.map((g) => `/blog/${g.slug}`),
  ...CALCULATOR_GUIDES.map((g) => `/blog/${g.slug}`),
  '/contact',
  '/privacy-policy',
  '/disclaimer',
  '/terms',
];

describe('Phase 5+ Launch Audit: Routes, SEO (<60 title / <160 desc), Blog Words, Tools & Accessibility', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('mounts all routes cleanly with zero console.error, unique SEO titles <= 60 chars, meta descriptions <= 160 chars, and landmarks', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const seenTitles = new Set();

    for (const routePath of ALL_LAUNCH_ROUTES) {
      document.title = '';
      document.head.innerHTML = '';
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      await act(async () => {
        root.render(
          <HelmetProvider>
            <ThemeProvider>
              <ConsentProvider>
                <LanguageProvider>
                  <MemoryRouter
                    initialEntries={[routePath]}
                    future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
                  >
                    <Layout>
                      <AppRoutes pages={PAGES} />
                    </Layout>
                  </MemoryRouter>
                </LanguageProvider>
              </ConsentProvider>
            </ThemeProvider>
          </HelmetProvider>
        );
      });

      expect(container.querySelector('header'), `Missing <header> on ${routePath}`).not.toBeNull();
      expect(container.querySelector('main#main-content'), `Missing <main> on ${routePath}`).not.toBeNull();
      expect(container.querySelector('footer'), `Missing <footer> on ${routePath}`).not.toBeNull();
      const h1 = container.querySelector('h1');
      expect(h1 && h1.textContent.trim().length > 0, `Missing <h1> on ${routePath}`).toBe(true);

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 25));
      });

      const titleStr = document.title;
      const canonicalHref =
        document.head.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
      const metaDesc =
        document.head.querySelector('meta[name="description"]')?.getAttribute('content') || '';

      expect(titleStr.trim().length, `Empty <title> on ${routePath}`).toBeGreaterThan(0);
      expect(titleStr.length, `SEO title > 60 chars on ${routePath}: "${titleStr}" (${titleStr.length})`).toBeLessThanOrEqual(60);
      expect(seenTitles.has(titleStr), `Duplicate <title> on ${routePath}: ${titleStr}`).toBe(false);
      seenTitles.add(titleStr);

      expect(metaDesc.trim().length, `Missing meta description on ${routePath}`).toBeGreaterThan(0);
      expect(metaDesc.length, `Meta desc > 160 chars on ${routePath}`).toBeLessThanOrEqual(160);
      expect(canonicalHref, `Missing canonical on ${routePath}`).toContain(
        routePath === '/' ? '/' : routePath
      );
      expect(container.textContent).not.toContain('Phase 0');
      expect(container.textContent).not.toContain('VITE_CONTACT_EMAIL');

      await act(async () => {
        root.unmount();
      });
      container.remove();
    }

    expect(errorSpy).not.toHaveBeenCalled();
  }, 15000);

  it('validates all 27 EXAMS rules and verifies all 10 blog articles exceed 700 words', () => {
    expect(EXAMS.length).toBeGreaterThanOrEqual(27);
    EXAMS.forEach((exam) => {
      expect(exam.slots.length).toBeGreaterThanOrEqual(1);
      expect(exam.FAQs.length).toBeGreaterThanOrEqual(5);
      expect(exam.seoTitle.length).toBeLessThanOrEqual(60);
      expect(exam.seoDescription.length).toBeLessThanOrEqual(160);
      const wordCount = [
        exam.fullName,
        ...exam.overview,
        ...exam.guideSteps,
        ...exam.rejectionReasons.flatMap((r) => [r.reason, r.fix]),
        ...exam.FAQs.flatMap((f) => [f.question, f.answer]),
      ]
        .join(' ')
        .trim()
        .split(/\s+/).length;
      expect(wordCount, `Exam ${exam.slug} content word count`).toBeGreaterThanOrEqual(350);
    });

    expect(guidesData.guides.length).toBeGreaterThanOrEqual(36);
    guidesData.guides.forEach((article) => {
      const wc = [
        article.title,
        article.summary,
        ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .trim()
        .split(/\s+/).length;
      expect(wc, `Article ${article.slug} word count`).toBeGreaterThanOrEqual(700);
    });
    CALCULATOR_GUIDES.forEach((article) => {
      const wc = [
        article.title,
        article.summary,
        ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .trim()
        .split(/\s+/).length;
      expect(wc, `Calculator article ${article.slug} word count`).toBeGreaterThanOrEqual(700);
    });
    Object.entries(CALCULATOR_EDITORIAL).forEach(([id, guide]) => {
      const wc = guide.sections.flatMap((section) => section.paragraphs).join(' ').trim().split(/\s+/).length;
      expect(wc, `${id} calculator guide word count`).toBeGreaterThanOrEqual(500);
      expect(wc, `${id} calculator guide word count`).toBeLessThanOrEqual(700);
    });
  });

  it('renders an unknown exam document pack slug as a noindex 404', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HelmetProvider>
          <ThemeProvider>
            <ConsentProvider>
              <LanguageProvider>
                <MemoryRouter
                  initialEntries={['/document-pack/not-a-real-exam']}
                  future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
                >
                  <Layout>
                    <AppRoutes pages={PAGES} />
                  </Layout>
                </MemoryRouter>
              </LanguageProvider>
            </ConsentProvider>
          </ThemeProvider>
        </HelmetProvider>
      );
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 25));
    });

    expect(container.querySelector('h1')?.textContent).toBe('Page Not Found');
    expect(document.head.querySelector('meta[name="robots"]')?.content).toContain('noindex');
    expect(container.textContent).not.toContain('Guided Exam Application Document Pack Maker');

    await act(async () => {
      root.unmount();
    });
  });

  it('tests KB binary search accuracy, autoCrop ink bounding box, share URL encoding, and PDF split', async () => {
    // 1. KB binary search accuracy
    const fakeCanvas = {};
    const mockEncoder = async (_c, _mime, quality) => {
      const bytes = Math.round(10 * 1024 + quality * 50 * 1024);
      return new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' });
    };
    const res = await compressCanvasToTargetKb(fakeCanvas, {
      minKB: 25,
      maxKB: 35,
      encoder: mockEncoder,
    });
    expect(res.inRange).toBe(true);
    expect(res.actualKB).toBeGreaterThanOrEqual(25);
    expect(res.actualKB).toBeLessThanOrEqual(35);

    // 2. Signature auto-crop around dark ink pixel at center of white image
    const w = 40;
    const h = 40;
    const data = new Uint8ClampedArray(w * h * 4).fill(255);
    for (let y = 18; y <= 22; y += 1) {
      for (let x = 15; x <= 25; x += 1) {
        const idx = (y * w + x) * 4;
        data[idx] = 10;
        data[idx + 1] = 10;
        data[idx + 2] = 10;
      }
    }
    const cropped = autoCropSignatureImageData({ width: w, height: h, data }, 2);
    expect(cropped.width).toBe(15);
    expect(cropped.height).toBe(9);

    // 3. Preset Share URL encoding/decoding strips images cleanly
    const token = encodePresetShareParam({
      name: 'Sample Test Rule',
      widthPx: 300,
      heightPx: 400,
      minKB: 20,
      maxKB: 50,
      dpi: 200,
      outputFormat: 'JPG',
      requiresNameDate: true,
    });
    const decoded = decodePresetShareParam(token);
    expect(decoded.valid).toBe(true);
    expect(decoded.preset.name).toBe('Sample Test Rule');
    expect(decoded.preset.widthPx).toBe(300);

    // 4. PDF page extract / split
    const { PDFDocument } = await loadPdfLib();
    const doc = await PDFDocument.create();
    doc.addPage([400, 500]);
    doc.addPage([400, 500]);
    doc.addPage([400, 500]);
    const pdfBytes = await doc.save();
    const pdfFile = new File([pdfBytes], 'multi.pdf', { type: 'application/pdf' });
    if (typeof pdfFile.arrayBuffer !== 'function') {
      pdfFile.arrayBuffer = async () =>
        pdfBytes.buffer.slice(pdfBytes.byteOffset, pdfBytes.byteOffset + pdfBytes.byteLength);
    }
    const splitRes = await extractPdfPages(pdfFile, '1, 3');
    expect(splitRes.verified).toBe(true);
    expect(splitRes.pageCount).toBe(2);
  });

  it('auto-patches JFIF DPI in processImageToTargetJpg, exports PNG, and supports Tools dropdown & HomePage', async () => {
    const OriginalImage = globalThis.Image;
    try {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ({
        fillStyle: '#FFFFFF',
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high',
        fillRect: vi.fn(),
        translate: vi.fn(),
        rotate: vi.fn(),
        drawImage: vi.fn(),
      }));
      globalThis.Image = class MockImg {
        constructor() {
          this.naturalWidth = 400;
          this.naturalHeight = 500;
        }
        set src(_v) {
          queueMicrotask(() => this.onload?.());
        }
      };

      const encoder = async (_canvas, _mime, quality) => {
        const len = Math.round(12000 + quality * 30000);
        const bytes = new Uint8Array(len);
        bytes.set([
          0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00,
          0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xda,
        ]);
        return new Blob([bytes], { type: 'image/jpeg' });
      };

      const jpgRes = await processImageToTargetJpg({
        imageSrc: 'blob:test',
        targetWidthPx: 200,
        targetHeightPx: 230,
        minKB: 20,
        maxKB: 40,
        dpi: 300,
        encoder,
      });

      expect(jpgRes.inRange).toBe(true);
      expect(jpgRes.dpi).toBe(300);
      const dpiMeta = readJpegDpiMetadata(await readBinaryBytes(jpgRes.blob));
      expect(dpiMeta.units).toBe(1);
      expect(dpiMeta.xDensity).toBe(300);
      expect(dpiMeta.yDensity).toBe(300);

      vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb, mime) => {
        cb(new Blob([new Uint8Array(18 * 1024)], { type: mime }));
      });
      const pngRes = await processImageToPng({
        imageSrc: 'blob:test',
        targetWidthPx: 300,
        targetHeightPx: 400,
        minKB: 10,
        maxKB: 50,
      });
      expect(pngRes.format).toBe('image/png');
      expect(pngRes.inRange).toBe(true);

      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      await act(async () => {
        root.render(
          <HelmetProvider>
            <ThemeProvider>
              <ConsentProvider>
                <LanguageProvider>
                  <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <Navbar />
                    <HomePage />
                  </MemoryRouter>
                </LanguageProvider>
              </ConsentProvider>
            </ThemeProvider>
          </HelmetProvider>
        );
      });

      const toolsBtn = Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Tools')
      );
      expect(toolsBtn).toBeTruthy();
      await act(async () => {
        toolsBtn.click();
      });
      expect(container.querySelector('[role="menu"]')).not.toBeNull();
      expect(container.textContent).toContain('Signature Background Cleaner');
      expect(container.textContent).toContain('Quick Access — Editor’s picks');
      expect(container.textContent).toContain('All Tools & Exam Presets Directory');
      expect(container.textContent).toContain('Your Documents Stay Yours.');
      expect(container.textContent).toContain('Frequently Asked Questions');

      await act(async () => {
        root.unmount();
      });
    } finally {
      globalThis.Image = OriginalImage;
    }
  });
});

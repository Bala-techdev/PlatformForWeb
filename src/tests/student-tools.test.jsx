import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';
import { Layout } from '../components/Layout.jsx';
import { AppRoutes } from '../routes/AppRoutes.jsx';
import StudentToolsPage from '../pages/StudentToolsPage.jsx';
import StudentToolRoutePage from '../pages/StudentToolRoutePage.jsx';
import HomePage from '../pages/HomePage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { STUDENT_TOOLS } from '../data/studentTools.js';
import { STUDENT_TOOL_CONTENT } from '../data/studentToolContent.js';
import {
  FRESHER_PRESETS,
  calculateResumeScore,
  exportResumeDocx,
  exportResumePdf,
} from '../utils/resumeEngine.js';
import {
  buildQrPayload,
  generateQrSvgString,
  getQrContrastRatio,
  isValidUpiId,
} from '../utils/qrGeneratorEngine.js';
import { evaluateTypingSession, segmentGraphemes } from '../utils/typingEngine.js';
import {
  baminiToUnicode,
  tamToUnicode,
  transliteratePhoneticTamil,
  unicodeToBamini,
  unicodeToTam,
} from '../utils/tamilFontConverter.js';
import {
  calculateAttendance,
  calculateAverageMarks,
  calculateDateDifference,
  calculateExamCountdown,
  calculatePercentage,
  calculateSemesterGpa,
} from '../utils/studentCalculators.js';
import { exportTimetableIcs, generateStudyTimetable } from '../utils/studyPlanner.js';
import {
  analyzeTextStats,
  extractEmailsFromText,
  removeDuplicateLinesText,
  sortLinesText,
} from '../utils/wordCounter.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const STUDENT_PAGES = new Proxy(
  {
    HomePage,
    StudentToolsPage,
    StudentToolRoutePage,
    NotFoundPage,
  },
  {
    get(target, prop) {
      return target[prop] || (() => null);
    },
  }
);

describe('Student & Everyday Tools Suite', () => {
  let rootContainer = null;
  let root = null;

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root.unmount();
      });
      root = null;
    }
    if (rootContainer) {
      rootContainer.remove();
      rootContainer = null;
    }
    vi.restoreAllMocks();
  });

  it('validates SEO titles (<= 60), descriptions (<= 160), lastVerified, and FAQs for all Student Tools', () => {
    expect(STUDENT_TOOLS.length).toBeGreaterThanOrEqual(35);
    const titles = new Set();
    const paths = new Set();

    for (const tool of STUDENT_TOOLS) {
      expect(tool.seoTitle.length).toBeLessThanOrEqual(60);
      expect(tool.seoDescription.length).toBeLessThanOrEqual(160);
      if (tool.examSlug) {
        expect(tool.lastVerified === null || /^\d{4}-\d{2}-\d{2}$/.test(tool.lastVerified)).toBe(true);
      } else {
        expect(tool.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
      expect(titles.has(tool.seoTitle)).toBe(false);
      expect(paths.has(tool.path)).toBe(false);
      titles.add(tool.seoTitle);
      paths.add(tool.path);

      const content = STUDENT_TOOL_CONTENT[tool.id];
      expect(content).toBeDefined();
      expect(content.faqs.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('renders /student-tools hub and key Student Tool routes with H1 and zero console errors', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const sampleRoutes = [
      '/student-tools',
      '/resume-maker',
      '/heic-to-jpg',
      '/upi-qr-code-generator',
      '/typing-test',
      '/bamini-to-unicode',
      '/attendance-calculator',
      '/study-timetable-maker',
      '/compress-aadhaar-pdf',
    ];

    for (const route of sampleRoutes) {
      rootContainer = document.createElement('div');
      document.body.appendChild(rootContainer);
      root = createRoot(rootContainer);

      await act(async () => {
        root.render(
          <HelmetProvider>
            <ThemeProvider>
              <ConsentProvider>
                <LanguageProvider>
                  <MemoryRouter
                    initialEntries={[route]}
                    future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
                  >
                    <Layout>
                      <AppRoutes pages={STUDENT_PAGES} />
                    </Layout>
                  </MemoryRouter>
                </LanguageProvider>
              </ConsentProvider>
            </ThemeProvider>
          </HelmetProvider>
        );
      });

      const h1 = rootContainer.querySelector('h1');
      expect(h1?.textContent?.trim().length).toBeGreaterThan(5);

      await act(async () => {
        root.unmount();
      });
      root = null;
      rootContainer.remove();
      rootContainer = null;
    }

    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('scores resumes and exports selectable-text PDF and .docx locally', async () => {
    const score = calculateResumeScore(FRESHER_PRESETS.campus);
    expect(score.score).toBe(100);
    expect(score.likelyOverflowsOnePage).toBe(false);

    const pdfBytes = await exportResumePdf(FRESHER_PRESETS.campus);
    expect(pdfBytes.byteLength).toBeGreaterThan(800);

    const docxBlob = await exportResumeDocx(FRESHER_PRESETS.campus);
    expect(docxBlob.size).toBeGreaterThan(1000);
  });

  it('builds UPI/WiFi QR payloads, validates UPI IDs, checks contrast, and generates SVG QR', async () => {
    expect(isValidUpiId('merchant@okaxis')).toBe(true);
    expect(isValidUpiId('bad-vpa')).toBe(false);

    const upiUri = buildQrPayload('upi', {
      upiId: 'merchant@okaxis',
      payeeName: 'Student Club',
      amount: '150',
      note: 'Fee',
    });
    expect(upiUri).toContain('upi://pay?');
    expect(upiUri).toContain('cu=INR');

    const wifiUri = buildQrPayload('wifi', { ssid: 'LabNet', password: 'secret', encryption: 'WPA' });
    expect(wifiUri).toContain('WIFI:T:WPA;S:LabNet;P:secret;');

    expect(getQrContrastRatio('#0f172a', '#ffffff')).toBeGreaterThan(10);
    expect(getQrContrastRatio('#fef08a', '#ffffff')).toBeLessThan(2);

    const svg = await generateQrSvgString(upiUri);
    expect(svg).toContain('<svg');
  });

  it('evaluates typing WPM, KDPH, and grapheme-aware Tamil/Hindi accuracy', () => {
    const tamilGraphemes = segmentGraphemes('தமிழ்');
    expect(tamilGraphemes.length).toBe(3); // த, மி, ழ்
    expect(segmentGraphemes('வணக்கம்').length).toBe(5);

    const res = evaluateTypingSession({
      targetText: 'hello world',
      typedText: 'hello world',
      elapsedSeconds: 30,
    });
    expect(res.accuracy).toBe(100);
    expect(res.netWpm).toBeGreaterThan(0);
    expect(res.kdph).toBeGreaterThan(0);
    expect(res.completed).toBe(true);
  });

  it('converts two-way Tamil Bamini/TAM <-> Unicode and phonetic transliteration', () => {
    const bamini = unicodeToBamini('வணக்கம்');
    expect(baminiToUnicode(bamini)).toBe('வணக்கம்');

    const prefixWord = 'சென்னை';
    expect(baminiToUnicode(unicodeToBamini(prefixWord))).toBe(prefixWord);

    const tam = unicodeToTam('தமிழ்');
    expect(tamToUnicode(tam)).toBe('தமிழ்');

    expect(transliteratePhoneticTamil('vanakkam')).toBe('வணக்கம்');
  });

  it('computes student calculators, grapheme-aware word stats, and study timetable + .ics export', () => {
    expect(calculatePercentage({ mode: 'marks-to-pct', a: 450, b: 500 }).result).toBe(90);
    expect(
      calculateAverageMarks([
        { obtained: 80, max: 100 },
        { obtained: 90, max: 100 },
      ]).overallPercent
    ).toBe(85);
    expect(calculateAttendance({ attended: 42, total: 60, targetPct: 75 }).classesNeeded).toBe(12);
    expect(calculateAttendance({ attended: 68, total: 80, targetPct: 75 }).classesCanMiss).toBe(10);
    expect(
      calculateSemesterGpa(
        [
          { credits: 4, gradePoint: 9 },
          { credits: 2, gradePoint: 6 },
        ],
        10
      ).gpa
    ).toBe(8);
    expect(calculateDateDifference('2026-01-01', '2026-01-11').totalDays).toBe(10);
    expect(calculateExamCountdown('2026-12-20', '2026-12-08').daysLeft).toBe(12);

    const plan = generateStudyTimetable({
      startDate: '2026-12-08',
      examDate: '2026-12-22',
      dailyHours: 4,
      restDays: [0],
      revisionDays: 3,
      subjects: [
        { name: 'Maths', priority: 3, difficulty: 3 },
        { name: 'English', priority: 2, difficulty: 1 },
      ],
    });
    expect(plan.totalDays).toBe(14);
    expect(plan.revisionDays).toBe(3);
    const ics = exportTimetableIcs(plan);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');

    expect(analyzeTextStats('வணக்கம் தமிழ்').words).toBe(2);
    expect(removeDuplicateLinesText('a\nb\na')).toBe('a\nb');
    expect(sortLinesText('c\na\nb')).toBe('a\nb\nc');
    expect(extractEmailsFromText('contact test@example.com today')).toEqual(['test@example.com']);
  });
});

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ExamChecklistTool } from '../components/ExamChecklistTool.jsx';
import { renderInlineCode, ToolEditorialSection } from '../components/ToolEditorialSection.jsx';
import OfficialPortalsPage from '../pages/OfficialPortalsPage.jsx';
import { EXAMS } from '../data/exams.js';
import verifiedRulesData from '../data/verifiedRules.json';
import { buildChecklistPdf } from '../utils/pdfProcessor.js';
import { readBinaryBytes } from '../utils/validation.js';
import { LanguageProvider } from '../context/LanguageContext.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const LEGACY_FLAGGED_SLUGS = [
  'ibps-po',
  'ibps-clerk',
  'pan-nsdl',
  'us-ds-160',
  'uk-passport',
  'canada-ircc',
];

async function extractPdfText(blob) {
  const bytes = await readBinaryBytes(blob);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = pdfjs.getDocument({ data: bytes, useSystemFonts: true });
  const doc = await task.promise;
  let fullText = '';
  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    fullText += content.items.map((item) => item.str).join(' ') + '\n';
  }
  await task.destroy();
  return fullText;
}

describe('V3.2.2 checklist accuracy, official portals, and inline code rendering', () => {
  it('shows zero unsupported Verified badges or legacy claims across all 29 exam checklist selections', async () => {
    expect(EXAMS).toHaveLength(29);
    const verifiedRuleCount = Object.values(verifiedRulesData?.exams || {})
      .flatMap((entry) => entry?.rules || [])
      .filter((r) => r.status === 'verified').length;
    expect(verifiedRuleCount).toBe(0);

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    try {
      await act(async () => {
        root.render(
          <HelmetProvider>
            <LanguageProvider>
              <MemoryRouter>
                <ExamChecklistTool />
              </MemoryRouter>
            </LanguageProvider>
          </HelmetProvider>
        );
      });

      const select = container.querySelector('#checklist-exam-select');
      expect(select).not.toBeNull();
      expect(select.options.length).toBe(29);

      // Zero dropdown options may claim "Rule checked"
      for (const opt of Array.from(select.options)) {
        expect(opt.textContent).not.toMatch(/Rule checked/i);
        expect(opt.textContent).toContain('Confirm in notice');
      }

      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
      for (const exam of EXAMS) {
        await act(async () => {
          setter.call(select, exam.slug);
          select.dispatchEvent(new Event('change', { bubbles: true }));
        });

        const text = container.textContent || '';
        expect(text, exam.slug).not.toMatch(/\bRule checked\b/i);
        expect(text, exam.slug).not.toMatch(/Verified against/i);
        expect(text, exam.slug).not.toMatch(/Rule source:\s*official notification/i);
        expect(text, exam.slug).not.toMatch(/Last [Vv]erified/i);
        expect(text, exam.slug).not.toMatch(/Last Checked:/i);
        expect(text, exam.slug).toContain('Unverified (manual preparation)');

        // No emerald "Verified" badge spans
        const badges = Array.from(container.querySelectorAll('li span')).map((el) => el.textContent.trim());
        expect(badges.filter((b) => b === 'Verified'), exam.slug).toHaveLength(0);

        // No raw unverified pixel dimensions in slot details
        for (const slot of exam.slots || []) {
          expect(text, `${exam.slug}:${slot.id}`).not.toContain(`${slot.widthPx} × ${slot.heightPx} px`);
        }
      }
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('builds checklist PDFs without legacy Verified claims or raw unverified dimensions for previously flagged presets', async () => {
    for (const slug of LEGACY_FLAGGED_SLUGS) {
      const preset = EXAMS.find((e) => e.slug === slug);
      expect(preset, slug).toBeTruthy();

      const res = await buildChecklistPdf(preset, [
        {
          id: 'slot-photo',
          title: 'Photograph (PHOTO)',
          detail: 'Unverified — enter exact dimensions, KB range, and format from active official notice',
          checked: false,
          unverified: true,
        },
      ]);

      expect(res.verified).toBe(true);
      const pdfText = await extractPdfText(res.blob);
      expect(pdfText, slug).toContain('STATUS: UNVERIFIED - CONFIRM WITH OFFICIAL NOTIFICATION');
      expect(pdfText, slug).toContain('Official Rules Verified: No');
      expect(pdfText, slug).not.toMatch(/STATUS:\s*VERIFIED/i);
      expect(pdfText, slug).not.toMatch(/Verified against/i);
      expect(pdfText, slug).not.toMatch(/Last Checked:/i);
      for (const slot of preset.slots || []) {
        expect(pdfText, `${slug}:${slot.id}`).not.toContain(`${slot.widthPx}x${slot.heightPx} px`);
      }
    }
  });

  it('renders official-portals without backticks and distinguishes URL checks from exam rule verification', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    try {
      await act(async () => {
        root.render(
          <HelmetProvider>
            <LanguageProvider>
              <MemoryRouter>
                <OfficialPortalsPage />
              </MemoryRouter>
            </LanguageProvider>
          </HelmetProvider>
        );
      });

      const text = container.textContent || '';
      expect(text).not.toContain('`');
      expect(text).not.toMatch(/\bVerified On\b/);
      expect(text).toContain('URL Checked On');
      expect(text).toContain('does not verify examination photo, signature, file-size');
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('renders inline backtick spans in ToolEditorialSection safely as <code> elements', async () => {
    const rendered = renderInlineCode('Use `upi://pay` with `name@bank`.');
    expect(Array.isArray(rendered)).toBe(true);

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    try {
      await act(async () => {
        root.render(
          <MemoryRouter>
            <ToolEditorialSection
              content={{
                whatItDoes: 'Creates standard `upi://pay` links like `merchant@okaxis`.',
                howToTitle: 'Steps',
                steps: ['Enter `name@bank`.'],
                faqs: [{ question: 'Works?', answer: 'Yes, encodes `upi://pay`.' }],
              }}
            />
          </MemoryRouter>
        );
      });

      expect(container.textContent).not.toContain('`');
      const codes = Array.from(container.querySelectorAll('code')).map((c) => c.textContent);
      expect(codes).toEqual(['upi://pay', 'merchant@okaxis', 'name@bank', 'upi://pay']);
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });
});

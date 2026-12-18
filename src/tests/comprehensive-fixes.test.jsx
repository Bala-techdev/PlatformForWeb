import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';
import { readCompatStorage, removeCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';
import { OFFICIAL_DOMAINS, isAllowlistedOfficialUrl } from '../config/officialDomains.js';
import { EXAM_DATA_BY_SLUG, isExamContentComplete } from '../data/exams/index.js';
import { isValidIsoDate } from '../utils/examTracker.js';
import ContactPage from '../pages/ContactPage.jsx';
import ExamNotificationsPage from '../pages/ExamNotificationsPage.jsx';
import MyExamsPage from '../pages/MyExamsPage.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function renderWithProviders(ui, initialEntry = '/') {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  return {
    container,
    root,
    async mount() {
      await act(async () => {
        root.render(
          <HelmetProvider>
            <ThemeProvider>
              <ConsentProvider>
                <LanguageProvider>
                  <MemoryRouter
                    initialEntries={[initialEntry]}
                    future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
                  >
                    {ui}
                  </MemoryRouter>
                </LanguageProvider>
              </ConsentProvider>
            </ThemeProvider>
          </HelmetProvider>
        );
      });
    },
    async unmount() {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    },
  };
}

describe('Comprehensive Audit Fixes Regression Suite', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  it('migrates legacy examsnap.* localStorage values transparently to formzilo.* keys', () => {
    localStorage.setItem('examsnap.theme', 'dark');
    expect(readCompatStorage('formzilo.theme', 'examsnap.theme')).toBe('dark');

    writeCompatStorage('formzilo.theme', 'light', 'examsnap.theme');
    expect(localStorage.getItem('formzilo.theme')).toBe('light');
    expect(localStorage.getItem('examsnap.theme')).toBeNull();

    localStorage.setItem('examsnap.theme', 'legacy');
    removeCompatStorage('formzilo.theme', 'examsnap.theme');
    expect(localStorage.getItem('formzilo.theme')).toBeNull();
    expect(localStorage.getItem('examsnap.theme')).toBeNull();
  });

  it('validates strict calendar ISO dates without accepting impossible dates', () => {
    expect(isValidIsoDate('2026-12-17')).toBe(true);
    expect(isValidIsoDate('2026-02-29')).toBe(false);
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('')).toBe(false);
  });

  it('validates ContactPage semantic form, honeypot field, inline errors, and valid submission feedback', async () => {
    const view = renderWithProviders(<ContactPage />, '/contact');
    await view.mount();

    const form = view.container.querySelector('form');
    expect(form).not.toBeNull();
    expect(form.querySelector('input[name="company"]')).not.toBeNull();

    // Submit empty details -> inline error alert
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    const alert = view.container.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(alert.textContent).toContain('at least 15 characters');

    // Fill valid fields and submit
    const textarea = form.querySelector('#contact-details');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    await act(async () => {
      setter.call(textarea, 'SSC CHSL signature max KB limit changed in the latest cycle notification.');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    const status = view.container.querySelector('[role="status"]');
    expect(status).not.toBeNull();
    expect(status.textContent).toContain('Report validated locally');

    await view.unmount();
  });

  it('hides .ics and Google Calendar buttons on unverified notification items and shows My Exams link fallback', async () => {
    const view = renderWithProviders(<ExamNotificationsPage />, '/exam-notifications');
    await view.mount();

    const gcalLinks = view.container.querySelectorAll('a[href*="calendar.google.com"]');
    const addIcsButtons = Array.from(view.container.querySelectorAll('button')).filter((btn) =>
      btn.textContent.includes('Add .ics')
    );
    expect(gcalLinks.length).toBe(0);
    expect(addIcsButtons.length).toBe(0);
    expect(view.container.textContent).toContain('Set Date in My Exams');

    await view.unmount();
  });

  it('disables .ics calendar export on MyExamsPage when no valid date is saved', async () => {
    localStorage.setItem(
      'formzilo.myExams.v1',
      JSON.stringify([
        {
          id: 'ssc-chsl-test',
          exam: 'SSC CHSL',
          lastDate: '',
          examDate: '',
          status: 'applied',
        },
      ])
    );

    const view = renderWithProviders(<MyExamsPage />, '/my-exams');
    await view.mount();

    const disabledBtn = Array.from(view.container.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Set date for .ics')
    );
    expect(disabledBtn).toBeTruthy();
    expect(disabledBtn.disabled).toBe(true);

    await view.unmount();
  });

  it('verifies all 21 priority exam kits pass isExamContentComplete with allowlisted official URLs and safe unverified defaults', () => {
    const prioritySlugs = [
      'tnpsc',
      'ssc-cgl',
      'ibps-po',
      'upsc',
      'neet-ug',
      'ssc-chsl',
      'ssc-gd',
      'ibps-clerk',
      'sbi',
      'lic',
      'rrb-ntpc',
      'rrb-group-d',
      'jee-main',
      'gate',
      'cuet',
      'tnpsc-group-4',
      'tnusrb',
      'trb',
      'india-post-gds',
      'passport-seva',
      'pan-nsdl',
    ];

    for (const slug of prioritySlugs) {
      const data = EXAM_DATA_BY_SLUG[slug];
      expect(data, `Missing exam data for ${slug}`).toBeTruthy();
      expect(isExamContentComplete(data), `Incomplete content for ${slug}`).toBe(true);
      expect(isAllowlistedOfficialUrl(data.officialWebsite.value, OFFICIAL_DOMAINS)).toBe(true);
      expect(data.importantDates).toEqual([]);
    }
  });
});

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const localizedHeadings = [
  { route: 'document-tools', key: 'Document Tools — PDF, Word & Spreadsheet Utilities', ns: 'catalog' },
  { route: 'calculators', key: 'Everyday Academic & Planning Calculators', ns: 'catalog' },
  { route: 'blog', key: 'Indian Exam Document Preparation Blog & Guides', ns: 'catalog' },
  { route: 'official-portals', key: 'Official Indian Exam & Application Portals Directory', ns: 'catalog' },
  { route: 'resources', key: 'Applicant Resources, Official Portals & Free Study Links', ns: 'catalog' },
  { route: 'student-tools', key: 'Student & Everyday Tools — Resume, QR, Typing & Study Planners', ns: 'catalog' },
];
const localizedContent = [
  { route: 'student-tools', key: 'Best Student & Career Guides' },
  { route: 'exam-kits', key: 'How Exam & Visa Kits Work — And How to Verify Presets' },
  { route: 'exam-notifications', key: 'Closing Soon (Verified Deadlines)' },
  { route: 'official-portals', key: 'Common Lookalike / Phishing Red Flags' },
  { route: 'resources', key: 'Tools for Applicants (100% Browser-Local)' },
  { route: 'calculators', key: 'Planning an Education Loan' },
  { route: 'all-tools', key: 'How to Use the Formzilo Tools Directory' },
  { route: 'blog', key: 'hint:/blog/how-to-write-a-fresher-resume' },
];

describe('P1-4B generated hub localization', () => {
  for (const language of ['ta', 'hi']) {
    for (const entry of localizedHeadings) {
      it(`renders ${language}/${entry.route} with its localized heading`, () => {
        const file = `dist/${language}/${entry.route}/index.html`;
        expect(fs.existsSync(file), `missing generated route ${file}`).toBe(true);
        const html = fs.readFileSync(file, 'utf8');
        const messages = JSON.parse(fs.readFileSync(`src/locales/${language}/${entry.ns}.json`, 'utf8'));
        const localized = messages[entry.key];
        const body = html.slice(html.indexOf('<body'));
        expect(localized).toBeTruthy();
        expect(body).toContain(localized);
        expect(body).not.toContain(entry.key);
      });
    }
    for (const entry of localizedContent) {
      it(`renders ${language}/${entry.route} with localized shared content`, () => {
        const html = fs.readFileSync(`dist/${language}/${entry.route}/index.html`, 'utf8');
        const messages = JSON.parse(fs.readFileSync(`src/locales/${language}/catalog.json`, 'utf8'));
        expect(html).toContain(messages[entry.key]);
        expect(messages[entry.key]).not.toBe(entry.key);
      });
    }
  }
});

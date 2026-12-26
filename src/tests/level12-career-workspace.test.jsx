import { describe, it, expect, beforeEach } from 'vitest';
import {
  checkResumeReadabilityAndCompleteness,
  compareResumeToJobDescription,
  compileCoverLetter,
  deleteResumeVersion,
  exportAssignmentCoverPagePdf,
  INTERVIEW_PREP_CHECKLIST,
  loadInternshipApplications,
  loadResumeVersions,
  PROJECT_BULLET_TEMPLATES,
  saveInternshipApplications,
  saveResumeVersion,
  validatePortfolioLinks,
  validateResumePdfSize,
} from '../utils/careerWorkspace.js';
import { exportResumeDocx, exportResumePdf } from '../utils/resumeEngine.js';

describe('Level 12: Career and Resume Workspace', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates portfolio links and blocks dangerous schemes', () => {
    const res = validatePortfolioLinks('github.com/user | https://example.org | javascript:alert(1) | invalid');
    expect(res[0].valid).toBe(true);
    expect(res[0].normalized).toBe('https://github.com/user');
    expect(res[1].valid).toBe(true);
    expect(res[2].valid).toBe(false);
    expect(res[3].valid).toBe(false);
  });

  it('validates resume PDF byte size against portal limits', () => {
    expect(validateResumePdfSize(0, 500).ok).toBe(false);
    expect(validateResumePdfSize(200 * 1024, 500).ok).toBe(true);
    expect(validateResumePdfSize(600 * 1024, 500).ok).toBe(false);
  });

  it('computes transparent readability/completeness checks and flags placeholders & missing fields', () => {
    const review = checkResumeReadabilityAndCompleteness({
      name: 'José María Núñez — Very Long International Full Name For Layout Testing',
      email: '',
      phone: '',
      location: '',
      links: 'javascript:bad()',
      objective: 'Short',
      education: ['B.E. CSE — [Insert CGPA placeholder]'],
      projects: ['Built a local PDF tool supporting offline workflows.'],
      skills: 'JS, React',
    });
    expect(review.score).toBeLessThan(100);
    expect(review.placeholderCount).toBe(1);
    expect(review.invalidLinks.length).toBe(1);
    expect(review.actionVerbCount).toBe(1);
    expect(review.scoreExplanation).toContain('6 total checks');
    expect(review.disclaimer.toLowerCase()).toContain('does not guarantee');
    expect(PROJECT_BULLET_TEMPLATES.length).toBeGreaterThanOrEqual(4);
    expect(INTERVIEW_PREP_CHECKLIST.length).toBeGreaterThanOrEqual(6);
  });

  it('compares job description keywords including objective text', () => {
    const match = compareResumeToJobDescription(
      {
        objective: 'Seeking a Python and SQL data analyst internship',
        skills: 'Excel, Tableau',
        projects: [],
        education: [],
        experience: [],
      },
      'Looking for a Python, SQL, and Docker developer with Excel experience'
    );
    expect(match.matched).toContain('python');
    expect(match.matched).toContain('sql');
    expect(match.missing).toContain('docker');
    expect(match.explanation).toContain('25 frequent');
  });

  it('compiles cover letter templates and manages local versions & internship tracker', () => {
    const letter = compileCoverLetter('internship', {
      name: 'Ananya',
      role: 'Frontend Intern',
      company: 'Acme Tech',
      degree: 'B.Tech',
      skills: 'React, CSS',
      phone: '9999999999',
      email: 'ananya@example.com',
    });
    expect(letter.subject).toContain('Frontend Intern');
    expect(letter.body).toContain('Acme Tech');

    const saved = saveResumeVersion('Fresher v1', { name: 'Ananya', skills: 'React' });
    expect(saved.ok).toBe(true);
    expect(loadResumeVersions().length).toBe(1);
    deleteResumeVersion(saved.entry.id);
    expect(loadResumeVersions().length).toBe(0);

    expect(saveInternshipApplications([{ id: 'i1', company: 'Acme', role: 'Intern', status: 'applied' }]).ok).toBe(true);
    expect(loadInternshipApplications()[0].company).toBe('Acme');
  });

  it('exports valid PDF (including multi-page & cover page) and DOCX blobs locally', async () => {
    const longProjects = Array.from({ length: 35 }, (_, i) => `Project ${i + 1}: Built tool module with documentation and tests.`);
    const resume = {
      name: 'Aarav Núñez Sharma — Long Candidate Name For Wrapping',
      title: 'B.E. Computer Science',
      email: 'aarav@example.com',
      phone: '+91 98765 43210',
      location: 'Chennai',
      objective: 'Computer science graduate seeking software engineering role.',
      education: ['B.E. CSE (2022-2026)'],
      projects: longProjects,
      skills: 'JavaScript, React, Python',
      experience: [],
    };
    const pdfBytes = await exportResumePdf(resume);
    expect(pdfBytes.byteLength).toBeGreaterThan(500);
    expect(new TextDecoder().decode(pdfBytes.slice(0, 5))).toBe('%PDF-');

    const coverBytes = await exportAssignmentCoverPagePdf({
      institution: 'Example Engineering College',
      department: 'Computer Science',
      courseTitle: 'Software Engineering',
      assignmentTitle: 'Local-First Web Utilities Architecture Report',
      studentName: 'José Aarav',
      rollNumber: '22CS101',
    });
    expect(coverBytes.byteLength).toBeGreaterThan(500);
    expect(new TextDecoder().decode(coverBytes.slice(0, 5))).toBe('%PDF-');

    const docxBlob = await exportResumeDocx(resume);
    expect(docxBlob.size).toBeGreaterThan(1000);
  });
});

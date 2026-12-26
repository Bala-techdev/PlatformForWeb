import { customerStorage } from './customerSession.js';
/**
 * Formzilo V3 Level 12 — Career and Resume Workspace utilities.
 * All processing and storage remain strictly browser-local.
 * Deterministic checks explain how every score is computed and never claim
 * universal ATS acceptance or guaranteed hiring selection.
 */
import { loadJsPdf } from './wordToPdf.js';
import {
  analyzeJdKeywords,
  calculateResumeScore,
  COVER_LETTER_TEMPLATES,
} from './resumeEngine.js';

export const RESUME_VERSIONS_KEY = 'formzilo.resumeVersions.v1';
export const INTERNSHIP_TRACKER_KEY = 'formzilo.internships.v1';

export const INTERNSHIP_STATUSES = [
  { id: 'saved', label: 'Saved' },
  { id: 'applied', label: 'Applied' },
  { id: 'assessment', label: 'Online Assessment' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
  { id: 'closed', label: 'Closed' },
];

export const PROJECT_BULLET_TEMPLATES = [
  {
    id: 'software-project',
    category: 'Software / Web',
    template: 'Built [project name] using [tech stack] to solve [problem], supporting [user count or workflow] (replace with your real metric).',
  },
  {
    id: 'data-analysis',
    category: 'Data / Excel / Python',
    template: 'Analyzed [dataset description] in [Excel/Python/SQL] and cleaned [row count] records to produce [dashboard/report outcome].',
  },
  {
    id: 'internship-work',
    category: 'Internship',
    template: 'Collaborated with [team] during [month–month] to deliver [feature/task], documenting [process or test outcome].',
  },
  {
    id: 'core-engineering',
    category: 'Core / Electronics / Mech',
    template: 'Designed and tested [prototype/circuit/model] using [tool/standard], verifying [measured parameter against target].',
  },
];

export const INTERVIEW_PREP_CHECKLIST = [
  { id: 'resume-match', label: 'Reviewed every bullet on the resume you submitted for this role' },
  { id: 'self-intro', label: 'Practiced a clear 60-second introduction (education, skills, project)' },
  { id: 'project-deep-dive', label: 'Can explain architecture, challenges, and trade-offs of your top 2 projects' },
  { id: 'core-fundamentals', label: 'Revised role-specific fundamentals and common technical/aptitude questions' },
  { id: 'org-research', label: 'Checked company products, role description, and recent public announcements' },
  { id: 'questions-ready', label: 'Prepared 2–3 thoughtful questions to ask the interviewer' },
  { id: 'docs-ready', label: 'PDF resume copy, ID proof, and portfolio links verified working' },
];

/**
 * Validates portfolio / profile links separated by "|", ",", or newlines.
 * Rejects dangerous schemes (javascript:, data:, vbscript:) and malformed URLs.
 */
export function validatePortfolioLinks(linksText) {
  const raw = String(linksText || '')
    .split(/[|,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return raw.map((entry) => {
    const lower = entry.toLowerCase();
    if (/^(javascript|data|vbscript):/.test(lower)) {
      return { raw: entry, normalized: '', valid: false, reason: 'Unsupported or unsafe URL scheme.' };
    }
    const candidate = /^https?:\/\//i.test(entry) ? entry : `https://${entry}`;
    try {
      const url = new URL(candidate);
      if (!url.hostname || !url.hostname.includes('.')) {
        return { raw: entry, normalized: '', valid: false, reason: 'Missing valid domain name.' };
      }
      return { raw: entry, normalized: url.toString(), valid: true, reason: '' };
    } catch {
      return { raw: entry, normalized: '', valid: false, reason: 'Malformed URL.' };
    }
  });
}

/**
 * Checks resume PDF file size against an editable portal limit (in KB, 1 KB = 1024 bytes).
 */
export function validateResumePdfSize(byteLength, maxKb = 1024) {
  const bytes = Math.max(0, Number(byteLength) || 0);
  const limitKb = Math.max(10, Number(maxKb) || 1024);
  const sizeKb = Math.round((bytes / 1024) * 100) / 100;
  return {
    bytes,
    sizeKb,
    limitKb,
    ok: bytes > 0 && sizeKb <= limitKb,
    message:
      bytes === 0
        ? 'Empty PDF output.'
        : sizeKb <= limitKb
          ? `PDF size (${sizeKb} KB) is within the ${limitKb} KB limit.`
          : `PDF size (${sizeKb} KB) exceeds the ${limitKb} KB limit. Remove embedded photo or shorten content.`,
  };
}

/**
 * Deterministic readability and completeness review with transparent scoring formula.
 */
export function checkResumeReadabilityAndCompleteness(resume = {}) {
  const base = calculateResumeScore(resume);
  const lines = [
    resume.objective || '',
    ...(resume.education || []),
    ...(resume.projects || []),
    ...(resume.experience || []),
    ...(resume.certifications || []),
    ...(resume.achievements || []),
  ]
    .map((l) => String(l || '').trim())
    .filter(Boolean);

  const longLines = lines.filter((l) => l.length > 220);
  const placeholderHits = lines.filter((l) => /\[(?:insert|metric|todo|update)|placeholder/i.test(l));
  const linkChecks = validatePortfolioLinks(resume.links || '');
  const invalidLinks = linkChecks.filter((l) => !l.valid);
  const actionVerbStart = lines.filter((l) =>
    /^(built|developed|designed|created|analyzed|led|implemented|improved|managed|reduced|automated|tested|collaborated|prepared|maintained|coordinated)\b/i.test(l)
  ).length;

  return {
    score: base.score,
    scoreExplanation: 'Score = (passed completeness checks ÷ 6 total checks) × 100. Checks cover Name & Email, Phone & City, Summary ≥ 30 chars, Education, Projects/Experience, and Skills ≥ 8 chars.',
    checks: base.checks,
    wordCount: base.wordCount,
    likelyOverflowsOnePage: base.likelyOverflowsOnePage,
    longLineCount: longLines.length,
    placeholderCount: placeholderHits.length,
    invalidLinks,
    actionVerbCount: actionVerbStart,
    onePageAdvice:
      base.wordCount > 430
        ? 'Consider switching to Compact Tech template or trimming older/secondary bullets to keep within 1 page (~300–430 words).'
        : base.wordCount < 100
          ? 'Your resume looks sparse; add project outcomes, coursework, or practical skills.'
          : 'Word count is typically suitable for a clean single-page fresher or internship resume.',
    disclaimer:
      'Deterministic local self-check only. It does not guarantee ATS acceptance, recruiter preference, or hiring selection.',
  };
}

/**
 * Compares resume content (including objective) against a pasted job description locally.
 */
export function compareResumeToJobDescription(resume, jdText) {
  const result = analyzeJdKeywords(resume, jdText);
  return {
    ...result,
    explanation:
      'Extracts up to 25 frequent non-stopword terms from the pasted job description and checks exact substring presence in your local resume text. Add only skills you genuinely possess.',
  };
}

/**
 * Compiles a cover letter from one of the existing templates.
 */
export function compileCoverLetter(templateId, fields = {}) {
  const tpl = COVER_LETTER_TEMPLATES.find((t) => t.id === templateId) || COVER_LETTER_TEMPLATES[0];
  const replace = (str) =>
    String(str || '')
      .replaceAll('{role}', fields.role || '[Role]')
      .replaceAll('{company}', fields.company || '[Company]')
      .replaceAll('{name}', fields.name || '[Your Name]')
      .replaceAll('{degree}', fields.degree || '[Degree]')
      .replaceAll('{skills}', fields.skills || '[Key Skills]')
      .replaceAll('{phone}', fields.phone || '[Phone]')
      .replaceAll('{email}', fields.email || '[Email]');

  return {
    id: tpl.id,
    name: tpl.name,
    subject: replace(tpl.subject),
    body: replace(tpl.body),
  };
}

// Local Resume Version Management (strictly device-local)
export function loadResumeVersions() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = customerStorage().getItem(RESUME_VERSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResumeVersion(label, resume) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    const versions = loadResumeVersions();
    const entry = {
      id: `ver-${Date.now()}`,
      label: String(label || 'Untitled Version').trim().slice(0, 80),
      savedAt: new Date().toISOString().slice(0, 10),
      resume,
    };
    const next = [entry, ...versions].slice(0, 15);
    customerStorage().setItem(RESUME_VERSIONS_KEY, JSON.stringify(next));
    return { ok: true, versions: next, entry };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save resume version.' };
  }
}

export function deleteResumeVersion(id) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    const next = loadResumeVersions().filter((v) => v.id !== id);
    customerStorage().setItem(RESUME_VERSIONS_KEY, JSON.stringify(next));
    return { ok: true, versions: next };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to delete resume version.' };
  }
}

// Local Internship Application Tracker
export function loadInternshipApplications() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = customerStorage().getItem(INTERNSHIP_TRACKER_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInternshipApplications(list) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    customerStorage().setItem(INTERNSHIP_TRACKER_KEY, JSON.stringify(Array.isArray(list) ? list : []));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save internship tracker.' };
  }
}

/**
 * Generates a clean A4 college assignment cover page PDF locally.
 */
export async function exportAssignmentCoverPagePdf(details = {}) {
  const {
    institution = 'Institution / University Name',
    department = 'Department',
    courseTitle = 'Course / Subject Title',
    assignmentTitle = 'Assignment Title',
    studentName = 'Student Name',
    rollNumber = '',
    facultyName = '',
    submissionDate = new Date().toISOString().slice(0, 10),
  } = details;

  const { jsPDF } = await loadJsPdf();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4', compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 56;
  const usableW = pageW - margin * 2;
  let y = 110;

  doc.setDrawColor(55, 48, 163);
  doc.setLineWidth(2);
  doc.rect(36, 36, pageW - 72, doc.internal.pageSize.getHeight() - 72);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const instLines = doc.splitTextToSize(String(institution || '').trim() || 'Institution', usableW);
  doc.text(instLines, pageW / 2, y, { align: 'center' });
  y += instLines.length * 24 + 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  const deptLines = doc.splitTextToSize(String(department || '').trim(), usableW);
  doc.text(deptLines, pageW / 2, y, { align: 'center' });
  y += deptLines.length * 18 + 60;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const courseLines = doc.splitTextToSize(String(courseTitle || '').trim(), usableW);
  doc.text(courseLines, pageW / 2, y, { align: 'center' });
  y += courseLines.length * 20 + 28;

  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(String(assignmentTitle || '').trim() || 'Assignment', usableW);
  doc.text(titleLines, pageW / 2, y, { align: 'center' });
  y += titleLines.length * 28 + 90;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  const metaRows = [
    ['Submitted by', studentName],
    rollNumber ? ['Register / Roll No.', rollNumber] : null,
    facultyName ? ['Submitted to', facultyName] : null,
    ['Date of Submission', submissionDate],
  ].filter(Boolean);

  for (const [label, value] of metaRows) {
    const line = `${label}: ${String(value || '').trim()}`;
    const wrapped = doc.splitTextToSize(line, usableW);
    doc.text(wrapped, pageW / 2, y, { align: 'center' });
    y += wrapped.length * 18 + 8;
  }

  return new Uint8Array(doc.output('arraybuffer'));
}

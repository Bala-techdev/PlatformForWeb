import { loadJsPdf } from './wordToPdf.js';
import { loadDocxLib } from './pdfToWord.js';

export const RESUME_TEMPLATES = [
  { id: 'classic', name: 'Classic ATS', description: 'Clean uppercase section rules, crisp hierarchy.' },
  { id: 'modern-slate', name: 'Modern Accent', description: 'Subtle accent headings with clear spacing.' },
  { id: 'minimal-serif', name: 'Academic Serif', description: 'Traditional serif typography for campus & govt.' },
  { id: 'compact-tech', name: 'Compact Tech', description: 'Tight margins optimized for 1-page engineering CVs.' },
  { id: 'govt-biodata', name: 'Govt / PSU Bio-Data', description: 'Structured formal bio-data layout.' },
];

export const COVER_LETTER_TEMPLATES = [
  {
    id: 'fresher-campus',
    name: 'Campus Placement Application',
    subject: 'Application for {role} – {name}',
    body:
      'Dear Hiring Manager,\n\nI am writing to express my interest in the {role} position at {company}. As a recent {degree} graduate, I have built hands-on academic projects in {skills} and am eager to contribute to your engineering and operations team.\n\nDuring my studies, I focused on writing clean, reliable work and collaborating effectively with peers. I would welcome the opportunity to discuss how my skills align with {company}.\n\nSincerely,\n{name}\n{phone} | {email}',
  },
  {
    id: 'internship',
    name: 'Internship Application',
    subject: 'Internship Application: {role} – {name}',
    body:
      'Dear {company} Team,\n\nI am currently pursuing {degree} and would like to apply for the {role} internship. My core skills include {skills}, which I have applied across coursework and personal projects.\n\nI am available to start immediately and look forward to learning from your team.\n\nWarm regards,\n{name}\n{phone} | {email}',
  },
  {
    id: 'experienced',
    name: 'Experienced Job Application',
    subject: 'Application for {role} ({company}) – {name}',
    body:
      'Dear Hiring Team,\n\nWith practical experience in {skills}, I am excited to apply for the {role} role at {company}. I bring a track record of delivering dependable results, clear documentation, and collaborative problem-solving.\n\nThank you for reviewing my attached resume.\n\nBest regards,\n{name}\n{phone} | {email}',
  },
  {
    id: 'govt-forwarding',
    name: 'Formal / Government Forwarding Letter',
    subject: 'Submission of Application for {role}',
    body:
      'Respected Sir/Madam,\n\nWith reference to your recruitment notification, I hereby submit my bio-data and supporting credentials for the post of {role} at {company}. I possess {degree} qualification along with {skills}.\n\nAll particulars furnished in my enclosed resume are true to the best of my knowledge.\n\nYours faithfully,\n{name}\n{phone} | {email}',
  },
  {
    id: 'referral',
    name: 'Referral Follow-Up Note',
    subject: 'Referred Application for {role} – {name}',
    body:
      'Hello Hiring Team,\n\nI am reaching out regarding the {role} opening at {company}. Having built projects using {skills} alongside my {degree} background, I believe I can ramp up quickly and add value to your team.\n\nPlease find my resume attached for your review.\n\nRegards,\n{name}\n{phone} | {email}',
  },
];

export const FRESHER_PRESETS = {
  campus: {
    name: 'Aarav Sharma',
    title: 'B.E. Computer Science Graduate (2026)',
    email: 'aarav.sharma@example.com',
    phone: '+91 98765 43210',
    location: 'Chennai, Tamil Nadu',
    links: 'github.com/aarav-dev | linkedin.com/in/aarav',
    objective:
      'Final-year Computer Science graduate skilled in JavaScript, React, SQL, and Python seeking an entry-level Software Developer role.',
    education: [
      'B.E. Computer Science & Engineering — Anna University (2022–2026) | CGPA: 8.6/10',
      'Class XII (HSC) — State Board (2022) | 93.4%',
    ],
    projects: [
      'Student Attendance & Exam Portal — Built a responsive React + SQL dashboard reducing manual register entry time.',
      'Offline PDF & Document Utility — Implemented client-side file compression with HTML5 Canvas.',
    ],
    skills: 'JavaScript, React, Python, SQL, Git, HTML5, CSS3, Data Structures',
    experience: ['Web Development Intern — Local Tech Studio (May 2025 – Jul 2025): Built accessible form components.'],
    certifications: ['NPTEL Programming in Java (Elite)', 'Responsive Web Design Certification'],
    achievements: ['Smart India Hackathon Campus Finalist (2025)'],
    languages: 'English, Tamil, Hindi',
  },
  government: {
    name: 'Priya Dharshini',
    title: 'Graduate Applicant (Govt & Banking Exams)',
    email: 'priya.d@example.com',
    phone: '+91 98765 11223',
    location: 'Madurai, Tamil Nadu',
    links: 'linkedin.com/in/priyadharshini',
    objective:
      'Detail-oriented B.Com graduate with strong quantitative aptitude, Tamil/English typing proficiency, and clerical documentation accuracy.',
    education: [
      'B.Com (Bachelor of Commerce) — Madurai Kamaraj University (2023) | 78.5%',
      'Class XII (HSC) — State Board (2020) | 91%',
    ],
    projects: [
      'Local Tally & GST Ledger Reconciliation Project — Standardized 500+ sample invoice entries.',
    ],
    skills: 'MS Excel, Tally Prime, English & Tamil Typing, Data Entry, Record Keeping',
    experience: ['Accounts Trainee — Regional Co-operative Office (6 months)'],
    certifications: ['Typewriting English Higher & Tamil Lower (Placeholder — update with actual)'],
    achievements: ['College Commerce Quiz Winner (2022)'],
    languages: 'Tamil (Native), English (Fluent)',
  },
  internship: {
    name: 'Karthik Raj',
    title: 'Pre-Final Year Engineering Student',
    email: 'karthik.raj@example.com',
    phone: '+91 91234 56789',
    location: 'Bengaluru, Karnataka',
    links: 'github.com/karthikraj',
    objective:
      'Third-year Electronics & Communication student eager to apply Python, data cleaning, and embedded C skills in a summer internship.',
    education: [
      'B.Tech ECE — VTU (2023–2027) | CGPA: 8.4/10 (Up to Sem 5)',
    ],
    projects: [
      'IoT Temperature Logger — Streamed sensor readings to CSV for automated chart analysis.',
    ],
    skills: 'Python, C, Embedded Systems, Excel Data Cleaning, MATLAB',
    experience: [],
    certifications: ['Python for Everybody'],
    achievements: ['Department Technical Paper Presentation 2nd Prize'],
    languages: 'English, Kannada, Hindi',
  },
};

export const DEFAULT_SECTION_ORDER = [
  'objective',
  'education',
  'projects',
  'skills',
  'experience',
  'certifications',
  'achievements',
  'languages',
];

export function calculateResumeScore(resume) {
  const checks = [
    { label: 'Full Name & Email', ok: Boolean(resume.name?.trim() && resume.email?.trim()) },
    { label: 'Phone & City', ok: Boolean(resume.phone?.trim() && resume.location?.trim()) },
    { label: 'Concise Summary / Objective', ok: (resume.objective || '').trim().length >= 30 },
    { label: 'Education Entry', ok: (resume.education || []).some((e) => e.trim()) },
    { label: 'Projects or Experience', ok: [...(resume.projects || []), ...(resume.experience || [])].some((x) => x.trim()) },
    { label: 'Skills Listed', ok: (resume.skills || '').trim().length >= 8 },
  ];
  const passed = checks.filter((c) => c.ok).length;
  const score = Math.round((passed / checks.length) * 100);

  const allText = [
    resume.objective,
    ...(resume.education || []),
    ...(resume.projects || []),
    resume.skills,
    ...(resume.experience || []),
    ...(resume.certifications || []),
    ...(resume.achievements || []),
  ]
    .join(' ')
    .trim();
  const wordCount = allText ? allText.split(/\s+/).length : 0;
  const likelyOverflowsOnePage = wordCount > 430;

  return { score, checks, wordCount, likelyOverflowsOnePage };
}

export async function exportResumePdf(resume, options = {}) {
  const {
    templateId = 'classic',
    accentHex = '#3730a3',
    fontFamily = 'helvetica',
    includePhoto = false,
    photoDataUrl = '',
    sectionOrder = DEFAULT_SECTION_ORDER,
  } = options;

  const { jsPDF } = await loadJsPdf();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4', compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = templateId === 'compact-tech' ? 36 : 46;
  const usableW = pageW - margin * 2;
  let y = margin;

  const r = Number.parseInt(accentHex.slice(1, 3), 16) || 55;
  const g = Number.parseInt(accentHex.slice(3, 5), 16) || 48;
  const b = Number.parseInt(accentHex.slice(5, 7), 16) || 163;

  const ensureSpace = (needed) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Header
  const textMaxW = includePhoto && photoDataUrl ? usableW - 88 : usableW;
  if (includePhoto && photoDataUrl) {
    try {
      const fmt = photoDataUrl.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(photoDataUrl, fmt, pageW - margin - 72, y, 72, 86);
    } catch {
      // Ignore invalid photo data URL
    }
  }

  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text(resume.name || 'Your Name', margin, y + 18, { maxWidth: textMaxW });
  y += 26;

  if (resume.title) {
    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(11);
    doc.setTextColor(r, g, b);
    doc.text(resume.title, margin, y + 10, { maxWidth: textMaxW });
    y += 16;
  }

  const contactLine = [resume.email, resume.phone, resume.location, resume.links]
    .filter((v) => String(v || '').trim())
    .join('  |  ');
  if (contactLine) {
    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const contactLines = doc.splitTextToSize(contactLine, textMaxW);
    doc.text(contactLines, margin, y + 10);
    y += contactLines.length * 13 + 6;
  }

  if (includePhoto && photoDataUrl && y < margin + 92) {
    y = margin + 92;
  }

  doc.setDrawColor(r, g, b);
  doc.setLineWidth(1.2);
  doc.line(margin, y, pageW - margin, y);
  y += 16;

  const SECTION_LABELS = {
    objective: 'OBJECTIVE / SUMMARY',
    education: 'EDUCATION',
    projects: 'PROJECTS',
    skills: 'SKILLS',
    experience: 'EXPERIENCE',
    certifications: 'CERTIFICATIONS',
    achievements: 'ACHIEVEMENTS',
    languages: 'LANGUAGES',
  };

  for (const key of sectionOrder) {
    const val = resume[key];
    const items = Array.isArray(val)
      ? val.map((x) => String(x || '').trim()).filter(Boolean)
      : String(val || '').trim()
        ? [String(val).trim()]
        : [];

    if (items.length === 0) continue;
    ensureSpace(40);

    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(r, g, b);
    doc.text(SECTION_LABELS[key] || key.toUpperCase(), margin, y);
    y += 4;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageW - margin, y);
    y += 13;

    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    for (const item of items) {
      const prefix = Array.isArray(val) ? '- ' : '';
      const lines = doc.splitTextToSize(`${prefix}${item}`, usableW);
      ensureSpace(lines.length * 13.5 + 4);
      doc.text(lines, margin, y);
      y += lines.length * 13.5 + 3;
    }
    y += 6;
  }

  return new Uint8Array(doc.output('arraybuffer'));
}

export async function exportResumeDocx(resume, sectionOrder = DEFAULT_SECTION_ORDER) {
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await loadDocxLib();
  const children = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: resume.name || 'Your Name', bold: true, size: 32 })],
    }),
  ];

  if (resume.title) {
    children.push(
      new Paragraph({ children: [new TextRun({ text: resume.title, italics: true, size: 22 })] })
    );
  }
  const contact = [resume.email, resume.phone, resume.location, resume.links]
    .filter(Boolean)
    .join(' | ');
  if (contact) {
    children.push(
      new Paragraph({ spacing: { after: 180 }, children: [new TextRun({ text: contact, size: 20 })] })
    );
  }

  for (const key of sectionOrder) {
    const val = resume[key];
    const items = Array.isArray(val)
      ? val.map((x) => String(x || '').trim()).filter(Boolean)
      : String(val || '').trim()
        ? [String(val).trim()]
        : [];
    if (items.length === 0) continue;

    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 160, after: 80 },
        children: [new TextRun({ text: key.toUpperCase(), bold: true, size: 24 })],
      })
    );
    for (const item of items) {
      children.push(
        new Paragraph({
          bullet: Array.isArray(val) ? { level: 0 } : undefined,
          spacing: { after: 60 },
          children: [new TextRun({ text: item, size: 22 })],
        })
      );
    }
  }

  const doc = new Document({ creator: 'Formzilo', sections: [{ children }] });
  return Packer.toBlob(doc);
}


const JD_STOPWORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'all', 'also', 'and', 'any', 'are',
  'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'can',
  'could', 'did', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from',
  'further', 'had', 'has', 'have', 'having', 'her', 'here', 'hers', 'herself', 'him',
  'himself', 'his', 'how', 'into', 'its', 'itself', 'just', 'more', 'most', 'must',
  'not', 'now', 'off', 'once', 'only', 'other', 'our', 'ours', 'out', 'over', 'own',
  'same', 'she', 'should', 'some', 'such', 'than', 'that', 'the', 'their', 'theirs',
  'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through',
  'too', 'under', 'until', 'very', 'was', 'were', 'what', 'when', 'where', 'which',
  'while', 'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours',
  'role', 'team', 'work', 'working', 'experience', 'required', 'preferred', 'skills',
  'candidate', 'responsibilities', 'ability', 'strong', 'good', 'years', 'using',
]);

/**
 * Compare resume text against a pasted job description locally.
 * Never fabricates skills; returns matched vs missing keywords for user review.
 */
export function analyzeJdKeywords(resume, jdText) {
  const jdClean = String(jdText || '').trim();
  if (!jdClean) {
    return { matched: [], missing: [], matchPct: 0, totalKeywords: 0 };
  }

  const resumeCorpus = [
    resume?.objective,
    resume?.summary,
    resume?.skills,
    ...(resume?.education || []),
    ...(resume?.projects || []),
    ...(resume?.experience || []),
    ...(resume?.certifications || []),
  ]
    .join(' ')
    .toLowerCase();

  const freq = new Map();
  const tokens = jdClean.toLowerCase().match(/[a-z0-9+#.-]{2,}/g) || [];
  for (const tok of tokens) {
    const cleanTok = tok.replace(/^[.-]+|[.-]+$/g, '');
    if (cleanTok.length < 2 || JD_STOPWORDS.has(cleanTok) || /^\d+$/.test(cleanTok)) continue;
    freq.set(cleanTok, (freq.get(cleanTok) || 0) + 1);
  }

  const topKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([word]) => word);

  const matched = [];
  const missing = [];
  for (const kw of topKeywords) {
    if (resumeCorpus.includes(kw)) matched.push(kw);
    else missing.push(kw);
  }

  const matchPct = topKeywords.length > 0 ? Math.round((matched.length / topKeywords.length) * 100) : 0;
  return { matched, missing, matchPct, totalKeywords: topKeywords.length };
}

/**
 * Generate the actual ATS PDF bytes and extract reading-order text via pdfjs-dist
 * to verify structural readability locally.
 */
export async function testResumeAtsReadability(resume, options = {}) {
  const pdfBytes = await exportResumePdf(resume, options);
  const { loadPdfJs } = await import('./pdfJsLoader.js');
  const pdfjs = await loadPdfJs();
  const doc = await pdfjs.getDocument({ data: pdfBytes.slice() }).promise;
  const pageCount = doc.numPages;
  const pageTexts = [];

  try {
    for (let p = 1; p <= pageCount; p += 1) {
      const page = await doc.getPage(p);
      try {
        const content = await page.getTextContent();
        const text = (content.items || []).map((item) => item.str || '').join(' ').replace(/\s+/g, ' ').trim();
        pageTexts.push(text);
      } finally {
        page.cleanup?.();
      }
    }
  } finally {
    await doc.destroy?.();
  }

  const extractedText = pageTexts.join('\n\n').trim();
  const upper = extractedText.toUpperCase();
  const expectedHeadings = ['SUMMARY', 'EDUCATION', 'SKILLS', 'PROJECTS', 'EXPERIENCE'].filter((h) => {
    const key = h.toLowerCase();
    const val = resume?.[key];
    return Array.isArray(val) ? val.some((x) => String(x).trim()) : Boolean(String(val || '').trim());
  });
  const detectedSections = expectedHeadings.filter((h) => upper.includes(h));
  const missingSections = expectedHeadings.filter((h) => !upper.includes(h));

  return {
    pageCount,
    extractedText,
    characterCount: extractedText.length,
    detectedSections,
    missingSections,
  };
}

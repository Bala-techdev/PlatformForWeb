export default {
  path: '/resume-maker',
  intro:
    'Build a clean, single-column ATS-friendly resume or Indian government/PSU bio-data PDF and DOCX locally in your browser. Your personal details stay in your device storage—never uploaded to a server—with live completeness scoring, one-page fit controls, and job-description keyword matching.',
  steps: [
    'Choose one of the 5 clean single-column templates and fill in your contact header, education, skills, projects, and experience.',
    'Paste a target job description into the Keyword Analyzer to spot missing role keywords and tailor your bullet points.',
    'Toggle the optional passport photo only for Indian bio-data/PSU formats, then check the live completeness score and one-page fit.',
    'Export a crisp selectable-text PDF or editable Word (.docx) file directly to your device.',
  ],
  whyRejected: [
    {
      reason: 'Multi-column tables, graphics, or skill progress bars break ATS parsers.',
      detail:
        'Applicant Tracking Systems often read top-to-bottom text more predictably when a resume uses a single column and standard headings. Formzilo uses single-column layouts and standard headings to help avoid layout confusion, though parsing results vary across ATS vendors—dates, special characters, custom labels, or embedded images can still be misread, so check the exported PDF with the text-extraction preview and review any auto-filled fields on job portals.',
    },
    {
      reason: 'Missing keywords from the target job description.',
      detail:
        'Some screening tools and recruiters search for exact tool names or skills mentioned in the JD. Run the built-in keyword analyzer to spot missing terms you genuinely have experience with before exporting.',
    },
    {
      reason: 'Submitting a private-sector ATS resume with an unnecessary photo or full family bio-data.',
      detail:
        'Keep private tech/corporate resumes concise without photos unless requested; reserve photos and declaration blocks for Indian government/PSU bio-data.',
    },
  ],
  beforeUpload: [
    'Verify your phone number, email, and LinkedIn/GitHub links are clickable and typo-free.',
    'Check that dates, CGPA/percentages, and project titles match your official marksheets.',
    'Open the exported PDF or DOCX in a viewer to confirm clean page breaks and 1-page fit.',
  ],
  mistakes: [
    {
      mistake: 'Writing generic duties like “Worked on web project” instead of measurable outcomes.',
      fix: 'Start bullets with action verbs and include tools + impact (e.g., “Built React inventory module cutting manual entry time by 30%”).',
    },
    {
      mistake: 'Stretching a fresher resume onto two mostly empty pages.',
      fix: 'Use the one-page fit helper and tighten spacing so recruiters see your entire profile at a glance.',
    },
    {
      mistake: 'Leaving placeholder text or unedited template bullets.',
      fix: 'Review every section against the completeness checklist before exporting.',
    },
  ],
  deviceTips: {
    phone: [
      'Draft and save sections locally in your browser storage on your phone, then export a clean PDF anytime offline.',
      'Use the Clear Local Data button if you are preparing your resume on a shared or cyber-café computer.',
    ],
    laptop: [
      'Keep the target job description open beside the Keyword Analyzer to mirror exact terminology naturally.',
      'Export both PDF (for portal uploads) and DOCX (when recruiters request editable Word files).',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF demonstrating clean browser-local PDF export',
    caption:
      'Formzilo generates selectable-text PDF and Word (.docx) resumes 100% locally in your browser without storing personal data on any server.',
  },
  decisionTable: {
    title: 'Government / PSU Bio-Data vs. Private-Sector ATS Resume',
    subtitle: 'Pick the right structure and photo setting for your target application.',
    columns: ['Element', 'Private-Sector ATS Resume', 'Indian Govt / PSU / Campus Bio-Data'],
    rows: [
      ['Passport Photo', 'Usually omitted (clean text-first header)', 'Optional toggle ON when institution/PSU form asks for photo'],
      ['Layout & Headings', 'Single-column: Summary, Skills, Projects, Experience, Education', 'Structured Bio-Data: Objective, Academic Table, Training, Personal Details'],
      ['Length', 'Strict 1 page for freshers / 0–3 yrs experience', '1–2 pages with complete semester/percentage history'],
    ],
  },
  deepDiveSections: [
    {
      title: 'Step-by-Step: Job Description Keyword Analyzer & Fresher Examples',
      intro:
        'Suppose a junior software or analyst JD asks for: “React, REST APIs, SQL, Excel reporting, unit testing, Git.” Paste that JD into Formzilo’s Keyword Analyzer to see which terms already appear in your bullets and which ones are missing, then weave authentic skills into your projects.',
      bullets: [
        'Campus Placement Example: Highlight final-year capstone project, 2–3 core technical skills, CGPA (converted using your university’s official formula via the CGPA Calculator), and coding/club leadership.',
        'Internship Example: Emphasize coursework, GitHub/portfolio links, mini-projects with real metrics, and availability window.',
        'Government / PSU Application Example: Enable the passport photo toggle if requested, list exact degree specialization, year of passing, and verified percentage.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-write-a-fresher-resume',
      label: 'How to Write an ATS-Friendly Fresher Resume',
      description: 'Section order, action verbs, and common fresher mistakes to avoid.',
    },
    {
      to: '/blog/how-cgpa-conversion-works',
      label: 'How CGPA to Percentage Conversion Works for Applications',
      description: 'Ensure accurate academic scores on your resume and forms.',
    },
  ],
  faqs: [
    {
      question: 'Is a photo allowed on an ATS resume?',
      answer:
        'For most private-sector and international ATS applications, omit photos so parsers and reviewers focus on skills. Use Formzilo’s optional photo toggle only for Indian PSU, campus, or bio-data formats that explicitly ask for one.',
    },
    {
      question: 'Can I export a DOCX that opens cleanly in Microsoft Word and Google Docs?',
      answer:
        'Yes. Formzilo generates standard .docx files locally using clean paragraph and heading styles. They generally open cleanly in Microsoft Word, LibreOffice, and Google Docs, though line spacing and page breaks can vary slightly between editors—always check before sending.',
    },
    {
      question: 'How does the completeness score work?',
      answer:
        'The completeness score runs locally in your browser and checks whether essential sections—contact details, summary, education, skills, and projects/experience—are filled in so nothing critical is left blank. It is a deterministic checklist, not a guarantee of ATS acceptance or shortlisting.',
    },
    {
      question: 'Are my resume details uploaded to any server?',
      answer:
        'No. Everything is edited, scored, and exported locally in your browser without server uploads. Saved drafts live only in your device’s browser storage and can be cleared anytime.',
    },
    {
      question: 'Can I fit my fresher resume onto one page?',
      answer:
        'Yes, for concise fresher profiles. Use the built-in one-page fit helper and short 2–3 line project bullets to trim extra height, though extensive experience may still span two pages.',
    },
  ],
};

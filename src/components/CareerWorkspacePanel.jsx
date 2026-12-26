import { useEffect, useMemo, useState } from 'react';
import { Briefcase, CheckCircle2, FileText, Save, Trash2 } from 'lucide-react';
import {
  checkResumeReadabilityAndCompleteness,
  compareResumeToJobDescription,
  deleteResumeVersion,
  exportAssignmentCoverPagePdf,
  INTERNSHIP_STATUSES,
  INTERVIEW_PREP_CHECKLIST,
  loadInternshipApplications,
  loadResumeVersions,
  PROJECT_BULLET_TEMPLATES,
  saveInternshipApplications,
  saveResumeVersion,
} from '../utils/careerWorkspace.js';
import { triggerBlobDownload } from '../utils/download.js';

export function CareerWorkspacePanel({ resume, onLoadVersion }) {
  const [jdText, setJdText] = useState('');
  const [versionLabel, setVersionLabel] = useState('');
  const [versions, setVersions] = useState([]);
  const [internships, setInternships] = useState([]);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [prepTicks, setPrepTicks] = useState({});
  const [statusMsg, setStatusMsg] = useState('');
  const [coverForm, setCoverForm] = useState({
    institution: '',
    department: '',
    courseTitle: '',
    assignmentTitle: '',
    studentName: '',
    rollNumber: '',
    facultyName: '',
  });

  useEffect(() => {
    setVersions(loadResumeVersions());
    setInternships(loadInternshipApplications());
  }, []);

  const review = useMemo(() => checkResumeReadabilityAndCompleteness(resume), [resume]);
  const jdMatch = useMemo(() => compareResumeToJobDescription(resume, jdText), [resume, jdText]);

  const handleSaveVersion = () => {
    const label = versionLabel.trim() || `Version (${new Date().toLocaleDateString()})`;
    const res = saveResumeVersion(label, resume);
    if (!res.ok) {
      setStatusMsg(res.error || 'Could not save version.');
      return;
    }
    setVersions(res.versions);
    setVersionLabel('');
    setStatusMsg(`Saved "${label}" locally in your browser.`);
  };

  const handleDeleteVersion = (id) => {
    const res = deleteResumeVersion(id);
    if (res.ok) setVersions(res.versions);
  };

  const handleAddInternship = (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    const next = [
      { id: `int-${Date.now()}`, company: company.trim(), role: role.trim(), status: 'saved' },
      ...internships,
    ];
    setInternships(next);
    saveInternshipApplications(next);
    setCompany('');
    setRole('');
  };

  const handleDownloadCoverPage = async () => {
    const bytes = await exportAssignmentCoverPagePdf({
      ...coverForm,
      studentName: coverForm.studentName || resume?.name || 'Student Name',
    });
    triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), 'assignment-cover-page.pdf');
  };

  return (
    <section
      aria-labelledby="level12-career-workspace-heading"
      className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6"
    >
      <div className="space-y-1">
        <h2 id="level12-career-workspace-heading" className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          Career Workspace Tools (100% Browser-Local)
        </h2>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {review.disclaimer}
        </p>
      </div>

      {/* Completeness, Readability & One-Page Guidance */}
      <div className="grid gap-4 lg:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Completeness &amp; Readability Check ({review.score}/100)
          </h3>
          <p className="text-[11px] text-slate-600 dark:text-slate-300">{review.scoreExplanation}</p>
          <p className="text-slate-700 dark:text-slate-200">
            Words: <strong>{review.wordCount}</strong> &middot; Long lines (&gt;220 chars): <strong>{review.longLineCount}</strong> &middot; Action-verb bullets: <strong>{review.actionVerbCount}</strong>
            {review.placeholderCount > 0 ? <> &middot; <span className="text-amber-700 dark:text-amber-300">Placeholders found: {review.placeholderCount}</span></> : null}
          </p>
          {review.invalidLinks.length > 0 ? (
            <p className="text-rose-600">
              Invalid portfolio link(s): {review.invalidLinks.map((l) => l.raw).join(', ')}
            </p>
          ) : null}
          <p className="text-[11px] text-slate-600 dark:text-slate-300">{review.onePageAdvice}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
          <h3 className="font-bold text-slate-900 dark:text-white">Job Description Keyword Comparison</h3>
          <textarea
            rows={3}
            placeholder="Paste a job description locally to compare keywords (never uploaded)..."
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          {jdMatch.totalKeywords > 0 ? (
            <div className="space-y-1 text-[11px]">
              <p className="text-slate-700 dark:text-slate-200">
                Matched <strong>{jdMatch.matched.length}/{jdMatch.totalKeywords}</strong> ({jdMatch.matchPct}%): {jdMatch.matched.join(', ') || 'None yet'}
              </p>
              {jdMatch.missing.length > 0 ? (
                <p className="text-amber-700 dark:text-amber-300">
                  Missing (add only if you truly have them): {jdMatch.missing.slice(0, 12).join(', ')}
                </p>
              ) : null}
              <p className="text-slate-500 dark:text-slate-400">{jdMatch.explanation}</p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Project Bullet Templates */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 text-xs dark:border-slate-800 dark:bg-slate-800/30">
        <h3 className="font-bold text-slate-900 dark:text-white">Project Bullet Templates (Replace Brackets With Real Facts)</h3>
        <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-200 list-disc pl-4">
          {PROJECT_BULLET_TEMPLATES.map((t) => (
            <li key={t.id}><strong>{t.category}:</strong> {t.template}</li>
          ))}
        </ul>
      </div>

      {/* Local Resume Versions & Internship Tracker */}
      <div className="grid gap-4 lg:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
          <h3 className="font-bold text-slate-900 dark:text-white">Local Resume Versions ({versions.length})</h3>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Version label (e.g. TCS Fresher)"
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="button"
              onClick={handleSaveVersion}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save
            </button>
          </div>
          {statusMsg ? <p className="text-[11px] text-emerald-700 dark:text-emerald-300">{statusMsg}</p> : null}
          {versions.length > 0 ? (
            <ul className="space-y-1">
              {versions.slice(0, 5).map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => onLoadVersion?.(v.resume)}
                    className="text-left font-medium text-indigo-700 hover:underline dark:text-indigo-300"
                  >
                    {v.label} <span className="text-[10px] text-slate-500">({v.savedAt})</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete version ${v.label}`}
                    onClick={() => handleDeleteVersion(v.id)}
                    className="text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
          <h3 className="font-bold text-slate-900 dark:text-white">Internship Application Tracker ({internships.length})</h3>
          <form onSubmit={handleAddInternship} className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="flex-1 min-w-[110px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="text"
              placeholder="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="flex-1 min-w-[110px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
            />
            <button type="submit" className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white dark:bg-indigo-600">
              Add
            </button>
          </form>
          {internships.length > 0 ? (
            <ul className="space-y-1">
              {internships.slice(0, 5).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
                  <span className="truncate">{item.company} — {item.role}</span>
                  <select
                    aria-label={`Status for ${item.company}`}
                    value={item.status}
                    onChange={(e) => {
                      const next = internships.map((x) => (x.id === item.id ? { ...x, status: e.target.value } : x));
                      setInternships(next);
                      saveInternshipApplications(next);
                    }}
                    className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-800"
                  >
                    {INTERNSHIP_STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {/* Interview Prep & College Assignment Cover Page */}
      <div className="grid gap-4 lg:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Interview Preparation Checklist
          </h3>
          <div className="space-y-1">
            {INTERVIEW_PREP_CHECKLIST.map((item) => (
              <label key={item.id} className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={Boolean(prepTicks[item.id])}
                  onChange={() => setPrepTicks((p) => ({ ...p, [item.id]: !p[item.id] }))}
                  className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            College Assignment Cover Page Generator
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" placeholder="Institution" value={coverForm.institution} onChange={(e) => setCoverForm((p) => ({ ...p, institution: e.target.value }))} className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
            <input type="text" placeholder="Department" value={coverForm.department} onChange={(e) => setCoverForm((p) => ({ ...p, department: e.target.value }))} className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
            <input type="text" placeholder="Course Title" value={coverForm.courseTitle} onChange={(e) => setCoverForm((p) => ({ ...p, courseTitle: e.target.value }))} className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
            <input type="text" placeholder="Assignment Title" value={coverForm.assignmentTitle} onChange={(e) => setCoverForm((p) => ({ ...p, assignmentTitle: e.target.value }))} className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
            <input type="text" placeholder="Student Name" value={coverForm.studentName} onChange={(e) => setCoverForm((p) => ({ ...p, studentName: e.target.value }))} className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
            <input type="text" placeholder="Roll Number" value={coverForm.rollNumber} onChange={(e) => setCoverForm((p) => ({ ...p, rollNumber: e.target.value }))} className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <button
            type="button"
            onClick={handleDownloadCoverPage}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Download Cover Page PDF
          </button>
        </div>
      </div>
    </section>
  );
}

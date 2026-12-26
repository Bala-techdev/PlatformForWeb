import { isSafeExternalUrl } from '../utils/securityHardening.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Download,
  ExternalLink,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { EXAMS } from '../data/exams.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import {
  APPLICATION_STATUSES,
  clearAllApplicationData,
  computeApplicationReadiness,
  exportApplicationDataJson,
  generateNotificationIcs,
  isValidIsoDate,
  loadLocalProfile,
  loadSavedExams,
  parseImportedApplicationData,
  saveLocalProfile,
  saveSavedExams,
} from '../utils/examTracker.js';

const WEB_PUSH_ENABLED = import.meta.env.VITE_ENABLE_WEB_PUSH === 'true';

export default function MyExamsPage() {
  const [savedExams, setSavedExams] = useState([]);
  const [profile, setProfile] = useState({
    candidateName: '',
    preferredExamIds: [],
    defaultPhotoPreset: 'tnpsc',
  });
  const [customExamName, setCustomExamName] = useState('');
  const [customLastDate, setCustomLastDate] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [importError, setImportError] = useState('');
  const [storageError, setStorageError] = useState('');
  const [notifStatus, setNotifStatus] = useState('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifStatus(window.Notification.permission || 'default');
    } else {
      setNotifStatus('unsupported');
    }
  }, []);

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifStatus('unsupported');
      return;
    }
    try {
      const result = await window.Notification.requestPermission();
      setNotifStatus(result);
    } catch {
      setNotifStatus('denied');
    }
  };

  useEffect(() => {
    setSavedExams(loadSavedExams());
    setProfile(loadLocalProfile());
  }, []);

  const persistExams = (next) => {
    setSavedExams(next);
    const res = saveSavedExams(next);
    setStorageError(res && res.ok === false ? res.error || 'Storage save failed.' : '');
  };

  const handleAddCustomExam = (e) => {
    e.preventDefault();
    if (!customExamName.trim()) return;
    const cleanDate = isValidIsoDate(customLastDate) ? customLastDate.trim() : '';
    const item = {
      id: `custom-${Date.now()}`,
      exam: customExamName.trim(),
      officialLink: customUrl.trim(),
      kitPath: '/exam-kits',
      status: 'planning',
      lastDate: cleanDate,
      examDate: '',
      notes: '',
      checklist: { photoReady: false, signatureReady: false, idReady: false, feePaid: false },
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    persistExams([item, ...savedExams]);
    setCustomExamName('');
    setCustomLastDate('');
    setCustomUrl('');
  };

  const updateItem = (id, patch) => {
    persistExams(
      savedExams.map((item) =>
        item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : item
      )
    );
  };

  const toggleChecklist = (id, key) => {
    persistExams(
      savedExams.map((item) =>
        item.id === id
          ? {
              ...item,
              checklist: { ...(item.checklist || {}), [key]: !item.checklist?.[key] },
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : item
      )
    );
  };

  const removeItem = (id) => {
    persistExams(savedExams.filter((item) => item.id !== id));
  };

  const handleExportJson = () => {
    const payload = exportApplicationDataJson(savedExams, profile);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formzilo-my-exams-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      const result = parseImportedApplicationData(text);
      if (!result.ok) {
        setImportError(result.error || 'Invalid JSON backup file. Please select a backup exported from Formzilo.');
        return;
      }
      persistExams(result.savedExams);
      setProfile(result.profile);
      const profileRes = saveLocalProfile(result.profile);
      if (profileRes && profileRes.ok === false) {
        setStorageError(profileRes.error || 'Storage save failed.');
      }
    } catch {
      setImportError('Invalid JSON backup file. Please select a backup exported from Formzilo.');
    } finally {
      event.target.value = '';
    }
  };

  const handleClearAll = () => {
    const res = clearAllApplicationData();
    if (res && res.ok === false) {
      setStorageError(res.error || 'Unable to clear browser storage.');
      return;
    }
    setStorageError('');
    setSavedExams([]);
    setProfile({
      candidateName: '',
      preferredExamIds: [],
      defaultPhotoPreset: 'tnpsc',
    });
  };

  const downloadIcs = (item) => {
    const ics = generateNotificationIcs(item);
    if (!ics) return;
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.id}-reminder.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <SeoHead
        title="My Exams & Application Tracker | Formzilo"
        description="Track Indian exam application statuses, deadlines, notes, and document checklists locally in your browser with JSON backup and .ics reminders."
        path="/my-exams"
        noindex
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'My Exams Tracker', item: `${SITE_ORIGIN}/my-exams` },
          ],
        }}
      />

      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Stored locally in browser only
            </span>
            <Link
              to="/exam-notifications"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Browse Exam Notifications &rarr;
            </Link>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            My Exams &amp; Application Tracker
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Keep track of every exam you are applying for—stage (planning, applying, applied, fee paid, hall ticket downloaded, exam done), official last dates, notes, and document readiness—without creating any account.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export JSON Backup
            </button>
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Import JSON</span>
              <input type="file" accept="application/json" onChange={handleImportJson} className="sr-only" />
            </label>
            {savedExams.length > 0 ? (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear All
              </button>
            ) : null}
          </div>
          {importError ? <p className="mt-2 text-xs text-rose-600">{importError}</p> : null}
        </header>

        {/* Add Custom Exam Form */}
        <form
          onSubmit={handleAddCustomExam}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3"
        >
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Add Exam to Personal Tracker
          </h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Exam name (e.g. TNPSC Group 2)"
              value={customExamName}
              onChange={(e) => setCustomExamName(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:col-span-2"
            />
            <input
              type="date"
              aria-label="Last date to apply"
              value={customLastDate}
              onChange={(e) => setCustomLastDate(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Exam
            </button>
          </div>
          <input
            type="url"
            placeholder="Official notification URL (optional, always verify on portal)"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </form>

        {/* Saved Exams List */}
        {savedExams.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            No saved exams yet. Add one above or click <strong>Save Exam</strong> on{' '}
            <Link to="/exam-notifications" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Exam Notifications
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-4">
            {savedExams.map((item) => {
              const hasExportableDate = isValidIsoDate(item.lastDate) || isValidIsoDate(item.examDate);
              const readiness = computeApplicationReadiness(item);
              return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.exam}</h3>
                    {isSafeExternalUrl(item.officialLink) && /^https?:\/\//i.test(item.officialLink) ? (
                      <a
                        href={item.officialLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Saved source link <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={item.status || 'planning'}
                      onChange={(e) => updateItem(item.id, { status: e.target.value })}
                      aria-label={`Application status for ${item.exam}`}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    >
                      {APPLICATION_STATUSES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!hasExportableDate}
                      onClick={() => downloadIcs(item)}
                      title={
                        hasExportableDate
                          ? 'Download .ics reminder with 3-day and 1-day alerts'
                          : 'Enter a Last Date or Exam Date below to export an .ics reminder'
                      }
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {hasExportableDate ? '.ics Reminder' : 'Set date for .ics'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="inline-flex min-h-[36px] items-center rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      aria-label={`Remove ${item.exam}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Last Date (verify on official notice)
                    </label>
                    <input
                      type="date"
                      value={item.lastDate || ''}
                      onChange={(e) => updateItem(item.id, { lastDate: e.target.value, dateVerified: false })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Exam Date
                    </label>
                    <input
                      type="date"
                      value={item.examDate || ''}
                      onChange={(e) => updateItem(item.id, { examDate: e.target.value, dateVerified: false })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Notes / OTR Reference
                    </label>
                    <input
                      type="text"
                      placeholder="Roll no, center choice, fee ref..."
                      value={item.notes || ''}
                      onChange={(e) => updateItem(item.id, { notes: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-[11px] dark:border-slate-800 dark:bg-slate-800/40">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      Readiness: {readiness.completed}/{readiness.total} ({readiness.percent}%)
                    </span>
                    <div
                      className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                      role="progressbar"
                      aria-valuenow={readiness.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Readiness progress for ${item.exam}`}
                    >
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${readiness.percent}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {readiness.dateSource !== 'unset' ? (
                      <span
                        className={`rounded-full px-2 py-0.5 font-medium ${
                          readiness.dateSource === 'verified'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                        }`}
                      >
                        {readiness.dateSource === 'verified' ? 'Verified date' : 'User-entered date'}
                      </span>
                    ) : null}
                    {readiness.deadlineState === 'overdue' ? (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
                        Deadline passed
                      </span>
                    ) : readiness.deadlineState === 'today' ? (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
                        Due today
                      </span>
                    ) : readiness.deadlineState === 'urgent' ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                        Due in {readiness.deadlineDaysLeft}d
                      </span>
                    ) : null}
                  </div>
                </div>

                {readiness.missingItems.length > 0 ? (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    Missing: {readiness.missingItems.join(', ')}
                  </p>
                ) : null}

                <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  {[
                    { key: 'photoReady', label: 'Photo Ready' },
                    { key: 'signatureReady', label: 'Signature Ready' },
                    { key: 'idReady', label: 'ID / Certificates PDF Ready' },
                    { key: 'feePaid', label: 'Fee Paid' },
                  ].map((chk) => {
                    const summary = item.validationSummaries?.[chk.key];
                    return (
                    <label key={chk.key} className="inline-flex cursor-pointer items-center gap-1.5 text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={Boolean(item.checklist?.[chk.key])}
                        onChange={() => toggleChecklist(item.id, chk.key)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                      <span>
                        {chk.label}
                        {summary?.width && summary?.height ? (
                          <span className="ml-1 text-[10px] text-slate-500 dark:text-slate-400">
                            ({summary.width}&times;{summary.height}px{summary.bytes ? `, ${(summary.bytes / 1024).toFixed(1)} KB` : ''})
                          </span>
                        ) : null}
                      </span>
                    </label>
                    );
                  })}
                </div>
              </article>
              );
            })}
          </div>
        )}

        {/* Local Saved Profile */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Local Applicant Profile (Device Only)
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Save your preferred exam kit and name locally so you can skip repeat setup. This profile is stored strictly in your browser&apos;s <code>localStorage</code> and is never transmitted over the network.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Candidate Name (for Name &amp; Date Photo Stamp)
              </label>
              <input
                type="text"
                value={profile.candidateName}
                onChange={(e) => {
                  const next = { ...profile, candidateName: e.target.value };
                  setProfile(next);
                  saveLocalProfile(next);
                }}
                placeholder="e.g. ARUN KUMAR"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Default Exam Preset
              </label>
              <select
                value={profile.defaultPhotoPreset}
                onChange={(e) => {
                  const next = { ...profile, defaultPhotoPreset: e.target.value };
                  setProfile(next);
                  saveLocalProfile(next);
                }}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {EXAMS.map((ex) => (
                  <option key={ex.slug} value={ex.slug}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Optional Web Push Flag (Disabled by default) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Bell className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <h2>Browser Push Reminders ({WEB_PUSH_ENABLED ? 'Enabled' : 'Disabled by Default'})</h2>
          </div>
          <p>
            Optional Web Push reminders are turned off by default because iOS Safari requires adding the PWA to the Home Screen (iOS 16.4+) and browser push tokens require background push relays. Browser notifications require explicit permission, only run when allowed by the device OS/browser, and cannot guarantee delivery after storage is cleared. Formzilo recommends downloading the local <code>.ics</code> file or using Google Calendar reminders above.
          </p>
          <p className="font-medium text-slate-700 dark:text-slate-200">
            Important: Completing a local checklist does NOT submit your application, does NOT verify official eligibility, and does NOT store your identity document files in browser storage.
          </p>
          {storageError ? (
            <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{storageError}</p>
          ) : null}
          <div className="pt-1 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRequestNotifications}
              disabled={notifStatus === 'unsupported' || notifStatus === 'granted'}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              {notifStatus === 'granted' ? 'Browser Notifications Allowed' : notifStatus === 'denied' ? 'Notifications Blocked in Browser' : notifStatus === 'unsupported' ? 'Notifications Unsupported' : 'Request Notification Permission'}
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Best Practices for Tracking Competitive Exam Applications
          </h2>
          <p>
            Missing a fee payment cut-off or uploading an old photograph is one of the most common causes of application rejection. Using My Exams Tracker alongside Formzilo&apos;s{' '}
            <Link to="/exam-checklist" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Document Checklist
            </Link>{' '}
            and{' '}
            <Link to="/exam-kits" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Exam Kits
            </Link>{' '}
            lets you prepare your photo, signature, and PDFs days before portal servers slow down on the final evening. Always export a JSON backup before clearing browser storage.
          </p>
        </section>
      </div>
    </>
  );
}

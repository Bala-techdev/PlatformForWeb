import { createContext, useContext } from 'react';
import { Award, Calculator, FileText, GraduationCap, Image, Plus, ScanText } from 'lucide-react';
import { LanguageContext } from '../context/LanguageContext.jsx';

const categories = {
  pdf: [FileText, 'PDF'],
  image: [Image, 'IMG'],
  exam: [Award, 'EXAM'],
  document: [FileText, 'DOC'],
  calculator: [Calculator, 'CALC'],
  student: [GraduationCap, 'STUDY'],
  ocr: [ScanText, 'OCR'],
  language: [ScanText, 'Aa'],
};
const WorkspaceCategory = createContext('document');

export function workspaceCategory(toolId, backTo, exam) {
  if (exam || /^(exam-|preset-builder)/.test(toolId)) return 'exam';
  if (/ocr|image-to-text/.test(toolId)) return 'ocr';
  if (/font|typing|unicode|bamini/.test(toolId)) return 'language';
  if (/pdf|document-scanner/.test(toolId)) return 'pdf';
  if (/calculator|gpa|percentage|attendance|countdown/.test(toolId)) return 'calculator';
  if (/photo|image|resizer|dpi|signature|thumb|heic|jpg|webp|png/.test(toolId)) return 'image';
  return backTo === '/student-tools' ? 'student' : 'document';
}

export function WorkspaceBadge({ category, children }) {
  const [Icon] = categories[category];
  return <span className="workspace-badge"><Icon size={16} aria-hidden="true" />{children}</span>;
}

export function ToolWorkspace({ category, children }) {
  return (
    <WorkspaceCategory.Provider value={category}>
      <div className="workspace-body">{children}</div>
    </WorkspaceCategory.Provider>
  );
}

export function UploadArt() {
  const [Icon, label] = categories[useContext(WorkspaceCategory)];
  return (
    <svg className="workspace-art" viewBox="0 0 120 100" aria-hidden="true" focusable="false">
      <rect x="22" y="12" width="70" height="76" rx="12" fill="currentColor" opacity=".18" transform="rotate(-10 57 50)" />
      <rect x="36" y="8" width="58" height="76" rx="9" fill="currentColor" />
      <Icon x="47" y="18" size={36} strokeWidth={1.8} color="white" />
      <rect x="15" y="59" width="68" height="30" rx="8" fill="var(--es-brand-600)" />
      <text x="49" y="79" textAnchor="middle" fill="white" fontSize="14" fontWeight="750">{label}</text>
      <circle cx="98" cy="78" r="14" fill="var(--es-emerald)" />
      <path d="m92 78 4 4 8-9" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

// Visual action inside an existing native file label. The input remains the
// single focus target and retains its original file acceptance and validation.
export function BrowseAction({ multiple = false }) {
  const language = useContext(LanguageContext)?.language || 'en';
  const labels = multiple
    ? { en: 'Choose files', ta: 'கோப்புகளைத் தேர்ந்தெடுக்கவும்', hi: 'फ़ाइलें चुनें' }
    : { en: 'Choose file', ta: 'கோப்பைத் தேர்ந்தெடுக்கவும்', hi: 'फ़ाइल चुनें' };
  return <span className="workspace-action"><Plus size={18} aria-hidden="true" />{labels[language] || labels.en}</span>;
}

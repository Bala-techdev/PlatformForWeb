import { useCopy } from '../locales/useCopy.js';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import {
  ArrowUpRight, Calculator, FileDown, FileUser, GraduationCap, Image,
  Languages, ScanText, Signature, FileText, Images, BookOpen, Award,
} from 'lucide-react';
import { getTop15Tools } from '../data/topTools.js';
import { TOOL_COUNT } from '../data/featureRegistry.js';

const shortcuts = {
  '/pdf-compressor': [FileDown, 'Compress PDF', 'Reduce file size or set a KB target'],
  '/custom-kb-resizer': [Image, 'Resize image', 'Adjust dimensions and file size'],
  '/exam-kits': [Award, 'Exam kits', 'Find photo and signature presets'],
  '/resume-maker': [FileUser, 'Resume maker', 'Build a printable résumé'],
  '/image-to-text': [ScanText, 'Image to text', 'Extract text with OCR'],
  '/image-to-pdf': [Images, 'Image to PDF', 'Combine photos into one PDF'],
  '/student-tools': [GraduationCap, 'Student tools', 'Plan, practise and study'],
  '/age-eligibility-calculator': [Calculator, 'Age eligibility', 'Check age on a cutoff date'],
  '/signature-cleaner': [Signature, 'Signature cleaner', 'Remove the paper background'],
  '/word-to-pdf': [FileText, 'Word to PDF', 'Convert a Word document'],
  '/heic-to-jpg': [Image, 'HEIC to JPG', 'Convert iPhone photos'],
  '/tamil-ocr': [Languages, 'Tamil OCR', 'Read Tamil text from a scan'],
  '/hindi-ocr': [Languages, 'Hindi OCR', 'Read Hindi text from a scan'],
  '/tnpsc-photo-resizer': [Award, 'TNPSC photo kit', 'Prepare a photo for TNPSC'],
  '/photo-checker': [BookOpen, 'Photo checker', 'Inspect dimensions and size'],
};

export function TopToolsGrid() {
  const tr = useCopy();
  return (
    <section aria-labelledby="top-15-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="top-15-heading" className="text-2xl font-bold tracking-tight">
          <span className="sr-only">{tr("Quick Access —")} </span>{tr("Editor’s picks")}</h2>
        <Link to="/all-tools" className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">{tr("View all")} {TOOL_COUNT} {tr("tools →")}</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {getTop15Tools().map((tool) => {
          const [Icon, title, description] = shortcuts[tool.route] || [FileText, tool.title, tool.shortDescription];
          return (
            <Link key={tool.route} to={tool.route} className="popular-card">
              <span className="category-mark" data-category={tool.category}>
                <Icon size={24} aria-hidden="true" />
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
              <h3>{tr.route(tool.route, title)}</h3>
              <p>{tr.hint(tool, description)}</p>
            </Link>
          );
        })}
        <Link to="/all-tools" className="popular-card browse-card">
          <span className="category-mark"><BookOpen aria-hidden="true" /></span>
          <ArrowUpRight size={18} aria-hidden="true" />
          <h3>{tr("All tools")}</h3>
          <p>{tr("Explore the full directory")}</p>
        </Link>
      </div>
    </section>
  );
}

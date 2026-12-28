import { LanguageContext, extractLangFromPathname } from '../context/LanguageContext.jsx';
import { createCopy, getMessages } from '../locales/runtime.js';
import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends Component {
  static contextType = LanguageContext;

  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'Unexpected browser rendering error.',
    };
  }

  componentDidCatch() {
    // Helmet unmounts with the page and can remove the document language.
    if (this.props.fullPage) document.documentElement.lang = this.fallbackLanguage();
  }

  fallbackLanguage() {
    if (typeof window === 'undefined') return 'en';
    return extractLangFromPathname(window.location.pathname) || 'en';
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) return this.props.fallback;
      const language = this.context?.language || this.fallbackLanguage();
      const Container = this.props.fullPage ? 'main' : 'div';
      const { tr } = this.context || getMessages(language, false) || createCopy('en', {});
      return (
        <Container className="mx-auto my-12 max-w-xl rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm dark:border-rose-900 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-300">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            {tr("Something went wrong while rendering this tool")}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {tr("Your files were never uploaded and remain safely on your device. Try refreshing or returning to the home page.")}
          </p>
          {this.state.errorMessage ? (
            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {tr(this.state.errorMessage)}
            </p>
          ) : null}
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {tr("Reload Page")}
            </button>
            <a
              href={language === 'en' ? '/' : '/' + language}
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {tr("Back to Home")}
            </a>
          </div>
        </Container>
      );
    }

    return this.props.children;
  }
}

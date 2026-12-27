import { useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext.jsx';
import { createCopy } from './runtime.js';

const fallback = createCopy('en', {});
export function useCopy() {
  return useContext(LanguageContext)?.tr || fallback.tr;
}

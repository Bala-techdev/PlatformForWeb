import { describe, it, expect } from 'vitest';
import guidesData from '../data/guides.json';
import { EDITORIAL_EVIDENCE_PROCESS, PRIORITY_DEMONSTRATIONS } from '../data/editorialEvidence.js';
import { predictTargetCgpa } from '../utils/academicSuite.js';
import { calculateAttendance } from '../utils/studentCalculators.js';
import { detectAmbiguousDates } from '../utils/documentProductivity.js';
import { exportToCsvString } from '../utils/dataCleaner.js';
import { analyzeUnicodeMetrics } from '../utils/languageProductivity.js';

describe('Level 18: Original Content Quality and Editorial Evidence', () => {
  it('provides 8 transparent synthetic demonstrations with limitations and tool links', () => {
    expect(EDITORIAL_EVIDENCE_PROCESS.length).toBe(5);
    expect(PRIORITY_DEMONSTRATIONS.length).toBe(8);
    for (const demo of PRIORITY_DEMONSTRATIONS) {
      expect(demo.toolPath.startsWith('/')).toBe(true);
      expect(demo.limitation.length).toBeGreaterThan(20);
      expect(demo.syntheticInput.length).toBeGreaterThan(20);
    }
  });

  it('matches worked numbers claimed in editorial demonstrations against actual engines', () => {
    // 42/60 -> 12 classes for 75%
    const att = calculateAttendance({ attended: 42, total: 60, targetPct: 75 });
    expect(att.currentPct).toBe(70);
    expect(att.classesNeeded).toBe(12);

    // 7.5 CGPA over 100 credits -> 8.0 across 50 remaining -> 9.0 SGPA
    const cgpa = predictTargetCgpa({ currentCgpa: 7.5, completedCredits: 100, remainingCredits: 50, targetCgpa: 8.0 });
    expect(cgpa.requiredSgpa).toBe(9.0);

    // Ambiguous date flagged without mutation, CSV formula neutralized, Tamil Unicode measured
    const amb = detectAmbiguousDates([['Date'], ['05/06/2026']], true);
    expect(amb.length).toBe(1);
    expect(exportToCsvString([['=CMD']], { includeBom: false })).toBe("'=CMD");
    expect(analyzeUnicodeMetrics('வணக்கம்').hasTamil).toBe(true);
  });

  it('avoids overstated technical guarantee claims across guides.json', () => {
    const guidesRaw = JSON.stringify(guidesData);
    expect(guidesRaw).not.toContain('guarantees predictable byte size reduction');
    expect(guidesRaw).not.toContain('guarantees zero third-party data exposure');
    expect(guidesRaw).not.toContain('guarantees that sensitive identity documents');
    expect(guidesRaw).not.toContain('universal JFIF');
  });
});

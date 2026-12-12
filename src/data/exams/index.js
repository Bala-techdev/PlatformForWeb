import tnpsc from './tnpsc.js';
import sscCgl from './ssc-cgl.js';
import ibpsPo from './ibps-po.js';
import upsc from './upsc.js';
import neetUg from './neet-ug.js';
import sscChsl from './ssc-chsl.js';
import sscGd from './ssc-gd.js';
import ibpsClerk from './ibps-clerk.js';
import rrbNtpc from './rrb-ntpc.js';
import rrbGroupD from './rrb-group-d.js';
import jeeMain from './jee-main.js';
import indiaPostGds from './india-post-gds.js';
import panNsdl from './pan-nsdl.js';
import panUtiitsl from './pan-utiitsl.js';
import passportSeva from './passport-seva.js';
import tnea from './tnea.js';
import usDs160 from './us-ds-160.js';
import ukPassport from './uk-passport.js';
import schengenVisa from './schengen-visa.js';
import canadaIrcc from './canada-ircc.js';
import tnpscGroup4 from './tnpsc-group-4.js';
import sbi from './sbi.js';
import lic from './lic.js';
import gate from './gate.js';
import cuet from './cuet.js';
import tnusrb from './tnusrb.js';
import trb from './trb.js';
import australia from './australia.js';
import uae from './uae.js';

export const EXAM_DATA_LIST = [
  tnpsc,
  sscCgl,
  ibpsPo,
  upsc,
  neetUg,
  sscChsl,
  sscGd,
  ibpsClerk,
  rrbNtpc,
  rrbGroupD,
  jeeMain,
  indiaPostGds,
  panNsdl,
  panUtiitsl,
  passportSeva,
  tnea,
  usDs160,
  ukPassport,
  schengenVisa,
  canadaIrcc,
  tnpscGroup4,
  sbi,
  lic,
  gate,
  cuet,
  tnusrb,
  trb,
  australia,
  uae,
];

export const EXAM_DATA_BY_SLUG = Object.fromEntries(
  EXAM_DATA_LIST.map((item) => [item.slug, item])
);

export function getExamStructuredData(slug) {
  return EXAM_DATA_BY_SLUG[slug] || null;
}

export function getMissingExamContentFields(examData) {
  if (!examData) return ['all'];
  const missing = [];
  if (!examData.conductingBody?.value) missing.push('conductingBody');
  if (!examData.officialWebsite?.value) missing.push('officialWebsite');
  if (!examData.eligibility?.education?.value) missing.push('eligibility.education');
  if (!Array.isArray(examData.applicationSteps) || examData.applicationSteps.length < 3) {
    missing.push('applicationSteps (min 3)');
  }
  if (!Array.isArray(examData.preparationTips) || examData.preparationTips.length < 3) {
    missing.push('preparationTips (min 3)');
  }
  if (
    !Array.isArray(examData.commonRejectionReasons) ||
    examData.commonRejectionReasons.length < 3
  ) {
    missing.push('commonRejectionReasons (min 3)');
  }
  if (!Array.isArray(examData.faqs) || examData.faqs.length < 5) {
    missing.push('faqs (min 5)');
  }
  return missing;
}

export function isExamContentComplete(examData) {
  return getMissingExamContentFields(examData).length === 0;
}

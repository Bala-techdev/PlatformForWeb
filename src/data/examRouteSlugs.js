/** Top-level exam SEO route -> exam slug (no full exam catalog). */
export const TOP_LEVEL_EXAM_ROUTES = {
  '/tnpsc-photo-resizer': 'tnpsc',
  '/tnpsc-group-4-photo': 'tnpsc-group-4',
  '/upsc-photo-resizer': 'upsc',
  '/ssc-photo-signature': 'ssc-cgl',
  '/ibps-po-clerk-kit': 'ibps-po',
  '/neet-jee-photo': 'neet-ug',
  '/rrb-photo-resizer': 'rrb-ntpc',
  '/sbi-po-clerk-kit': 'sbi',
  '/lic-photo-resizer': 'lic',
  '/gate-photo-resizer': 'gate',
  '/cuet-photo-resizer': 'cuet',
  '/tnusrb-photo-resizer': 'tnusrb',
  '/trb-photo-resizer': 'trb',
  '/passport-seva-photo': 'passport-seva',
  '/visa-photo-resizer': 'us-ds-160',
  '/australia-photo-resizer': 'australia',
  '/uae-photo-resizer': 'uae',
};

// Kits with localized editorial copy beyond the shared exam workspace.
const localizedNestedExamRoutes = {
  '/exam-kits/ssc-chsl': 'ssc-chsl',
  '/exam-kits/ssc-gd': 'ssc-gd',
  '/exam-kits/ibps-clerk': 'ibps-clerk',
  '/exam-kits/rrb-group-d': 'rrb-group-d',
  '/exam-kits/jee-main': 'jee-main',
  '/exam-kits/india-post-gds': 'india-post-gds',
  '/exam-kits/pan-nsdl': 'pan-nsdl',
  '/exam-kits/pan-utiitsl': 'pan-utiitsl',
  '/exam-kits/tnea': 'tnea',
  '/exam-kits/uk-passport': 'uk-passport',
  '/exam-kits/schengen-visa': 'schengen-visa',
  '/exam-kits/canada-ircc': 'canada-ircc',
};
const localizedTopLevelPaths = [
  '/ssc-photo-signature', '/upsc-photo-resizer', '/ibps-po-clerk-kit',
  '/sbi-po-clerk-kit', '/lic-photo-resizer',
  '/rrb-photo-resizer', '/neet-jee-photo', '/gate-photo-resizer', '/cuet-photo-resizer',
  '/passport-seva-photo', '/tnusrb-photo-resizer', '/trb-photo-resizer',
  '/tnpsc-photo-resizer', '/tnpsc-group-4-photo',
  '/visa-photo-resizer', '/australia-photo-resizer', '/uae-photo-resizer',
];

export const LOCALIZED_EXAM_GUIDES = new Set([
  ...localizedTopLevelPaths.map(path => TOP_LEVEL_EXAM_ROUTES[path]),
  ...Object.values(localizedNestedExamRoutes),
]);

export const LOCALIZED_EXAM_EDITORIAL_PATHS = new Set([
  ...localizedTopLevelPaths,
  ...Object.keys(localizedNestedExamRoutes),
]);

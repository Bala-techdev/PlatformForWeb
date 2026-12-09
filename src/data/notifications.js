import notificationsLegacy from './notifications.json';

export const NOTIFICATIONS_LAST_UPDATED = notificationsLegacy.lastUpdated || '2026-12-09';
export const NOTIFICATIONS_DISCLAIMER = notificationsLegacy.disclaimer;

const CATEGORY_TO_STATUS = {
  'tnpsc-combined': 'upcoming',
  'tnpsc-group4': 'upcoming',
  'upsc-otr': 'open',
  'ssc-annual': 'upcoming',
  'ibps-banking': 'upcoming',
  'sbi-careers': 'upcoming',
  'rrb-railways': 'upcoming',
  'neet-ug': 'upcoming',
  'jee-main': 'upcoming',
  'gate-iit': 'upcoming',
  'cuet-ug': 'upcoming',
  'india-post-gds': 'upcoming',
};

/**
 * Structured exam notifications catalog.
 * Dates remain empty ("") unless verified from an official notification PDF/page.
 */
export const EXAM_NOTIFICATIONS = notificationsLegacy.notifications.map((item) => ({
  id: item.id,
  exam: item.examName,
  organizingBody: item.organizingBody,
  category: item.category,
  notificationTitle: item.lastDateNote || item.examName,
  officialLink: item.officialPortalUrl,
  sourceUrl: item.officialPortalUrl,
  startDate: '',
  lastDate: '',
  feeLastDate: '',
  examDate: '',
  status: CATEGORY_TO_STATUS[item.id] || 'upcoming',
  verificationStatus: 'unverified',
  verifiedOn: '',
  lastChecked: notificationsLegacy.lastUpdated || '2026-12-09',
  kitPath: item.kitPath,
  checklistPath: item.checklistPath || '/document-checklist',
  notes: item.notes,
}));

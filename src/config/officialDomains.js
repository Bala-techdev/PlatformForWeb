/**
 * Allowlist of official government and examination authority domains.
 * Only rules whose sourceUrl matches this allowlist may be marked "verified".
 */
export const OFFICIAL_DOMAINS = [
  'gov.in',
  'nic.in',
  'tnpsc.gov.in',
  'upsc.gov.in',
  'ssc.gov.in',
  'ssc.nic.in',
  'ibps.in',
  'nta.ac.in',
  'exams.nta.ac.in',
  'sbi.co.in',
  'licindia.in',
  'indiapost.gov.in',
  'indiapostgdsonline.gov.in',
  'passportindia.gov.in',
  'uidai.gov.in',
  'tnusrb.tn.gov.in',
  'trb.tn.gov.in',
  'rrbcdg.gov.in',
  'rrbapply.gov.in',
  'gate2026.iitg.ac.in',
  'gate.iitk.ac.in',
  'incometax.gov.in',
  'onlineservices.nsdl.com',
  'protean-tinpan.com',
  'utiitsl.com',
  'travel.state.gov',
  'gov.uk',
  'canada.ca',
  'home-affairs.ec.europa.eu',
];

export const REVIEW_DAYS = 90;

/**
 * Checks whether a URL belongs to an allowlisted official domain (exact or subdomain match).
 */
export function isAllowlistedOfficialUrl(url, allowlist = OFFICIAL_DOMAINS) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    return allowlist.some((domain) => {
      const d = domain.toLowerCase().trim();
      return host === d || host.endsWith(`.${d}`);
    });
  } catch {
    return false;
  }
}

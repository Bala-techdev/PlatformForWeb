import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const robots = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
const intendedCrawlers = [
  'Googlebot',
  'Googlebot-Image',
  'Mediapartners-Google',
  'AdsBot-Google',
  'Google-InspectionTool',
  'Bingbot',
];

describe('repository robots.txt crawler access', () => {
  it('allows public crawling through the wildcard group without conflicting specific groups', () => {
    expect(robots).toMatch(/^User-agent:\s*\*\s*\r?\nAllow:\s*\/\s*$/im);
    expect(robots).not.toMatch(/^Disallow:/im);
    for (const crawler of intendedCrawlers) {
      expect(robots).not.toMatch(new RegExp(`^User-agent:\\s*${crawler}\\s*$`, 'im'));
    }
  });

  it('declares the production sitemap URL', () => {
    expect(robots).toContain('Sitemap: https://formzilo.in/sitemap.xml');
  });
});

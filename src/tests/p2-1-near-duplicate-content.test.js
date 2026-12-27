import { describe, expect, it } from 'vitest';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';

const pairs = [
  {
    left: '/exam-kits/ssc-chsl',
    right: '/exam-kits/ssc-gd',
    leftIntent: /CHSL application review: profile, post choice, and skill-test fields/,
    rightIntent: /GD application preparation: separate image work from eligibility claims/,
  },
  {
    left: '/exam-kits/rrb-group-d',
    right: '/rrb-photo-resizer',
    leftIntent: /Group D preparation: keep the Level 1 CEN as the source of truth/,
    rightIntent: /NTPC preparation: keep the selected post tied to its own CEN/,
  },
];

describe('P2-1 exam page differentiation', () => {
  it.each(pairs)('keeps $left and $right focused on their distinct application intents', pair => {
    const left = PAGE_CONTENT_BY_PATH[pair.left];
    const right = PAGE_CONTENT_BY_PATH[pair.right];
    expect(left).toBeTruthy();
    expect(right).toBeTruthy();
    expect(left.intro).not.toBe(right.intro);
    expect(left.deepDiveSections.map(section => section.title).join(' ')).toMatch(pair.leftIntent);
    expect(right.deepDiveSections.map(section => section.title).join(' ')).toMatch(pair.rightIntent);
    expect(left.deepDiveSections).toHaveLength(2);
    expect(right.deepDiveSections).toHaveLength(2);
    expect(left.featuredGuides.map(guide => guide.to)).not.toEqual(right.featuredGuides.map(guide => guide.to));
  });

  it('keeps the new guidance conditional on active official notices and avoids fabricated numeric requirements', () => {
    for (const route of pairs.flatMap(pair => [pair.left, pair.right])) {
      const content = PAGE_CONTENT_BY_PATH[route];
      const copy = JSON.stringify({ deepDiveSections: content.deepDiveSections, faqs: content.faqs });
      expect(copy).toMatch(/active (?:CEN|CHSL|GD|NTPC)|active notice|official/i);
      expect(copy).not.toMatch(/(?:exact|minimum|maximum)\s+\d+\s*(?:KB|px|DPI)/i);
    }
  });
});

import { test, expect } from '@playwright/test';

test.use({ serviceWorkers:'block' });

test('optional requests require a current grant and an approved action', async ({page,context}) => {
  const enabled = process.env.MOCK_ANALYTICS === '1';
  const posts = [];
  const unexpected = [];
  await context.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (['localhost','127.0.0.1'].includes(url.hostname)) return route.continue();
    if (url.href === 'https://plausible.io/api/event') {
      posts.push({ body:req.postDataJSON(), headers:await req.allHeaders() });
      return route.fulfill({ status:202, headers:{'Access-Control-Allow-Origin':req.headers().origin} });
    }
    unexpected.push(url.hostname);
    return route.abort();
  });

  const button = name => page.getByRole('button',{ name,exact:true }).first();
  const prefs = () => button('Cookie Preferences').click();
  const banner = page.getByRole('region',{name:'Cookie and Privacy Consent'});
  const action = () => page.getByRole('button',{name:/Passport Photo \(3.5:4.5\)/}).click();
  const tool = '/custom-kb-resizer/?token=SYNTHETIC_PRIVATE#sensitive';
  await page.goto(tool);
  await expect(banner).toBeVisible();
  expect(posts).toHaveLength(0);
  await button('Essential Only').click();
  await action();
  await prefs();
  expect(posts).toHaveLength(0);
  for (const checkbox of await banner.locator('input[type=checkbox]:enabled').all()) await checkbox.check();
  await button('Save Preferences').click();
  await expect(banner).toBeHidden();
  await action();
  await action();
  const names = () => posts.map(p => p.body.name);
  if (enabled) await expect.poll(names).toEqual(['tool_view','preset_selected']);
  await page.goto('/blog/');
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(page.locator('ins.adsbygoogle,aside[aria-label=Advertisement]')).toHaveCount(0);
  await page.goto('/flow/');
  await expect(page.locator('main h1').first()).toBeVisible();
  if (enabled) await expect.poll(names).toEqual(['tool_view','preset_selected','tool_view']);
  await prefs();
  await expect(banner.locator('input[type=checkbox]:enabled:checked')).toHaveCount(2);
  await button('Essential Only').click();
  await expect(banner).toBeHidden();
  await page.reload();
  await page.goto(tool);
  await action();
  await prefs();
  await expect(banner.locator('input[type=checkbox]:enabled:checked')).toHaveCount(0);
  expect(names()).toEqual(enabled ? ['tool_view','preset_selected','tool_view'] : []);
  for (const [i,{body,headers}] of posts.entries()) {
    expect(body).toEqual({name:names()[i], domain:'formzilo.in', url:'https://formzilo.in/',
      props:{toolId:i === 2 ? 'formzilo-flow' : 'custom-kb-resizer'}});
    expect(headers.referer).toBeUndefined();
    expect(headers.cookie).toBeUndefined();
  }
  expect(unexpected).toEqual([]);
});

test('Accept All then revoke immediately on the same tool and in another tab', async ({ page, context }) => {
  const posts = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (['localhost','127.0.0.1'].includes(url.hostname)) return route.continue();
    posts.push(url.href);
    return route.fulfill({status:202, headers:{'Access-Control-Allow-Origin':route.request().headers().origin}});
  });
  const tool = '/custom-kb-resizer/';
  await page.goto(tool);
  await page.getByRole('button',{name:'Accept All',exact:true}).click();
  const other = await context.newPage();
  await other.goto(tool);
  const preferences = tab => tab.getByRole('button',{name:'Cookie Preferences',exact:true}).first().click();
  await preferences(other);
  const selected = other.locator('[aria-label="Cookie and Privacy Consent"] input:enabled:checked');
  await expect(selected).toHaveCount(2);
  const expected = process.env.MOCK_ANALYTICS === '1' ? Array(2).fill('https://plausible.io/api/event') : [];
  await expect.poll(() => posts).toEqual(expected);
  await preferences(page);
  await page.getByRole('button',{name:'Essential Only',exact:true}).click();
  await page.getByRole('button',{name:/Passport Photo \(3.5:4.5\)/}).click();
  await expect(selected).toHaveCount(0);
  await other.getByRole('button',{name:'Essential Only',exact:true}).click();
  await other.getByRole('button',{name:/Passport Photo \(3.5:4.5\)/}).click();
  await other.reload();
  await preferences(other);
  await expect(selected).toHaveCount(0);
  expect(posts).toEqual(expected);
});

test('personal grants never activate tracking or advertising for a customer', async ({page,context}) => {
  const requests = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (['localhost','127.0.0.1'].includes(url.hostname)) return route.continue();
    requests.push(url.href);
    return route.abort();
  });
  await page.goto('/flow/');
  await page.getByRole('button',{name:'Accept All',exact:true}).click();
  await page.getByText('Browsing Centre',{exact:true}).first().click();
  await page.getByRole('button',{name:/New Customer Session/}).click();
  await expect(page.getByText(/Customer session · Temporary drafts/)).toBeVisible();
  const expected = process.env.MOCK_ANALYTICS === '1' ? ['https://plausible.io/api/event'] : [];
  expect(requests).toEqual(expected);
  for (const path of ['/custom-kb-resizer/', '/blog/', '/flow/']) {
    await page.goto(path);
    await expect(page.getByText(/Customer session · Temporary drafts/)).toBeVisible();
    await expect(page.locator('ins.adsbygoogle,aside[aria-label=Advertisement],script[src*="googlesyndication"]')).toHaveCount(0);
    if (path.includes('resizer')) await page.getByRole('button',{name:/Passport Photo \(3.5:4.5\)/}).click();
  }
  expect(requests).toEqual(expected);
});

test('privacy guide clears only saved Formzilo keys and explains the remaining offline data', async ({ page }) => {
  await page.goto('/how-it-works-privacy/');
  await page.getByRole('button', { name: 'Essential Only', exact: true }).click();
  await page.evaluate(() => {
    localStorage.setItem('exam-unrelated-preference', 'synthetic');
    localStorage.setItem('formzilo.level1b-test', 'synthetic');
  });
  await expect(page.getByText(/Requests for public site assets, such as OCR language packs/)).toBeVisible();
  await page.getByRole('button', { name: 'Clear saved Formzilo data', exact: true }).click();
  await expect(page.getByText('Saved Formzilo data cleared. Offline app files were kept.')).toBeVisible();
  await expect.poll(() => page.evaluate(() => [
    localStorage.getItem('exam-unrelated-preference'),
    localStorage.getItem('formzilo.level1b-test'),
    localStorage.getItem('formzilo.consent.v1'),
  ])).toEqual(['synthetic', null, null]);
  await expect(page.getByRole('button', { name: 'Essential Only', exact: true })).toBeVisible();
});

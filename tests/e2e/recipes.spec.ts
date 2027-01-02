/**
 * docs/recipes.md, measured. The samples are read from the page itself, so a sample
 * that stops working fails here rather than in someone's project. Each is served over
 * a made-up http address with every other request refused and recorded, which is what
 * shows that the video asks YouTube for nothing until it is pressed.
 */
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const ORIGIN = 'http://recipes.test';
const RECIPES = ['On this page', 'Tags', 'Site header with a menu', 'Site footer', 'Hero', 'Post list', 'Click-to-load video'];

const sections = readFileSync(resolve(ROOT, 'docs/recipes.md'), 'utf8').split(/^## /m).slice(1);
const fence = (markdown: string, lang: string) =>
  markdown.match(new RegExp('```' + lang + '\\n([\\s\\S]*?)```'))?.[1] ?? '';

/** The shipped css of every auk component a sample uses, read from its reference. */
function aukCss(html: string): string {
  const slugs = new Set([...html.matchAll(/\bauk-([a-z-]+)/g)].map((m) => m[1]));
  return [...slugs]
    .map((slug) => fence(readFileSync(resolve(ROOT, `skills/ui-${slug}/references/ui-${slug}.md`), 'utf8'), 'css'))
    .join('\n');
}

/** One whole page around a sample. The sample itself goes in untouched. */
function pageFor(title: string): string {
  const section = sections.find((s) => s.startsWith(title + '\n')) ?? '';
  const html = fence(section, 'html');
  const heading = html.includes('<h1') ? '' : '<h1>Recipe</h1>';
  const main = /<header|<footer/.test(html)
    ? { before: html.includes('<header') ? html : '', inside: heading, after: html.includes('<footer') ? html : '' }
    : { before: '', inside: heading + html, after: '' };
  const js = fence(section, 'js');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>body { margin: 0; font-family: system-ui, sans-serif; } main { padding: 1rem; }
${aukCss(html)}
${fence(section, 'css')}</style></head>
<body>${main.before}<main id="main">${main.inside}</main>${main.after}${js ? `<script>${js}</script>` : ''}</body></html>`;
}

/** Open a recipe, refusing and recording every request but the page itself. */
async function open(page: Page, title: string): Promise<string[]> {
  const requests: string[] = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url === `${ORIGIN}/`) return route.fulfill({ contentType: 'text/html', body: pageFor(title) });
    requests.push(url);
    return route.fulfill({ contentType: 'text/html', body: '<title>stub</title>' });
  });
  await page.goto(`${ORIGIN}/`);
  return requests;
}

test('the page holds exactly the seven recipes, each with one HTML sample', () => {
  expect(sections.map((s) => s.split('\n')[0])).toEqual(RECIPES);
  for (const section of sections) expect(section.match(/```html/g), section.split('\n')[0]).toHaveLength(1);
});

for (const title of RECIPES) {
  test(`${title}: zero axe violations, wide and narrow, and no sideways scroll at 320 pixels`, async ({ page }) => {
    const requests = await open(page, title);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.setViewportSize({ width: 320, height: 640 });
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(requests.filter((url) => !url.endsWith('/favicon.ico'))).toEqual([]);
  });
}

test('the video contacts YouTube once, after the press, and focus moves to a named player', async ({ page }) => {
  const requests = await open(page, 'Click-to-load video');
  await page.waitForLoadState('networkidle');
  const youtube = () => requests.filter((url) => /youtube|ytimg|googlevideo/.test(url));
  expect(youtube()).toEqual([]);

  await page.getByRole('link', { name: 'Play the video from YouTube' }).press('Enter');
  await expect(page.locator('iframe')).toHaveAttribute('title', 'Laying a hedge in ten minutes');
  await expect(page.locator('iframe')).toBeFocused();
  await expect.poll(youtube).toEqual(['https://www.youtube-nocookie.com/embed/VIDEO_ID?autoplay=1']);
});

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false });

  for (const title of RECIPES) {
    test(`${title}: every link is reachable by keyboard and goes somewhere`, async ({ page }) => {
      await open(page, title);
      const links = await page.locator('a').all();
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        await expect(link).toBeVisible();
        const href = (await link.getAttribute('href'))!;
        expect(href).not.toBe('#');
        if (href.startsWith('#')) await expect(page.locator(href), `${href} is missing`).toHaveCount(1);
      }
    });
  }

  test('the lists without markers still say they are lists', async ({ page }) => {
    for (const title of ['Tags', 'Post list']) {
      await open(page, title);
      await expect(page.locator('ul')).toHaveAttribute('role', 'list');
      await page.unroute('**/*');
    }
  });

  test('on a narrow screen the menu opens, closes and returns focus by keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, 'Site header with a menu');
    const button = page.getByRole('button', { name: 'Menu' });
    const menu = page.locator('#site-menu');
    await expect(menu).toBeHidden();
    for (const key of ['Enter', 'Space']) {
      await button.focus();
      await page.keyboard.press(key);
      await expect(menu).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(menu.getByRole('link', { name: 'Guides' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(button).toBeFocused();
    }
  });

  test('on a wide screen the menu is always there and its button is not', async ({ page }) => {
    await open(page, 'Site header with a menu');
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  });

  test('a menu left open while the window widens lands where the wide menu sits', async ({ page }) => {
    const wide = { width: 1000, height: 640 };
    const menu = page.locator('#site-menu');
    await page.setViewportSize(wide);
    await open(page, 'Site header with a menu');
    const expected = await menu.boundingBox();
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(menu).toBeVisible();
    await page.setViewportSize(wide);
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
    expect(await menu.boundingBox()).toEqual(expected);
    const heading = await page.locator('h1').boundingBox();
    expect(expected!.y + expected!.height).toBeLessThanOrEqual(heading!.y);
  });

  test('the video is a link to YouTube', async ({ page }) => {
    await open(page, 'Click-to-load video');
    await page.getByRole('link', { name: 'Play the video from YouTube' }).click();
    await expect(page).toHaveURL('https://www.youtube.com/watch?v=VIDEO_ID');
  });
});

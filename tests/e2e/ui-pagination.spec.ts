import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { demoUrl, tabTo } from './support.js';

/** Three numbers and Next; five numbers and both; three numbers and Previous. */
const LINKS = 4 + 7 + 4;

test.beforeEach(async ({ page }) => {
  await page.goto(demoUrl('ui-pagination'));
});

test('1.4.1 Use of Color: the current page differs by border, weight and underline', async ({ page }) => {
  const look = (selector: string) =>
    page.locator(selector).first().evaluate((el) => {
      const s = getComputedStyle(el);
      return { border: s.borderTopStyle + ' ' + s.borderTopWidth, weight: s.fontWeight, line: s.textDecorationLine };
    });
  expect(await look('#middle a[aria-current]')).toEqual({ border: 'solid 2px', weight: '700', line: 'none' });
  expect(await look('#middle li a:not([aria-current])')).toEqual({ border: 'none 0px', weight: '400', line: 'underline' });

  // A high-contrast setting replaces the colours and must leave the difference standing.
  await page.emulateMedia({ forcedColors: 'active' });
  expect(await look('#middle a[aria-current]')).toEqual({ border: 'solid 2px', weight: '700', line: 'none' });
  expect(await look('#middle li a:not([aria-current])')).toEqual({ border: 'none 0px', weight: '400', line: 'underline' });
});

test('2.4.7 Focus Visible: a focused link draws the component ring', async ({ page }) => {
  expect(await tabTo(page, 'first-two')).toBeGreaterThan(0);
  await expect(page.locator('#first-two')).toHaveCSS('outline-style', 'solid');
  await expect(page.locator('#first-two')).toHaveCSS('outline-width', '4px');
});

test('2.5.3 Label in Name: every link is named by exactly what it shows', async ({ page }) => {
  const links = await page.locator('.auk-pagination a').all();
  expect(links.length).toBe(LINKS);
  for (const link of links) {
    const text = (await link.innerText()).trim();
    expect(text).not.toBe('');
    await expect(link).toHaveAccessibleName(text);
  }
});

test('2.5.8 Target Size (Minimum): every link is at least 24 by 24 pixels', async ({ page }) => {
  for (const rootFont of ['16px', '8px']) {
    await page.evaluate((size) => (document.documentElement.style.fontSize = size), rootFont);
    const links = await page.locator('.auk-pagination a').all();
    expect(links.length).toBe(LINKS);
    for (const link of links) {
      const box = (await link.boundingBox())!;
      expect(box.width, `${await link.innerText()} width at ${rootFont}`).toBeGreaterThanOrEqual(24);
      expect(box.height, `${await link.innerText()} height at ${rootFont}`).toBeGreaterThanOrEqual(24);
    }
  }
});

test('4.1.2 Name, Role, Value: each landmark is named and exposes exactly one current page', async ({ page }) => {
  for (const [id, name, current] of [['first', 'Article pages', '1'], ['middle', 'Result pages', '6'], ['last', 'Archive pages', '3']]) {
    const nav = page.getByRole('navigation', { name, exact: true });
    await expect(nav).toHaveId(id);
    await expect(nav.locator('[aria-current]')).toHaveCount(1);
    await expect(nav.locator('[aria-current="page"]')).toHaveText(current);
  }
});

test('previous is absent on the first page and next on the last', async ({ page }) => {
  await expect(page.locator('#first').getByRole('link', { name: 'Previous' })).toHaveCount(0);
  await expect(page.locator('#first').getByRole('link', { name: 'Next' })).toHaveAttribute('rel', 'next');
  await expect(page.locator('#last').getByRole('link', { name: 'Next' })).toHaveCount(0);
  await expect(page.locator('#last').getByRole('link', { name: 'Previous' })).toHaveAttribute('rel', 'prev');
});

test('no sideways scroll at 320 pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('the demo has no script and no axe violations', async ({ page }) => {
  await expect(page.locator('script')).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

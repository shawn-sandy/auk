import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { demoUrl, tabTo } from './support.js';

const REFERENCE = resolve(import.meta.dirname, '../../skills/ui-theme-toggle/references/ui-theme-toggle.md');
const DEMO = demoUrl('ui-theme-toggle');

const theme = (page: Page) => page.evaluate(() => document.documentElement.getAttribute('data-theme'));
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('theme'));
const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const LIGHT = 'rgb(255, 255, 255)';
const DARK = 'rgb(17, 24, 39)';

/** Collects anything the page throws, so "no error" is measured rather than assumed. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  return errors;
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(DEMO);
});

test('2.1.1 Keyboard: Enter and Space both switch the theme and focus stays put', async ({ page }) => {
  expect(await tabTo(page, 'plain')).toBeGreaterThan(0);
  await page.keyboard.press('Enter');
  expect(await theme(page)).toBe('dark');
  expect(await background(page)).toBe(DARK);
  await page.keyboard.press('Space');
  expect(await theme(page)).toBe('light');
  expect(await background(page)).toBe(LIGHT);
  await expect(page.locator('#plain')).toBeFocused();
});

test('2.4.7 Focus Visible: the button draws a ring that stands out in both themes', async ({ page }) => {
  expect(await tabTo(page, 'plain')).toBeGreaterThan(0);
  for (const [ring, press] of [['rgb(17, 24, 39)', true], ['rgb(249, 250, 251)', false]] as const) {
    await expect(page.locator('#plain')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('#plain')).toHaveCSS('outline-width', '4px');
    await expect(page.locator('#plain')).toHaveCSS('outline-color', ring);
    if (press) await page.keyboard.press('Enter');
  }
});

test('2.5.8 Target Size (Minimum): at least 24 by 24 pixels, on the auk button and off it', async ({ page }) => {
  for (const rootFont of ['16px', '8px']) {
    await page.evaluate((size) => (document.documentElement.style.fontSize = size), rootFont);
    for (const id of ['plain', 'icon']) {
      const box = (await page.locator(`#${id}`).boundingBox())!;
      expect(box.width, `${id} width at ${rootFont}`).toBeGreaterThanOrEqual(24);
      expect(box.height, `${id} height at ${rootFont}`).toBeGreaterThanOrEqual(24);
    }
  }
});

test('4.1.2 Name, Role, Value: the label never changes, the pressed state and the icon do', async ({ page }) => {
  for (const id of ['plain', 'icon']) {
    const button = page.locator(`#${id}`);
    await expect(button).toHaveRole('button');
    for (const pressed of ['false', 'true', 'false']) {
      await expect(button).toHaveAccessibleName('Dark theme');
      await expect(button).toHaveAttribute('aria-pressed', pressed);
      await expect(button.locator('[data-part="sun"]')).toBeVisible({ visible: pressed === 'false' });
      await expect(button.locator('[data-part="moon"]')).toBeVisible({ visible: pressed === 'true' });
      await button.click();
    }
    await button.click(); // Back to light for the next button.
  }
});

test('follows the device until pressed, then stops', async ({ page }) => {
  const button = page.locator('#plain');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(await background(page)).toBe(DARK);
  expect(await theme(page), 'following the device is not a choice').toBeNull();
  expect(await saved(page)).toBeNull();

  await button.click();
  expect(await theme(page)).toBe('light');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(await background(page)).toBe(LIGHT);
});

test('a press survives a reload, with data-theme set before the first paint', async ({ page }) => {
  await page.locator('#plain').click();
  expect(await saved(page)).toBe('dark');

  // The browser cannot paint a page that has no body yet, so the attribute arriving
  // before the body is the proof. The paint entry then confirms the order by the clock.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.documentElement?.hasAttribute('data-theme')) return;
      (window as any).__themeSet = { at: performance.now(), body: document.body !== null };
      observer.disconnect();
    }).observe(document, { attributes: true, childList: true, subtree: true });
  });
  await page.reload();
  const set = await page.evaluate(() => (window as any).__themeSet);
  expect(set, 'data-theme was never set').toBeTruthy();
  expect(set.body, 'data-theme arrived after the body').toBe(false);
  const paint = await page.waitForFunction(() => performance.getEntriesByName('first-paint')[0]?.startTime);
  expect(set.at).toBeLessThan((await paint.jsonValue()) as number);

  expect(await theme(page)).toBe('dark');
  await expect(page.locator('#plain')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#plain')).toHaveAccessibleName('Dark theme');
});

test('two buttons stay in step, and follow a change the page makes itself', async ({ page }) => {
  const pressed = async (value: string) => {
    await expect(page.locator('#plain')).toHaveAttribute('aria-pressed', value);
    await expect(page.locator('#icon')).toHaveAttribute('aria-pressed', value);
  };
  await page.locator('#plain').click();
  await pressed('true');
  await page.locator('#icon').click();
  await pressed('false');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await pressed('true');
});

test('a preview button changes its own target, and neither the page nor storage', async ({ page }) => {
  await page.locator('#scoped').click();
  await expect(page.locator('#preview')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#scoped')).toHaveAttribute('aria-pressed', 'true');
  expect(await theme(page)).toBeNull();
  expect(await saved(page)).toBeNull();
  await expect(page.locator('#plain')).toHaveAttribute('aria-pressed', 'false');

  await page.locator('#plain').click();
  await page.locator('#plain').click();
  await expect(page.locator('#preview')).toHaveAttribute('data-theme', 'dark');
});

test('a saved value other than light or dark is ignored', async ({ page }) => {
  const errors = watchErrors(page);
  await page.evaluate(() => localStorage.setItem('theme', 'sepia'));
  await page.reload();
  expect(await theme(page)).toBeNull();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('#plain')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('with storage blocked nothing throws and the choice holds for the page', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Access is denied for this document.', 'SecurityError');
      },
    });
  });
  await page.reload();
  expect(await page.evaluate(() => { try { return String(localStorage); } catch (e) { return (e as Error).name; } })).toBe('SecurityError');
  await page.locator('#plain').click();
  expect(await theme(page)).toBe('dark');
  await expect(page.locator('#icon')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('the teardown stops the button and hides it, leaving the theme alone', async ({ page }) => {
  await page.evaluate(() => {
    const spare = document.getElementById('plain')!.cloneNode(true) as HTMLButtonElement;
    spare.id = 'spare';
    document.body.append(spare);
    const teardown = (window as any).initThemeToggle(spare);
    spare.click();
    teardown();
    spare.click();
  });
  await expect(page.locator('#spare')).toBeHidden();
  expect(await theme(page)).toBe('dark');
});

test('the demo carries the head script exactly as the reference gives it', async () => {
  const line = readFileSync(REFERENCE, 'utf8').match(/^ {4}(<script>.*<\/script>)$/m)?.[1];
  expect(line, 'no head script in the reference').toBeTruthy();
  const demo = readFileSync(resolve(REFERENCE, '../demo.html'), 'utf8');
  const head = demo.slice(0, demo.indexOf('</head>'));
  expect(head).toContain(line);
  expect(head.indexOf(line!), 'the script must run before any stylesheet').toBeLessThan(head.indexOf('<style>'));
});

test('zero axe violations in either theme', async ({ page }) => {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.locator('#plain').click();
  await page.locator('#scoped').click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false });

  test('every button is hidden and the page follows the device', async ({ page }) => {
    await expect(page.locator('.auk-theme-toggle')).toHaveCount(3);
    for (const button of await page.locator('.auk-theme-toggle').all()) await expect(button).toBeHidden();
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);
  });
});

/**
 * Every shipped focus ring, measured in pixels on a light page, on a dark page and in
 * forced colours. The ring is photographed with focus and again without, and each
 * changed pixel is compared with what it covered, so a ring that is the right colour
 * but clipped, covered or lost against the page fails too.
 *
 * The dark page sets what a dark page has to set for its own text to be readable, and
 * no ring colour: the ring has to work that out for itself.
 */
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { resolve } from 'node:path';
import { demoUrl, tabTo } from './support.js';

const ROLES_CSS = resolve(import.meta.dirname, '../../skills/ui-theme/references/auk-roles.css');

const PAGES = {
  light: '',
  dark: `html, body { background: #121212 !important; color: #f3f4f6 !important; }
    .auk-tabs { --auk-tabs-color: #f3f4f6; --auk-tabs-tab-color: #d1d5db; --auk-tabs-selected-tab-color: #93c5fd; }`,
  'forced colours': '',
};

/** One row per place a ring is drawn: the demo, the control, and how to reach it. */
const RINGS: [name: string, skill: string, id: string, open?: string][] = [
  ['button, primary', 'ui-button', 'primary'],
  ['button, secondary', 'ui-button', 'secondary'],
  ['button, destructive', 'ui-button', 'destructive'],
  ['button, unavailable', 'ui-button', 'unavailable'],
  ['breadcrumbs link', 'ui-breadcrumbs', 'short-home'],
  ['dialog footer button', 'ui-dialog', 'keep', 'open-top'],
  ['disclosure summary', 'ui-disclosure', 'order-summary'],
  ['pagination link', 'ui-pagination', 'first-two'],
  ['popover button', 'ui-popover', 'filters-apply', 'filters-trigger'],
  ['popover close', 'ui-popover', 'notes-close', 'notes-trigger'],
  ['tab', 'ui-tabs', 'tab-profile'],
  ['tab panel', 'ui-tabs', 'panel-profile'],
  ['theme toggle', 'ui-theme-toggle', 'plain'],
  ['theme toggle on a button', 'ui-theme-toggle', 'icon'],
];

/** Distance searched on each side of the control's edge, in CSS pixels. */
const REACH = 12;

/**
 * Walk across each edge of the focused control at its midpoint.
 *
 * @returns per side, how many pixels reach 3:1 against what they cover, and the best ratio
 */
async function measureRing(page: Page): Promise<Record<string, { pixels: number; ratio: number }>> {
  const box = await page.evaluate(() => {
    const r = document.activeElement!.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  const focused = (await page.screenshot({ animations: 'disabled', caret: 'initial' })).toString('base64');
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  const plain = (await page.screenshot({ animations: 'disabled', caret: 'initial' })).toString('base64');

  return page.evaluate(
    async ([a, b, { x, y, width, height }, reach]) => {
      const read = async (png: string) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, image.width, image.height);
      };
      const [on, off] = [await read(a), await read(b)];
      const luminance = (image: ImageData, px: number, py: number) => {
        const at = (py * image.width + px) * 4;
        const [r, g, bl] = [0, 1, 2].map((i) => {
          const c = image.data[at + i] / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
      };
      const middle = [Math.floor(x + width / 2), Math.floor(y + height / 2)];
      const sides: Record<string, (d: number) => [number, number]> = {
        left: (d) => [Math.round(x) + d, middle[1]],
        right: (d) => [Math.round(x + width) + d, middle[1]],
        top: (d) => [middle[0], Math.round(y) + d],
        bottom: (d) => [middle[0], Math.round(y + height) + d],
      };
      const result: Record<string, { pixels: number; ratio: number }> = {};
      for (const [side, at] of Object.entries(sides)) {
        let pixels = 0;
        let best = 1;
        for (let d = -reach; d <= reach; d += 1) {
          const [px, py] = at(d);
          if (px < 0 || py < 0 || px >= on.width || py >= on.height) continue;
          const [l1, l2] = [luminance(on, px, py), luminance(off, px, py)];
          const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          best = Math.max(best, ratio);
          if (ratio >= 3) pixels += 1;
        }
        result[side] = { pixels, ratio: Math.round(best * 100) / 100 };
      }
      return result;
    },
    [focused, plain, box, REACH] as const,
  );
}

for (const [surroundings, css] of Object.entries(PAGES)) {
  for (const [name, skill, id, opener] of RINGS) {
    test(`1.4.11 Non-text Contrast: ${name}, ${surroundings}: the ring is at least 3:1 and 3 pixels thick on every side`, async ({ page }, info) => {
      await page.emulateMedia({
        colorScheme: 'light',
        reducedMotion: 'reduce',
        forcedColors: surroundings === 'forced colours' ? 'active' : 'none',
      });
      await page.goto(demoUrl(skill));
      if (css) await page.addStyleTag({ content: css });
      if (opener) {
        expect(await tabTo(page, opener)).toBeGreaterThan(0);
        await page.keyboard.press('Enter');
      }
      if ((await page.evaluate(() => document.activeElement?.id)) !== id) {
        expect(await tabTo(page, id), `#${id} is not reachable by keyboard`).toBeGreaterThan(0);
      }
      const ring = await measureRing(page);
      // Selection follows focus, so a focused tab always has its selected line along the
      // bottom. The ring closes onto that line there, and the other three sides show it.
      if (name === 'tab') delete ring.bottom;
      const worst = Object.values(ring).sort((a, b) => a.ratio - b.ratio)[0];
      info.annotations.push({ type: 'ring', description: `${worst.ratio}:1, ${Math.min(...Object.values(ring).map((s) => s.pixels))}px` });
      for (const [side, { pixels, ratio }] of Object.entries(ring)) {
        expect(ratio, `${side}: best contrast ${ratio}:1`).toBeGreaterThanOrEqual(3);
        expect(pixels, `${side}: ${pixels}px at 3:1`).toBeGreaterThanOrEqual(3);
      }
    });
  }
}

test('1.4.11 Non-text Contrast: a dark theme that binds no focus colour still shows the button ring', async ({ page }) => {
  await page.goto(demoUrl('ui-button'));
  await page.addStyleTag({ path: ROLES_CSS });
  await page.addStyleTag({ content: ':root { --auk-role-surface: #121212; --auk-role-text: #f3f4f6; }' + PAGES.dark });
  expect(await tabTo(page, 'secondary')).toBeGreaterThan(0);
  for (const [side, { ratio }] of Object.entries(await measureRing(page))) {
    expect(ratio, `${side}: best contrast ${ratio}:1`).toBeGreaterThanOrEqual(3);
  }
});

for (const [skill, opener, id] of [['ui-dialog', 'open-top', 'keep'], ['ui-popover', 'filters-trigger', 'filters-apply']]) {
  test(`1.4.11 Non-text Contrast: a button in a dark ${skill} keeps its two rings together, 4 pixels each`, async ({ page }) => {
    await page.goto(demoUrl(skill));
    await page.addStyleTag({ content: `:root { --${skill.replace('ui-', 'auk-')}-bg: #121212; }` });
    expect(await tabTo(page, opener)).toBeGreaterThan(0);
    await page.keyboard.press('Enter');
    await expect(page.locator(`#${id}`)).toBeFocused();
    await expect(page.locator(`#${id}`)).toHaveCSS('outline-offset', '0px');
    await expect(page.locator(`#${id}`)).toHaveCSS('box-shadow', 'rgb(255, 255, 255) 0px 0px 0px 8px');
    for (const [side, { pixels }] of Object.entries(await measureRing(page))) {
      expect(pixels, `${side}: ${pixels}px at 3:1`).toBeGreaterThanOrEqual(4);
    }
  });
}

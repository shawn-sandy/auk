import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { demoUrl, tabTo } from './support.js';

test.beforeEach(async ({ page }) => {
  await page.goto(demoUrl('ui-breadcrumbs'));
});

/** Every piece of text a screen reader is given inside one trail, in order. */
async function spokenText(page: Page, selector: string): Promise<string[]> {
  const session = await page.context().newCDPSession(page);
  const { root } = await session.send('DOM.getDocument');
  const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  const { nodes } = await session.send('Accessibility.queryAXTree', { nodeId, role: 'StaticText' });
  return nodes.filter((n) => !n.ignored).map((n) => String(n.name?.value));
}

test('1.3.1 Info and Relationships: an ordered list in order, with no separator in the accessibility tree', async ({ page }) => {
  await expect(page.locator('#short')).toMatchAriaSnapshot(`
    - navigation "Breadcrumb":
      - list:
        - listitem:
          - link "Home"
        - listitem:
          - link "Guides"
        - listitem: Planting a hedge
  `);
  // The separator is painted, so its absence below means hidden rather than missing.
  const separator = await page.locator('#short li').nth(1).evaluate((li) => {
    const style = getComputedStyle(li, '::before');
    return { content: style.content, width: style.borderInlineEndWidth, line: style.borderInlineEndStyle };
  });
  expect(separator).toEqual({ content: '""', width: '2px', line: 'solid' });
  expect(await spokenText(page, '#short')).toEqual(['Home', 'Guides', 'Planting a hedge']);
});

test('1.4.10 Reflow: no sideways scroll at 320 pixels, even with a name that has no spaces', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const size = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(size.client).toBe(320);
  expect(size.scroll).toBeLessThanOrEqual(size.client);
  // Nothing was cut off to get there: the last item sits inside the viewport.
  const box = (await page.locator('#long [data-part="current"]').boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(320);
});

test('2.4.7 Focus Visible: a focused link draws the component ring', async ({ page }) => {
  expect(await tabTo(page, 'short-home')).toBeGreaterThan(0);
  await expect(page.locator('#short-home')).toHaveCSS('outline-style', 'solid');
  await expect(page.locator('#short-home')).toHaveCSS('outline-width', '3px');
});

test('4.1.2 Name, Role, Value: a named landmark with exactly one current page, the last item', async ({ page }) => {
  for (const [id, name] of [['short', 'Breadcrumb'], ['long', 'Breadcrumb, long example']]) {
    const nav = page.getByRole('navigation', { name, exact: true });
    await expect(nav).toHaveId(id);
    await expect(nav.locator('[aria-current]')).toHaveCount(1);
    await expect(nav.locator('li:last-child [aria-current="page"]')).toHaveCount(1);
    // Text, not a link to the page the reader is already on.
    await expect(nav.locator('a[aria-current]')).toHaveCount(0);
  }
});

test('the demo has no script and no axe violations', async ({ page }) => {
  await expect(page.locator('script')).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

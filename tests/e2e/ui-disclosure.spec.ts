import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { activeId, demoUrl, tabTo } from './support.js';

// The component claims to need no script, so every check runs with it switched off.
test.use({ javaScriptEnabled: false });

/** Whether the accessibility tree reports the control with this name as expanded. */
async function expanded(page: Page, name: string): Promise<boolean | undefined> {
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send('Accessibility.getFullAXTree');
  const node = nodes.find(
    (n) => n.name?.value === name && n.properties?.some((p) => p.name === 'expanded'),
  );
  return node?.properties?.find((p) => p.name === 'expanded')?.value.value as boolean | undefined;
}

test.beforeEach(async ({ page }) => {
  await page.goto(demoUrl('ui-disclosure'));
});

test('2.1.1 Keyboard: Enter and Space open and close a question with no script', async ({ page }) => {
  expect(await tabTo(page, 'order-summary')).toBeGreaterThan(0);
  const question = page.locator('#order');

  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key);
    await expect(question).toHaveAttribute('open', '');
    await expect(question.locator('p')).toBeVisible();
    await page.keyboard.press(key);
    await expect(question).not.toHaveAttribute('open');
    await expect(question.locator('p')).toBeHidden();
    expect(await activeId(page)).toBe('order-summary');
  }
});

test('2.4.7 Focus Visible: a focused summary draws an outline', async ({ page }) => {
  expect(await tabTo(page, 'order-summary')).toBeGreaterThan(0);
  // The component's own ring, not the browser's default one, which would also pass a width check.
  await expect(page.locator('#order-summary')).toHaveCSS('outline-style', 'solid');
  await expect(page.locator('#order-summary')).toHaveCSS('outline-width', '4px');
});

test('4.1.2 Name, Role, Value: the question names the control and its state is exposed', async ({ page }) => {
  expect(await expanded(page, 'Can I change my order?')).toBe(false);
  expect(await expanded(page, 'How long does delivery take?')).toBe(true);

  await page.locator('#order-summary').click();
  expect(await expanded(page, 'Can I change my order?')).toBe(true);
});

// axe-core is a script, so this one check needs JavaScript on. The demo itself has none.
test.describe('axe', () => {
  test.use({ javaScriptEnabled: true });

  test('the demo has no script and no axe violations, closed or open', async ({ page }) => {
    await expect(page.locator('.auk-disclosure')).toHaveCount(3);
    await expect(page.locator('script')).toHaveCount(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    for (const summary of await page.locator('#order-summary, #returns-summary').all()) await summary.click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});

test('the disclosure spacing does not reach parts of a component inside an answer', async ({ page }) => {
  // Popover and dialog also name a part "body"; a descendant selector would repad it.
  await page.locator('#delivery [data-part="body"]').evaluate((body) => {
    body.insertAdjacentHTML('beforeend', '<div id="nested" data-part="body">nested</div>');
  });
  await expect(page.locator('#nested')).toHaveCSS('padding-bottom', '0px');
});

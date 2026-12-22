const { test, expect } = require('@playwright/test');

test.beforeEach(({ isMobile }) => {
  test.skip(!isMobile, 'The controls are only fixed on small screens');
});

test('chart and run controls share the first screen', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('#canvas-wrap')).toBeInViewport({ ratio: 1 });
  for (const id of ['run', 'pause', 'step', 'halt', 'reset']) {
    await expect(page.locator(`#btn-${id}`)).toBeInViewport({ ratio: 1 });
  }
});

test('the fixed controls do not cover the end of the page', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

  const bar = await page.locator('.button-row').boundingBox();
  const lastNote = await page.locator('#footer-note-secondary').boundingBox();
  expect(lastNote.y + lastNote.height).toBeLessThanOrEqual(bar.y);
});

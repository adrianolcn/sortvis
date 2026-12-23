const { test, expect } = require('@playwright/test');

test('shows the whole legend next to the chart on a laptop screen', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith('mobile'), 'the panel sits below the chart on phones');
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  // Fonts differ between machines, so the panel must also hold wider text.
  await page.addStyleTag({ content: '.desc { letter-spacing: 1.5px; }' });

  for (const locale of ['en', 'pt']) {
    await page.locator(`#lang-${locale}`).click();
    for (const algorithm of await page.locator('#algo-select option').evaluateAll((options) => options.map((o) => o.value))) {
      await page.locator('#algo-select').selectOption(algorithm);
      const hidden = await page.locator('.legend').evaluate((legend) =>
        legend.getBoundingClientRect().bottom - document.querySelector('#canvas-wrap').getBoundingClientRect().bottom);
      expect(hidden, `${algorithm} (${locale})`).toBeLessThanOrEqual(0);
    }
  }
});

test('never scrolls sideways', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang-pt').click();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

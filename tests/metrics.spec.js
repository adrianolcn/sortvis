const { test, expect } = require('@playwright/test');

async function setRange(page, selector, edge) {
  await page.locator(selector).evaluate((input, key) => {
    input.value = input[key];
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, edge);
}

test('each run starts its metrics from zero', async ({ page }) => {
  await page.goto('/');
  await setRange(page, '#size-range', 'min');
  await setRange(page, '#speed-range', 'max');
  await page.locator('#algo-select').selectOption('counting');

  await page.locator('#btn-run').click();
  await expect(page.locator('#run-state')).toHaveText('COMPLETE');
  // Counting sort always writes twice per element, whatever the input order.
  await expect(page.locator('#write-count')).toHaveText('24');

  await page.locator('#btn-run').click();
  await expect(page.locator('#run-state')).toHaveText('RUNNING');
  await expect(page.locator('#run-state')).toHaveText('COMPLETE');
  await expect(page.locator('#write-count')).toHaveText('24');
});

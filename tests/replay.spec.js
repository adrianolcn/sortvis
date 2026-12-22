const { test, expect } = require('@playwright/test');

const currentArray = (page) => page.evaluate(() => [...arr]);

async function prepare(page) {
  await page.goto('/');
  await page.evaluate(() => {
    refs.sizeRange.value = refs.sizeRange.min;
    refs.sizeRange.dispatchEvent(new Event('input'));
    refs.speedRange.value = refs.speedRange.max;
  });
}

test('restores the same data to compare another algorithm', async ({ page }) => {
  await prepare(page);
  const original = await currentArray(page);

  await page.locator('#algo-select').selectOption('insertion');
  await page.locator('#btn-run').click();
  await expect(page.locator('#btn-replay')).toBeDisabled();
  await expect(page.locator('#run-state')).toHaveText('COMPLETE');

  await page.locator('#algo-select').selectOption('merge');
  await page.locator('#btn-replay').click();

  expect(await currentArray(page)).toEqual(original);
  await expect(page.locator('#run-state')).toHaveText('IDLE');
  await expect(page.locator('#write-count')).toHaveText('0');
  await expect(page.locator('#algo-select')).toHaveValue('merge');
});

test('recovers values lost when a sort is halted midway', async ({ page }) => {
  await prepare(page);
  await page.locator('#order-select').selectOption('reversed');
  const original = await currentArray(page);

  await page.locator('#algo-select').selectOption('insertion');
  await page.locator('#btn-run').click();
  await page.waitForFunction(() => writes >= 3);
  await page.locator('#btn-halt').click();
  await expect(page.locator('#run-state')).toHaveText('HALTED');

  await page.locator('body').press('d');

  expect(await currentArray(page)).toEqual(original);
});

const { test, expect } = require('@playwright/test');

async function setRange(page, selector, edge) {
  await page.locator(selector).evaluate((input, key) => {
    input.value = input[key];
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, edge);
}

async function openRace(page, algorithm, rival) {
  await page.goto('/');
  await setRange(page, '#size-range', 'min');
  await setRange(page, '#speed-range', 'max');
  await page.locator('#algo-select').selectOption(algorithm);
  await page.locator('#rival-select').selectOption(rival);
}

const row = (page, name) => page.locator('#race-rows tr').filter({ has: page.getByRole('rowheader', { name, exact: true }) }).locator('td');

test('both contestants sort the same data, with the same counts as a run alone', async ({ page }) => {
  await openRace(page, 'merge', 'bubble');
  await page.locator('#btn-run').click();
  await expect(page.locator('#run-state')).toHaveText('COMPLETE');

  expect(await page.evaluate(() => lanes.map((lane) => lane.arr))).toEqual(
    Array(2).fill(Array.from({ length: 12 }, (_, index) => index + 1)));
  const counts = {};
  for (const name of ['Comparisons', 'Swaps', 'Reads', 'Writes']) counts[name] = await row(page, name).allTextContents();

  await page.locator('#rival-select').selectOption('');
  for (const [lane, algorithm] of ['merge', 'bubble'].entries()) {
    await page.locator('#algo-select').selectOption(algorithm);
    await page.locator('#btn-replay').click();
    await page.locator('#btn-run').click();
    await expect(page.locator('#run-state')).toHaveText('COMPLETE');
    await expect(page.locator('#cmp-count')).toHaveText(counts.Comparisons[lane]);
    await expect(page.locator('#swp-count')).toHaveText(counts.Swaps[lane]);
    await expect(page.locator('#read-count')).toHaveText(counts.Reads[lane]);
    await expect(page.locator('#write-count')).toHaveText(counts.Writes[lane]);
  }
});

test('every algorithm can race and ends sorted', async ({ page }) => {
  await page.goto('/');
  const unsorted = await page.evaluate(async () => {
    const failures = [];
    for (const order of ['random', 'reversed', 'few-unique']) {
      initialArr = buildDataset(order);
      const expected = [...initialArr].sort((a, b) => a - b).join();
      for (const key of Object.keys(ALGOS)) {
        const lane = await recordLane(key);
        while (lane.step < lane.frames.length) advanceLane(lane);
        if (lane.arr.join() !== expected) failures.push(`${key} (${order})`);
      }
    }
    return failures;
  });
  expect(unsorted).toEqual([]);
});

test('announces the winner in both languages', async ({ page }) => {
  await openRace(page, 'bubble', 'insertion');
  await page.locator('#order-select').selectOption('reversed');
  await page.locator('#lang-pt').click();
  await expect(page.locator('#race-result')).toHaveText('Quem chega ao fim com menos passos?');

  await page.locator('#btn-run').click();
  await expect(page.locator('#run-state')).toHaveText('CONCLUÍDO');
  await expect(page.locator('#race-result')).toHaveText(/^Ordenação Bolha venceu com 132 passos\. Ordenação Inserção precisou de 154 \(1,2 vezes esse total\)\.$/);
  await expect(page.locator('.race-head.is-winner')).toHaveCount(1);

  await page.locator('#lang-en').click();
  await expect(page.locator('#race-result')).toHaveText(/^Bubble Sort won in 132 steps\./);
});

test('step mode advances each contestant once', async ({ page }) => {
  await openRace(page, 'quick', 'heap');
  await page.locator('#btn-step').click();
  await expect(row(page, 'Steps')).toHaveText(['1', '1']);
  await page.locator('#btn-step').click();
  await expect(row(page, 'Steps')).toHaveText(['2', '2']);
  await page.locator('#btn-halt').click();
  await expect(page.locator('#run-state')).toHaveText('HALTED');
});

test('choosing the rival as the main algorithm swaps them', async ({ page }) => {
  await openRace(page, 'quick', 'heap');
  await page.locator('#algo-select').selectOption('heap');
  await expect(page.locator('#rival-select')).toHaveValue('quick');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

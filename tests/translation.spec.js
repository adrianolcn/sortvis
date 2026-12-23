const { test, expect } = require('@playwright/test');

const cases = [
  { algorithm: 'counting', phase: /^CONTAR FREQUENCIAS$/, action: /^CONTAR VALOR \d+$/ },
  { algorithm: 'radix', phase: /^CONTAR DIGITO x1$/, action: /^LER \d+ -> DIGITO \d$/ },
];

for (const { algorithm, phase, action } of cases) {
  test(`${algorithm} sort reports its steps in Portuguese`, async ({ page }) => {
    await page.goto('/');
    await page.locator('#lang-pt').click();
    await page.locator('#algo-select').selectOption(algorithm);

    await page.locator('#btn-step').click();

    await expect(page.locator('#phase-label')).toHaveText(phase);
    await expect(page.locator('#action-label')).toHaveText(action);
  });
}

test('every phase announced by an algorithm has a Portuguese translation', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang-pt').click();

  const untranslated = await page.evaluate(() => {
    const source = Object.values(ALGOS).concat(mergeRanges, partition, heapify, countingByDigit).join('\\n');
    const literals = [...source.matchAll(/'([A-Z][A-Z -]+)'/g)].map((match) => match[1]);
    return [...new Set(literals)].filter((phrase) => localizePhrase(phrase) === phrase);
  });

  expect(untranslated).toEqual([]);
});

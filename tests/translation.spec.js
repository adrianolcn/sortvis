const { test, expect } = require('@playwright/test');

const cases = [
  { algorithm: 'counting', phase: /^CONTAR FREQUÊNCIAS$/, action: /^CONTAR VALOR \d+$/ },
  { algorithm: 'radix', phase: /^CONTAR DÍGITO x1$/, action: /^LER \d+ -> DÍGITO \d$/ },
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

test('the Portuguese interface uses accents', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang-pt').click();

  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('#info-name')).toHaveText('ORDENAÇÃO BOLHA');
  await expect(page.locator('#action-label')).toHaveText('PRONTO PARA ORDENAÇÃO BOLHA');
  await expect(page.locator('#app')).not.toContainText(/\b(ordenacao|posicao|execucao|nao|espaco)\b/i);
});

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

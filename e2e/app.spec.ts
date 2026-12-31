import { expect, test } from '@playwright/test';

test.describe('TradeShield AI core flow', () => {
  test('demo trade, save receipt, journal, CSV import, limit warning, theme switch', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Risk & Behaviour Check/i })).toBeVisible();

    // 1. Try demo trade
    await page.getByRole('button', { name: /Try a demo trade/i }).click();
    await expect(page.getByText('₹590.00')).toBeVisible();
    await expect(page.getByText('₹910.00')).toBeVisible();

    // 2. Save receipt
    await page.getByRole('button', { name: /Save receipt/i }).click();
    await expect(page.getByText(/Saved receipt for BUY USD\/INR/i)).toBeVisible();

    // 3. Trigger FOMO warning right after saving
    await page.getByRole('button', { name: 'FOMO' }).click();
    await expect(page.getByText(/Possible FOMO indicator/i)).toBeVisible();

    // 4. Navigate to Journal and verify receipt + load sample CSV
    await page.getByRole('button', { name: 'Journal' }).first().click();
    await expect(page.getByRole('heading', { name: 'Trading Journal' })).toBeVisible();
    await expect(page.getByText('BUY USD/INR').first()).toBeVisible();
    await page.getByRole('button', { name: /Load sample CSV/i }).click();
    await expect(page.getByText(/Imported 3 sample historical trade/i)).toBeVisible();

    // 5. Insights & Learn render
    await page.getByRole('button', { name: 'Insights' }).first().click();
    await expect(page.getByRole('heading', { name: 'Insights' })).toBeVisible();

    await page.getByRole('button', { name: 'Learn' }).first().click();
    await expect(page.getByRole('heading', { name: 'Learn' })).toBeVisible();
    await expect(page.getByText(/unauthorised forex platforms/i)).toBeVisible();

    // 6. Theme switch in Settings
    await page.getByRole('button', { name: 'Settings' }).first().click();
    await page.getByRole('button', { name: 'Dark', exact: true }).click();
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('dark');

    expect(consoleErrors).toEqual([]);
  });
});

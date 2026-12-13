import { test, expect } from '@playwright/test';

test.describe('CSV Data Upload Pipeline', () => {
  test('renders upload page with sample template download', async ({ page }) => {
    await page.goto('/data/upload');
    await expect(page.getByText('CSV Data Upload & Validation')).toBeVisible();
    await expect(page.getByRole('button', { name: /Download Sample CSV Template/i })).toBeVisible();
  });
});

import { test, expect } from '@playwright/test';

test.describe('Command Palette & Shortcuts', () => {
  test('opens command palette via Ctrl+K', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    await expect(page.getByPlaceholder('Search students, pages, or actions...')).toBeVisible();
  });
});

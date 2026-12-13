import { test, expect } from '@playwright/test';

test.describe('Role-Based Access Control (RBAC)', () => {
  test('unauthenticated user is redirected from /dashboard to /login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('unauthenticated user is redirected from admin route /team-management to /login', async ({ page }) => {
    await page.goto('/team-management');
    await expect(page).toHaveURL(/\/login/);
  });

  test('unauthenticated user is redirected from /model-performance to /login', async ({ page }) => {
    await page.goto('/model-performance');
    await expect(page).toHaveURL(/\/login/);
  });
});

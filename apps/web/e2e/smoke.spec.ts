import { test, expect } from '@playwright/test';

test.describe('Instance Web Smoke Tests', () => {
  test('renders login page with email input and authentication controls', async ({ page }) => {
    await page.goto('/login');

    // Verify page URL and essential form elements
    await expect(page).toHaveURL(/.*\/login/);
    const emailInput = page.locator('#email');
    await expect(emailInput).toBeVisible();
    await expect(page.getByText('Continue with Google')).toBeVisible();
  });

  test('redirects unauthenticated access from /dashboard to /login', async ({ page }) => {
    await page.goto('/dashboard');

    // Unauthenticated user should be redirected to /login
    await expect(page).toHaveURL(/.*\/login/);
    await expect(page.locator('#email')).toBeVisible();
  });

  test('renders signup page with email input', async ({ page }) => {
    await page.goto('/signup');

    await expect(page).toHaveURL(/.*\/signup/);
    await expect(page.locator('#email')).toBeVisible();
  });

  test('redirects unauthenticated access from /setup to /login', async ({ page }) => {
    await page.goto('/setup');

    await expect(page).toHaveURL(/.*\/login/);
  });
});

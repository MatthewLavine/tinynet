import { test, expect } from '@playwright/test';

test('renders without runtime or console errors', async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // Avoid failing on external assets in offline/CI environments
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1:4173')) {
      return route.continue();
    }
    return route.fulfill({ status: 204, body: '' });
  });

  await page.goto('/');
  await expect(page).toHaveTitle(/tinynet/i);
  const root = page.locator('#root');
  await expect(root).not.toBeEmpty();

  expect(pageErrors, `pageerror(s): ${pageErrors.join('; ')}`).toEqual([]);
  expect(consoleErrors, `console.error(s): ${consoleErrors.join('; ')}`).toEqual([]);
});

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // CI has no database: mock the API
  await page.route('**/api/v2/posts', (route) => route.fulfill({ json: [] }));
  await page.route('**/api/v2/petition', (route) => route.fulfill({ json: { count: 7 } }));
});

for (const path of ['/', '/reels', '/streak', '/dossier/match-01']) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('shows the petition count and protects signing', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('7 signatures')).toBeVisible();
  await page.getByRole('button', { name: 'Sign petition' }).click();
  await expect(page.getByRole('status')).toHaveText('Please sign in first');
});
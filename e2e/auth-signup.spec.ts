import { expect, test } from '@playwright/test';

test('signed-out visitor opening "/" is redirected to "/sign-up"', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
});

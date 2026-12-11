import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('visitor submitting the sign-up form while sign-ups are closed sees a closed error and is not signed in', async ({
  page,
}) => {
  const email = `runner-${randomUUID()}@example.com`;

  await page.goto('/sign-up');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByRole('alert')).toHaveText('Sign-ups are currently closed.');
  await expect(page).toHaveURL(/\/sign-up$/);

  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-up$/);
});

import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('signed-out visitor opening "/" is redirected to "/sign-up"', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
});

test('visitor submits sign-up form with a new email and password, is signed in, and lands on the home page', async ({
  page,
}) => {
  const email = `runner-${randomUUID()}@example.com`;

  await page.goto('/sign-up');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Welcome to VECTA Train' })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Welcome to VECTA Train' })).toBeVisible();
});

test('visitor submitting an already-registered email sees an email-in-use error and stays on "/sign-up"', async ({
  page,
  browser,
}) => {
  const email = `runner-${randomUUID()}@example.com`;

  await page.goto('/sign-up');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/$/);

  const secondContext = await browser.newContext();
  const secondPage = await secondContext.newPage();

  await secondPage.goto('/sign-up');
  await secondPage.getByLabel('Email').fill(email);
  await secondPage.getByLabel('Password').fill('another-password');
  await secondPage.getByRole('button', { name: 'Create account' }).click();

  await expect(secondPage.getByRole('alert')).toHaveText('This email is already in use.');
  await expect(secondPage).toHaveURL(/\/sign-up$/);

  await secondContext.close();
});

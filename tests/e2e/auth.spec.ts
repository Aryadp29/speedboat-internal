import { randomInt } from 'node:crypto';

import { expect, test, type Page } from '@playwright/test';

function isolatedClientIp(): string {
  return `10.${randomInt(0, 256)}.${randomInt(0, 256)}.${randomInt(1, 255)}`;
}

async function openLogin(page: Page): Promise<void> {
  // Keep rate-limit buckets isolated between tests and repeated local runs.
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': isolatedClientIp() });
  await page.goto('/login');
}

async function login(page: Page, username: string, password: string): Promise<void> {
  await openLogin(page);
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
}

test('menolak username atau password yang salah', async ({ page }) => {
  await login(page, 'owner1', 'password-salah');

  await expect(page.getByText('Username atau password salah.', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test('owner masuk ke dasbor owner dan dapat keluar', async ({ page }) => {
  await login(page, 'owner1', 'owner123');

  await expect(page).toHaveURL(/\/owner$/);
  await expect(page.getByRole('heading', { name: /Selamat datang, Pemilik Satu/ })).toBeVisible();

  await page.getByRole('button', { name: 'Keluar', exact: true }).click();

  await expect(page).toHaveURL(/\/login$/);
});

test('sopir masuk ke area sopir dan tidak dapat membuka area owner', async ({ page }) => {
  await login(page, 'sopir1', 'sopir123');

  await expect(page).toHaveURL(/\/sopir$/);
  await expect(page.getByRole('heading', { name: /Halo, Sopir Satu/ })).toBeVisible();

  await page.goto('/owner');
  await expect(page).toHaveURL(/\/sopir$/);

  await page.goto('/owner/users');
  await expect(page).toHaveURL(/\/sopir$/);

  await page.getByRole('button', { name: 'Keluar', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test('ABK masuk ke area ABK', async ({ page }) => {
  await login(page, 'abk1', 'abk123');

  await expect(page).toHaveURL(/\/abk$/);
  await expect(page.getByRole('heading', { name: /Halo, ABK Satu/ })).toBeVisible();
});

test('pengunjung tanpa sesi tidak dapat membuka halaman terlindungi', async ({ page }) => {
  await page.goto('/owner');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText('Masuk ke akun', { exact: true })).toBeVisible();

  await page.goto('/abk');

  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/owner/vessels');

  await expect(page).toHaveURL(/\/login$/);
});

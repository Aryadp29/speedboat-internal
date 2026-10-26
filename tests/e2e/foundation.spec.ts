import { expect, test } from '@playwright/test';

test('menampilkan halaman fondasi tanpa overflow horizontal', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByText('Sistem Manajemen Internal Speedboat', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Fase 0 — Fondasi', { exact: true })).toBeVisible();
  await expect(page.getByText(/bukan platform e-tiket/i)).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

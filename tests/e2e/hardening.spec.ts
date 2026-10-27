import { expect, test, type Page } from '@playwright/test';

async function login(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Username').fill('owner1');
  await page.getByLabel('Password').fill('owner123');
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await expect(page).toHaveURL(/\/owner$/);
}

test('halaman publik mengirim header keamanan dan CSP ber-nonce', async ({ page }) => {
  const response = await page.request.get('/login');

  expect(response.status()).toBe(200);

  const headers = response.headers();
  const csp = headers['content-security-policy'] ?? '';

  expect(csp).toContain('default-src');
  expect(csp).toContain('nonce-');
  expect(csp).toContain("'strict-dynamic'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['permissions-policy']).toContain('camera=()');
  expect(headers['cross-origin-opener-policy']).toBe('same-origin');
  expect(headers['x-powered-by']).toBeUndefined();
});

test('nonce CSP berbeda pada setiap permintaan', async ({ page }) => {
  const first = await page.request.get('/login');
  const second = await page.request.get('/login');

  const firstPolicy = first.headers()['content-security-policy'] ?? '';
  const secondPolicy = second.headers()['content-security-policy'] ?? '';

  expect(firstPolicy).not.toBe(secondPolicy);
});

test('health check melaporkan status database', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ status: 'ok', database: 'ok' });
  expect(response.headers()['cache-control']).toBe('no-store');
});

test('halaman staf tidak disimpan oleh cache', async ({ page }) => {
  await login(page);

  const response = await page.request.get('/owner');

  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toContain('no-store');
});

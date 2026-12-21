/**
 * TripMate AI — Playwright E2E Hardening Smoke Spec (E2)
 * Usage (requires Playwright installed in CI or locally):
 *   npx playwright test e2e/auth-hardening.spec.mjs
 *
 * Set E2E_BASE_URL (default: http://localhost:3000) before running against a live stack.
 */
import { test, expect } from '@playwright/test';

const BASE = process.env.E2E_BASE_URL || 'http://localhost:3000';

test.describe('Hardening smoke flows', () => {
  test('Public legal pages render disclaimer banners', async ({ page }) => {
    await page.goto(`${BASE}/privacy`);
    await expect(page.getByRole('heading', { name: 'Chính sách bảo mật' })).toBeVisible();
    await expect(page.getByText(/không phải tư vấn pháp lý/i)).toBeVisible();

    await page.goto(`${BASE}/terms`);
    await expect(page.getByRole('heading', { name: 'Điều khoản sử dụng' })).toBeVisible();
    await expect(page.getByText(/không phải tư vấn pháp lý/i)).toBeVisible();
  });

  test('Register page enforces 10-character password policy client-side', async ({ page }) => {
    await page.goto(`${BASE}/register`);
    await page.getByLabel('Họ và tên').fill('E2E Traveler');
    await page.getByLabel('Địa chỉ email').fill('e2e-policy@example.com');
    await page.getByLabel('Mật khẩu', { exact: true }).fill('short123');
    await page.getByLabel('Xác nhận mật khẩu').fill('short123');
    await page.getByRole('button', { name: /Đăng ký tài khoản/i }).click();
    await expect(page.getByRole('alert')).toContainText('ít nhất 10 ký tự');
  });

  test('Verify email page handles missing token cleanly', async ({ page }) => {
    await page.goto(`${BASE}/verify-email`);
    await expect(page.getByRole('heading', { name: 'Xác minh email' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Gửi lại email xác minh/i })).toBeVisible();
  });
});

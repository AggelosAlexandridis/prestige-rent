import { test } from '@playwright/test';

test.describe('generic', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5177/');
  });

  test('test', async ({ page }) => {
    await page.locator('img').nth(4).click();
    await page.getByText('Available').first().click();
  });
});

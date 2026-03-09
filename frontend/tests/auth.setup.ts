import { test as setup } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

//@ts-ignore
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const authFile = path.join(__dirname, '../playwright-report/.auth/storage.json');

setup('auth', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await page
    .locator('div')
    .filter({ hasText: /^Email or Username$/ })
    .first()
    .click();
  await page.getByRole('textbox').first().fill('Aggelos');
  await page
    .locator('div')
    .filter({ hasText: /^Password$/ })
    .first()
    .click();
  await page.locator('input[type="password"]').fill('qwerqwerqwer');
  await page.getByText('Submit').click();
  page.on('requestfailed', request => {
    console.error('Request failed:', request.url(), request.failure()?.errorText);
  });
  await page.waitForURL('**/', { timeout: 20000 });
  await page.context().storageState({ path: authFile });
});

import { test } from '@playwright/test';

test.describe('createUser', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/');
  });

  test('createUser', async ({ page }) => {
    const id = new Date().getTime();
    await page.getByLabel('settings').click();
    await page.getByText('Users').click();
    await page.getByLabel('addButton').click();
    await page.getByRole('textbox').first().click();
    await page.getByRole('textbox').first().fill('Test');
    await page
      .locator('div')
      .filter({ hasText: /^First Name$/ })
      .first()
      .click();
    await page
      .getByRole('textbox')
      .nth(1)
      .fill('Test' + id);
    await page
      .locator('div')
      .filter({ hasText: /^Username \*$/ })
      .first()
      .click();
    await page
      .locator('div')
      .filter({ hasText: /^Age \*$/ })
      .first()
      .click();
    await page.getByRole('textbox').nth(2).fill('23');
    await page
      .locator('div')
      .filter({ hasText: /^Role$/ })
      .nth(1)
      .click();
    await page.getByText('Client').click();
    await page
      .locator('div')
      .filter({ hasText: /^Email \*$/ })
      .first()
      .click();
    await page.getByRole('textbox').nth(3).fill(`testemail${id}@test.com`);
    await page
      .locator('div')
      .filter({ hasText: /^Last Name$/ })
      .first()
      .click();
    await page
      .getByRole('textbox')
      .nth(4)
      .fill('testlastname' + id);
    await page
      .locator('div')
      .filter({ hasText: /^License ID$/ })
      .first()
      .click();
    await page.getByRole('textbox').nth(5).fill('123456789');
    await page
      .locator('div')
      .filter({ hasText: /^Save$/ })
      .nth(1)
      .click();
  });
});

import { test } from '@playwright/test';

test.describe('createCar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/');
  });

  test('createCar', async ({ page }) => {
    await page.getByLabel('settings').click();
    await page.getByText('Cars').click();
    await page.getByLabel('addButton').click();
    await page
      .locator('div')
      .filter({ hasText: /^Brand$/ })
      .first()
      .click();
    await page.getByRole('textbox').first().fill('Mercedes');
    await page
      .locator('div')
      .filter({ hasText: /^Model$/ })
      .first()
      .click();
    await page.getByRole('textbox').nth(1).fill('Cla 200');
    await page
      .locator('div')
      .filter({ hasText: /^Year$/ })
      .first()
      .click();
    await page.getByRole('textbox').nth(2).fill('2020');
    await page
      .locator('div')
      .filter({ hasText: /^Hourly Price$/ })
      .first()
      .click();
    await page.getByRole('textbox').nth(3).fill('22');
    await page
      .locator('div')
      .filter({ hasText: /^Millage$/ })
      .first()
      .click();
    await page.getByRole('textbox').nth(4).fill('60000');
    await page
      .locator('div')
      .filter({ hasText: /^Horsepower$/ })
      .first()
      .click();
    await page.getByRole('textbox').nth(5).fill('145');
    await page
      .locator('div')
      .filter({ hasText: /^Aspiration$/ })
      .nth(1)
      .click();
    await page.getByText('Turbocharged').click();
    await page
      .locator('div')
      .filter({ hasText: /^Displacement \(L\)$/ })
      .first()
      .click();
    await page.locator('div:nth-child(8) > .css-view-g5y9jx > .css-textinput-11aywtz').fill('1.6');
    await page
      .locator('div')
      .filter({ hasText: /^Color$/ })
      .nth(1)
      .click();
    await page.getByText('Black').click();
    await page
      .locator('div')
      .filter({ hasText: /^Categories$/ })
      .nth(1)
      .click();
    await page.getByText('Sedan').click();
    await page
      .locator('div')
      .filter({ hasText: /^License Plate$/ })
      .first()
      .click();
    await page
      .locator('div:nth-child(2) > div:nth-child(6) > .css-view-g5y9jx > .css-textinput-11aywtz')
      .fill('123456');
    await page
      .locator('div')
      .filter({ hasText: /^Fuel Type$/ })
      .nth(1)
      .click();
    await page.getByText('Benzin').click();
    await page
      .locator('div')
      .filter({ hasText: /^License Plate$/ })
      .first()
      .click();
    await page
      .locator('div')
      .filter({ hasText: /^Seats$/ })
      .first()
      .click();
    await page
      .locator('div')
      .filter({ hasText: /^Transmission$/ })
      .nth(1)
      .click();
    await page.getByText('Automatic').click();
    await page
      .locator('div')
      .filter({ hasText: /^Drivetrain$/ })
      .nth(1)
      .click();
    await page.getByText('FWD').click();
    await page.getByText('Save').click();
  });
});

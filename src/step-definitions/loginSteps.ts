import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorldImpl } from '../support/custom-world';

Given('the user navigates to the OrangeHRM login page', async function (this: CustomWorldImpl) {
  await this.loginPage.navigate();
});

When('the user logs in with standard credentials', async function (this: CustomWorldImpl) {
  await this.loginPage.loginWithEnvCredentials();
});

When('the user logs in with valid environment credentials', async function (this: CustomWorldImpl) {
  await this.loginPage.loginWithEnvCredentials();
});

When(
  'the user enters username {string} and password {string}',
  async function (this: CustomWorldImpl, username: string, password: string) {
    await this.loginPage.fillCredentials(username, password);
  }
);

When('clicks the login button', async function (this: CustomWorldImpl) {
  await this.loginPage.clickLoginButton();
});

Then('the user should see the dashboard page', async function (this: CustomWorldImpl) {
  const isVisible: boolean = await this.loginPage.isDashboardVisible();
  expect(isVisible).toBe(true);
});

Then(
  'an error message {string} should be displayed',
  async function (this: CustomWorldImpl, expectedMessage: string) {
    const actualMessage: string = await this.loginPage.getErrorMessage();
    expect(actualMessage).toBe(expectedMessage);
  }
);

Then(
  'validation messages for required fields should be displayed',
  async function (this: CustomWorldImpl) {
    const hasErrors: boolean = await this.loginPage.hasRequiredFieldValidationErrors();
    expect(hasErrors).toBe(true);
  }
);

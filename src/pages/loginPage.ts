import { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';
import { envConfig } from '../config/env.config';

/**
 * OrangeHRM LoginPage object encapsulating Playwright locators, page interactions,
 * and environment-based configuration.
 */
export class LoginPage extends BasePage {
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly forgotPasswordLink: Locator;
  private readonly errorMessage: Locator;
  private readonly dashboardHeader: Locator;
  private readonly fieldValidationErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = this.page.getByPlaceholder('cvcvcxvcx');
    this.passwordInput = this.page.getByPlaceholder('Password');
    this.loginButton = this.page.getByRole('button', { name: 'Login' });
    this.forgotPasswordLink = this.page.locator('.orangehrm-login-forgot-header');
    this.errorMessage = this.page.locator('.oxd-alert-content-text');
    this.dashboardHeader = this.page.getByRole('heading', { name: 'Dashboard' });
    this.fieldValidationErrors = this.page.locator('.oxd-input-field-error-message');
  }

  /**
   * Navigates to the login page using the BASE_URL from envConfig.
   */
  async navigate(): Promise<void> {
    const fullLoginUrl = envConfig.baseUrl.endsWith('/web/index.php/auth/login')
      ? envConfig.baseUrl
      : `${envConfig.baseUrl.replace(/\/$/, '')}/web/index.php/auth/login`;
    await this.navigateTo(fullLoginUrl);
  }

  /**
   * Fills username and password fields without submitting.
   */
  async fillCredentials(username: string, password: string): Promise<void> {
    if (username) {
      await this.fill(this.usernameInput, username);
    }
    if (password) {
      await this.fill(this.passwordInput, password);
    }
  }

  /**
   * Performs login using environment credentials (TEST_USERNAME & TEST_PASSWORD).
   */
  async loginWithEnvCredentials(): Promise<void> {
    await this.login(envConfig.username, envConfig.password);
  }

  /**
   * Performs login with custom/parameterized credentials (fill + click).
   */
  async login(username: string, password: string): Promise<void> {
    await this.fillCredentials(username, password);
    await this.clickLoginButton();
  }

  /**
   * Clicks the login button explicitly.
   */
  async clickLoginButton(): Promise<void> {
    await this.click(this.loginButton);
  }

  /**
   * Gets error message text on failed login.
   */
  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }

  /**
   * Checks if Dashboard header is visible, waiting for page navigation.
   */
  async isDashboardVisible(): Promise<boolean> {
    await this.waitForElement(this.dashboardHeader, 'visible');
    return await this.isVisible(this.dashboardHeader);
  }

  /**
   * Checks if required field validation errors are displayed.
   */
  async hasRequiredFieldValidationErrors(): Promise<boolean> {
    await this.waitForElement(this.fieldValidationErrors.first(), 'visible');
    const count = await this.fieldValidationErrors.count();
    return count > 0;
  }
}

import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { BrowserContext, Page } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';

/**
 * Custom World interface defining scenario context variables.
 */
export interface CustomWorld extends World {
  context?: BrowserContext;
  page?: Page;
  consoleLogs?: string[];
  loginPage: LoginPage;
}

/**
 * CustomWorldImpl class extending Cucumber World.
 * Ensures isolated Playwright Page and BrowserContext instances per scenario context.
 */
export class CustomWorldImpl extends World implements CustomWorld {
  context?: BrowserContext;
  page?: Page;
  consoleLogs?: string[];
  private _loginPage?: LoginPage;

  constructor(options: IWorldOptions) {
    super(options);
    this.consoleLogs = [];
  }

  /**
   * Lazily instantiates and returns the scenario-bound LoginPage instance.
   * Guarantees strict thread isolation for parallel test runs.
   */
  get loginPage(): LoginPage {
    if (!this.page) {
      throw new Error('Playwright Page is not initialized in CustomWorld');
    }
    if (!this._loginPage) {
      this._loginPage = new LoginPage(this.page);
    }
    return this._loginPage;
  }
}

// Register CustomWorldImpl as the default Cucumber World constructor
setWorldConstructor(CustomWorldImpl);

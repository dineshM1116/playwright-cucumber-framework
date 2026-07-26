import { Page, Locator } from '@playwright/test';

/**
 * Abstract BasePage class providing foundational interaction methods
 * with built-in explicit waiting strategies.
 */
export abstract class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigates to the specified URL or relative path.
   */
  async navigateTo(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  }

  /**
   * Clicks on an element identified by Locator or CSS/XPath string after ensuring visibility.
   */
  async click(target: string | Locator): Promise<void> {
    const locator: Locator = typeof target === 'string' ? this.page.locator(target) : target;
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  /**
   * Fills an input field identified by Locator or CSS/XPath string after ensuring visibility.
   */
  async fill(target: string | Locator, text: string): Promise<void> {
    const locator: Locator = typeof target === 'string' ? this.page.locator(target) : target;
    await locator.waitFor({ state: 'visible' });
    await locator.fill(text);
  }

  /**
   * Retrieves trimmed text content of an element.
   */
  async getText(target: string | Locator): Promise<string> {
    const locator: Locator = typeof target === 'string' ? this.page.locator(target) : target;
    await locator.waitFor({ state: 'visible' });
    const content: string | null = await locator.textContent();
    return content ? content.trim() : '';
  }

  /**
   * Checks if an element is currently visible on the DOM.
   */
  async isVisible(target: string | Locator): Promise<boolean> {
    const locator: Locator = typeof target === 'string' ? this.page.locator(target) : target;
    try {
      return await locator.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Explicitly waits for an element to reach a specific state.
   */
  async waitForElement(
    target: string | Locator,
    state: 'attached' | 'detached' | 'visible' | 'hidden' = 'visible'
  ): Promise<void> {
    const locator: Locator = typeof target === 'string' ? this.page.locator(target) : target;
    await locator.waitFor({ state });
  }
}

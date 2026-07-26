import { Page } from '@playwright/test';
import { ITestCaseHookParameter } from '@cucumber/cucumber';

export interface FailureContext {
  scenarioName: string;
  errorMessage: string;
  errorStack: string;
  consoleLogs: string[];
  htmlSnapshot: string;
}

/**
 * Collects execution failure details including error message, stack trace,
 * browser console logs, and a token-optimized, high-signal HTML snapshot of the body element.
 */
export async function collectFailureData(
  page: Page | undefined,
  scenario: ITestCaseHookParameter,
  consoleLogs: string[] = []
): Promise<FailureContext> {
  const scenarioName = scenario.pickle.name;
  const errorMessage = scenario.result?.message || 'Unknown Scenario Execution Failure';
  const rawException = scenario.result?.exception;
  const errorStack =
    rawException && typeof rawException === 'object' && 'stack' in rawException
      ? String((rawException as { stack?: string }).stack)
      : errorMessage;

  let htmlSnapshot = 'Page instance was unavailable at scenario failure.';

  if (page && !page.isClosed()) {
    try {
      const fullHtml = await page.evaluate(() => document.body.innerHTML);

      // Intelligent DOM sanitization: strip noise (scripts, styles, SVGs, base64 images, iframes)
      // while keeping structural forms, inputs, alert messages, and buttons intact for AI analysis.
      const cleanedHtml = fullHtml
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
        .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/data:image\/[a-zA-Z]+;base64,[^"']+/gi, '[BASE64_IMAGE]')
        .replace(/\s*style="[^"]*"/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

      // Token footprint optimization: reduced truncation limit from 2000 to 1000 characters
      htmlSnapshot = cleanedHtml.substring(0, 1000);
    } catch (err: unknown) {
      const errorDetails = err instanceof Error ? err.message : String(err);
      htmlSnapshot = `Failed to capture HTML snapshot: ${errorDetails}`;
    }
  }

  return {
    scenarioName,
    errorMessage,
    errorStack,
    consoleLogs,
    htmlSnapshot,
  };
}

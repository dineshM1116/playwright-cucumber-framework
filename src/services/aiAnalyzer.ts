/* eslint-disable no-console */
import { GoogleGenAI } from '@google/genai';
import { envConfig } from '../config/env.config';
import { FailureContext } from '../utils/failureCollector';

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service to analyze test failure details using Google Gen AI SDK (@google/genai).
 * Classifies failure into: [App Bug | Locator Issue | Timing Issue | Infra Error]
 * with automatic exponential backoff retries for 429 Rate-Limit errors (RESOURCE_EXHAUSTED).
 */
export async function analyzeTestFailure(failureContext: FailureContext): Promise<string | null> {
  const apiKey = envConfig.geminiApiKey;

  if (!apiKey || apiKey.startsWith('YOUR_') || apiKey.includes('PLACEHOLDER')) {
    console.warn(
      '⚠️ [AI Analyzer Warning] GEMINI_API_KEY is not set or is using a placeholder. Skipping AI failure analysis.'
    );
    return null;
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

  const systemInstruction = `You are a Senior QA Automation Architect and Root Cause Analysis expert.
Analyze test failure data from Playwright + Cucumber BDD + TypeScript execution and produce concise, structured Markdown analysis.

Required Classification Categories:
- App Bug: Application defect, invalid error response, broken server functionality.
- Locator Issue: Element not found, selector mismatch, DOM dynamic change.
- Timing Issue: Element timeout, state wait mismatch, slow network/rendering.
- Infra Error: Network error, browser crash, environment unreachable.

Output Format:
### 🤖 AI Self-Analysis Failure Report

- **Scenario**: <Scenario Name>
- **Classification**: **[App Bug | Locator Issue | Timing Issue | Infra Error]**

#### 🔍 Root Cause Summary
<Concise explanation of what failed and why>

#### 💡 Suggested Fix
<Actionable step-by-step code or configuration fix>`;

  const prompt = `Analyze the following Playwright test failure context:

- **Scenario Name**: ${failureContext.scenarioName}
- **Error Stack Trace**:
\`\`\`text
${failureContext.errorStack}
\`\`\`
- **Captured Console Logs**:
\`\`\`text
${failureContext.consoleLogs.join('\n') || 'No console errors captured.'}
\`\`\`
- **DOM Body Snapshot (Truncated)**:
\`\`\`html
${failureContext.htmlSnapshot}
\`\`\``;

  const maxRetries = 2;
  const retryDelayMs = 12000; // 12-second pause respecting Google AI Studio free tier quota window

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.2,
        },
      });

      return response.text || null;
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : String(error);
      const isRateLimit =
        errMessage.includes('429') ||
        errMessage.includes('RESOURCE_EXHAUSTED') ||
        errMessage.includes('Quota exceeded');

      if (isRateLimit && attempt < maxRetries) {
        console.warn(
          `⚠️ [AI Analyzer] Gemini rate limit hit (429). Retrying attempt ${attempt}/${maxRetries} in ${retryDelayMs / 1000}s...`
        );
        await sleep(retryDelayMs);
      } else {
        console.warn(`[AI Analyzer Warning] Failed to generate AI analysis: ${errMessage}`);
        return (
          `### 🤖 AI Self-Analysis Failure Report\n\n` +
          `- **Status**: **[AI Analysis Unavailable]**\n\n` +
          `⚠️ Rate limit reached (429 / Quota Exceeded). Check Allure screenshots, execution traces, and video recordings for details.`
        );
      }
    }
  }

  return (
    `### 🤖 AI Self-Analysis Failure Report\n\n` +
    `- **Status**: **[AI Analysis Unavailable]**\n\n` +
    `⚠️ Rate limit reached (429 / Quota Exceeded). Check Allure screenshots, execution traces, and video recordings for details.`
  );
}

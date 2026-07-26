/* eslint-disable no-console */
import {
  Before,
  After,
  BeforeAll,
  AfterAll,
  Status,
  setDefaultTimeout,
  ITestCaseHookParameter,
} from '@cucumber/cucumber';
import { Browser, chromium, firefox, webkit } from '@playwright/test';
import { CustomWorldImpl } from './custom-world';
import { envConfig } from '../config/env.config';
import { collectFailureData } from '../utils/failureCollector';
import { analyzeTestFailure } from '../services/aiAnalyzer';
import * as fs from 'fs';
import * as path from 'path';

// Global step execution timeout
setDefaultTimeout(60 * 1000);

let browser: Browser;

/**
 * BeforeAll Hook: Dynamically launches the browser engine based on environment configuration.
 */
BeforeAll(async function () {
  const browserType = envConfig.browser;
  const launchOptions = {
    headless: envConfig.headless,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  };

  switch (browserType) {
    case 'firefox':
      browser = await firefox.launch(launchOptions);
      break;
    case 'webkit':
      browser = await webkit.launch(launchOptions);
      break;
    case 'chromium':
    default:
      browser = await chromium.launch(launchOptions);
      break;
  }
});

/**
 * AfterAll Hook: Tears down global browser instance.
 */
AfterAll(async function () {
  if (browser) {
    await browser.close();
  }
});

/**
 * Before Hook: Creates BrowserContext & Page, and hooks console log collection.
 */
Before(async function (this: CustomWorldImpl) {
  this.context = await browser.newContext({
    recordVideo: {
      dir: 'videos/',
    },
    viewport: { width: 1280, height: 720 },
  });
  this.page = await this.context.newPage();
  this.consoleLogs = [];

  // Listen to browser console messages for failure context collection
  this.page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      this.consoleLogs?.push(`[${msg.type().toUpperCase()}] ${msg.text()}`);
    }
  });
});

/**
 * After Hook: Cleans up context and attaches screenshots, videos, and AI failure analysis to Allure on scenario failure.
 */
After(async function (this: CustomWorldImpl, scenario: ITestCaseHookParameter) {
  const scenarioName: string = scenario.pickle.name.replace(/[^a-zA-Z0-9]/g, '_');

  if (scenario.result?.status === Status.FAILED && this.page) {
    // 1. Capture and attach screenshot to Allure
    const screenshotPath = path.join('screenshots', `${scenarioName}_failed.png`);
    const screenshot: Buffer = await this.page.screenshot({
      path: screenshotPath,
      fullPage: true,
    });
    await this.attach(screenshot, 'image/png');

    // 2. Capture and attach recorded video to Allure
    const video = this.page.video();
    if (video) {
      const videoPath: string = await video.path();
      await this.page.close();
      if (this.context) {
        await this.context.close();
      }

      if (fs.existsSync(videoPath)) {
        const videoBuffer: Buffer = fs.readFileSync(videoPath);
        await this.attach(videoBuffer, 'video/webm');
      }
    } else {
      await this.page.close();
      if (this.context) {
        await this.context.close();
      }
    }

    // 3. AI Self-Analysis Failure Module
    try {
      const failureData = await collectFailureData(this.page, scenario, this.consoleLogs || []);
      const aiAnalysis = await analyzeTestFailure(failureData);
      if (aiAnalysis) {
        await this.attach(aiAnalysis, 'text/markdown');
      }
    } catch (aiErr: unknown) {
      const msg = aiErr instanceof Error ? aiErr.message : String(aiErr);
      console.warn(`[AI Module Warning] Failure analysis attachment failed gracefully: ${msg}`);
    }
  } else {
    if (this.page) {
      await this.page.close();
    }
    if (this.context) {
      await this.context.close();
    }
  }
});

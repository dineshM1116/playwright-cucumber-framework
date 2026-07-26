import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file at project root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const parseHeadless = (val?: string): boolean => {
  if (val === undefined || val === '') return true;
  const normalized = val.trim().toLowerCase().replace(/['"]/g, '');
  return normalized !== 'false' && normalized !== '0';
};

/**
 * Strongly-typed environment configuration object with fallback defaults.
 */
export const envConfig = {
  baseUrl: process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com',
  username: process.env.TEST_USERNAME || 'Admin',
  password: process.env.TEST_PASSWORD || 'admin123',
  headless: parseHeadless(process.env.HEADLESS),
  browser: (process.env.BROWSER || 'chromium').toLowerCase() as 'chromium' | 'firefox' | 'webkit',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
};

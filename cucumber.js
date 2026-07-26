// Load environment variables at entry point
require('dotenv').config();

module.exports = {
  default: {
    // Feature file locations
    paths: ['src/features/**/*.feature'],

    // Support files (Custom World, Hooks) and Step Definitions
    require: ['src/support/**/*.ts', 'src/step-definitions/**/*.ts'],

    // Modules required before execution in master and parallel workers
    requireModule: ['ts-node/register', 'dotenv/config'],

    // Console summary, HTML report, and Allure reporter
    format: [
      'summary',
      'progress-bar',
      'html:reports/cucumber-report.html',
      'allure-cucumberjs/reporter',
    ],

    // Allure results directory
    formatOptions: {
      resultsDir: 'allure-results',
      snippetInterface: 'async-await',
    },

    parallel: 1,
  },
};

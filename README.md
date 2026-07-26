# 🎭 Playwright + Cucumber BDD + TypeScript Enterprise Automation Framework

A production-grade, enterprise test automation architecture built with **Playwright**, **Cucumber BDD**, **TypeScript**, **Page Object Model (POM)**, **Allure Reporting**, **Dotenv**, **ESLint/Prettier/Husky**, and **Google Gen AI (@google/genai) Self-Analysis Failure Skill**.

---

## 🚀 Key Framework Features

- **Page Object Model (POM)**: User-first accessibility locators (`getByRole()`, `getByPlaceholder()`) with built-in auto-waiting synchronization.
- **Environment Configuration**: Environment-based config via `dotenv` (`src/config/env.config.ts`), separating secrets (`.env`) from template files (`.env.example`).
- **Parallel Thread Isolation**: Cucumber `CustomWorld` scenario binding guarantees thread isolation for multi-worker runs (`npm run test:parallel`).
- **AI Self-Analysis Failure Skill**: Uses `@google/genai` (`gemini-2.0-flash`) to harvest error stack traces, console error logs, and token-optimized DOM snapshots upon test failure, classifying root causes into `[App Bug | Locator Issue | Timing Issue | Infra Error]` with automatic 429 rate-limit retries.
- **Allure Reporting**: Embeds full-page failure screenshots, WebM video recordings, and Markdown AI Root Cause Analysis directly into Allure reports.
- **DevOps Code Quality**: Pre-commit Git hooks powered by **Husky** & **lint-staged** running **ESLint** and **Prettier** checks automatically on staged files.
- **AI Coding Rules**: Custom AI rule set ([.gemini/rules.md](file:///.gemini/rules.md) & [.geminirules](file:///.geminirules)) enforcing locator priority, strict typing, and zero anti-patterns during AI pair programming.

---

## 🏗️ Architecture & Directory Layout

```text
BDD-Automation-Framework/
├── .env                       # Local environment variables & secrets (Git-ignored)
├── .env.example               # Template environment configuration
├── .gitignore                 # Excludes .env, node_modules, reports, allure-results
├── .eslintrc.json             # TypeScript & Playwright ESLint configuration
├── .prettierrc                # Code formatting preferences
├── .prettierignore            # Formatting exclusion rules
├── .eslintignore              # Linting exclusion rules
├── .geminirules               # AI Coding Rule Set & System Instructions
├── .gemini/
│   └── rules.md               # AI Framework Skill & Locator Policy
├── .husky/
│   └── pre-commit             # Git pre-commit hook (triggers lint-staged)
├── cucumber.js                # Cucumber profile & Allure reporter configuration
├── package.json               # Dependencies, execution scripts, & lint-staged config
├── tsconfig.json              # TypeScript compiler settings
└── src/
    ├── config/
    │   └── env.config.ts      # Strongly-typed environment configuration
    ├── features/
    │   └── login.feature      # Business-readable Gherkin feature scenarios
    ├── pages/
    │   ├── basePage.ts        # Abstract base page with generic element action wrappers
    │   └── loginPage.ts       # OrangeHRM Page Object Model encapsulation
    ├── services/
    │   └── aiAnalyzer.ts      # Gemini AI failure analysis service (@google/genai)
    ├── step-definitions/
    │   └── loginSteps.ts      # Cucumber step definitions
    ├── support/
    │   ├── custom-world.ts    # Cucumber CustomWorld scenario context & page getters
    │   └── hooks.ts           # Execution lifecycle hooks & Allure attachments
    └── utils/
        └── failureCollector.ts# Harvester for error stack, console logs & DOM snapshots
```

---

## ⚡ Quick Start

### 1. Installation

```bash
# Install framework dependencies
npm install

# Install Playwright browser engines
npx playwright install chromium
```

### 2. Environment Setup

Copy `.env.example` to create your local `.env` file:

```bash
# Create local environment file
cp .env.example .env
```

Update your `.env` variables:

```env
BASE_URL=https://opensource-demo.orangehrmlive.com
TEST_USERNAME=Admin
TEST_PASSWORD=admin123
HEADLESS=true
BROWSER=chromium
GEMINI_API_KEY=YOUR_ACTUAL_GEMINI_API_KEY_HERE
```

---

## 🧪 Executing Tests

| Task                   | Command                                | Description                                                 |
| :--------------------- | :------------------------------------- | :---------------------------------------------------------- |
| **Run All Tests**      | `npm test`                             | Executes all Cucumber feature files                         |
| **Parallel Execution** | `npm run test:parallel`                | Runs tests in parallel using 2 workers                      |
| **Run Tagged Tests**   | `npm run test:tags -- --tags "@smoke"` | Runs scenarios filtered by Gherkin tags                     |
| **Allure Execution**   | `npm run test:allure`                  | Clears old results, runs tests, and generates Allure report |
| **View Allure Report** | `npm run allure:open`                  | Launches local web server with Allure HTML report           |

---

## 🧼 Code Quality & Formatting

```bash
# Run ESLint check
npm run lint

# Auto-fix ESLint issues
npm run lint:fix

# Check formatting via Prettier
npm run format:check

# Format all codebase files
npm run format
```

---

## 🤖 AI Self-Analysis Failure Skill

When a test failure occurs during execution, the framework automatically:

1. **Gathers Diagnostic Context**: `failureCollector.ts` collects the scenario name, error stack trace, browser console errors, and a sanitized HTML snapshot of the body (truncated to 1000 characters).
2. **Analyzes via Gemini API**: `aiAnalyzer.ts` queries `@google/genai` (`gemini-2.0-flash`) with system instructions to classify failures into:
   - **`[App Bug]`**
   - **`[Locator Issue]`**
   - **`[Timing Issue]`**
   - **`[Infra Error]`**
3. **Applies Rate-Limit Backoff**: If Google AI Studio returns HTTP 429 (`RESOURCE_EXHAUSTED`), the analyzer automatically pauses for 12 seconds and retries up to 2 times.
4. **Attaches Report to Allure**: Embeds the structured Markdown analysis directly into the scenario execution log in Allure.
5. **Graceful Fallback**: If `GEMINI_API_KEY` is missing, invalid, or exhausted, a fallback message is generated without interrupting test execution.

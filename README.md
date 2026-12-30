# Playwright Hybrid UI & API Testing (`pw-apitest-app`)

End-to-end and API integration test suite built with **Playwright** and **TypeScript** targeting the Conduit (`bondaracademy.com`) application. Demonstrates hybrid UI + API testing patterns, including API-driven authentication state reuse (`storageState`), network request interception/mocking, and global setup/teardown lifecycles.

---

## Tech Stack
* **Language:** TypeScript
* **Test Runner & Automation:** Playwright (`@playwright/test` v1.57)
* **Runtime:** Node.js
* **Reporting:** Playwright HTML Reporter

---

## Key Framework Features
* **Global Setup & Teardown (`global-setup.ts`, `global-teardown.ts`):** Handles pre-test environment initialization, API authentication/test data creation, and post-test cleanup across the suite.
* **Hybrid UI + API Workflows:** Combines direct REST API calls (`request` fixture) for fast state preparation and verification with browser UI assertions.
* **Network Interception & Mocking:** Modifies and intercepts HTTP responses/requests to validate frontend behavior under controlled API payloads and edge cases.
* **Reusable Test Data (`test-data/`):** Separates mock payloads and static fixtures from test logic for cleaner maintenance.

---

## Project Structure
```text
├── test-data/                # Mock JSON payloads and static test fixtures
├── tests/                    # Hybrid UI & API test suites
├── global-setup.ts           # Pre-suite setup (authentication & data seeding)
├── global-teardown.ts        # Post-suite cleanup
├── playwright.config.ts      # Playwright runner & project dependencies config
├── package.json              # Project dependencies
└── .gitignore                # Ignored artifacts (auth state, reports, node_modules)
```

---

## Getting Started

### 1. Prerequisites
* **Node.js** (v18 or higher)
* **npm**

### 2. Installation
```bash
git clone https://github.com/IlyaBelinskiy/playwright-apitest-app-conduit-api.bondaracademy.com.git
cd playwright-apitest-app-conduit-api.bondaracademy.com
npm install
npx playwright install
```

### 3. Running Tests
```bash
# Run all tests (including global setup & teardown)
npx playwright test

# Run tests in headed browser mode
npx playwright test --headed

# Open the HTML test report
npx playwright show-report
```

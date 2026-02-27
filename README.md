# Cypress E-Commerce Automation Framework

[![CI](https://github.com/AllGitHubProjects/cypress-ecommerce-automation-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/AllGitHubProjects/cypress-ecommerce-automation-framework/actions/workflows/ci.yml)
[![Cypress](https://img.shields.io/badge/Cypress-14-17202C?logo=cypress)](https://www.cypress.io/)
[![Node](https://img.shields.io/badge/Node-20.x-339933?logo=node.js)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

End-to-end Cypress automation framework that exercises a real e-commerce user journey on [automationexercise.com](https://automationexercise.com/) — login, product search, cart management, and a complete checkout flow — with API setup/teardown, Mochawesome reporting, screenshots/videos, and GitHub Actions CI.

---

## Why this project

This framework demonstrates the QA practices recruiters look for in a Cypress role:

- **API + UI hybrid setup** — accounts are created via the public REST API in `before` hooks so UI tests start from a known state and the suite is repeatable.
- **Custom commands** that abstract repeated flows (`cy.login`, `cy.apiCreateAccount`, `cy.addNthProductToCart`).
- **Fixtures** that keep test data out of test logic.
- **Mochawesome HTML reports** archived as CI artifacts on every run.
- **Network noise control** with `cy.intercept` to block ad/analytics traffic so flake doesn't sneak in from third-party domains.
- **Cleanup discipline** — every test that creates an account also tears it down via `apiDeleteAccount`.

---

## Tech stack

| Layer       | Tool                                      |
| ----------- | ----------------------------------------- |
| Runner      | [Cypress 14](https://cypress.io)          |
| Language    | JavaScript (ES modules in support files)  |
| Reporting   | mochawesome + mochawesome-merge + marge   |
| Lint/format | ESLint + eslint-plugin-cypress + Prettier |
| CI          | GitHub Actions (chrome + firefox matrix)  |

---

## Project structure

```
cypress-ecommerce-automation-framework/
├── .github/workflows/ci.yml
├── cypress/
│   ├── e2e/
│   │   ├── login.cy.js
│   │   ├── product.cy.js
│   │   ├── cart.cy.js
│   │   └── checkout.cy.js
│   ├── fixtures/
│   │   ├── user.json
│   │   └── product.json
│   └── support/
│       ├── commands.js     # cy.login, cy.apiCreateAccount, cy.addNthProductToCart, …
│       └── e2e.js          # global hooks + ad/analytics request blocking
├── cypress.config.js
├── package.json
└── README.md
```

---

## Setup

### Prerequisites

- **Node.js** 18+ (CI pins 20)
- **npm** 9+

### Install

```bash
git clone https://github.com/AllGitHubProjects/cypress-ecommerce-automation-framework.git
cd cypress-ecommerce-automation-framework
npm install
```

---

## Running tests

| Command                | What it does                                         |
| ---------------------- | ---------------------------------------------------- |
| `npm run cy:open`      | Opens the Cypress Test Runner (interactive)          |
| `npm test`             | Headless run + Mochawesome HTML report               |
| `npm run test:headed`  | Headless flag off — watch the browser drive itself   |
| `npm run test:chrome`  | Run only against Chrome                              |
| `npm run test:firefox` | Run only against Firefox                             |
| `npm run report:merge` | Merge per-spec mochawesome JSON into a single report |
| `npm run report:html`  | Generate `cypress/reports/html/index.html`           |
| `npm run lint`         | ESLint with cypress plugin rules                     |
| `npm run format`       | Prettier write across `**/*.{js,json,md,yml}`        |

After `npm test` you'll find:

- `cypress/reports/html/index.html` — Mochawesome HTML report
- `cypress/videos/*.mp4` — full video for every spec (Cypress default)
- `cypress/screenshots/` — failure screenshots only

---

## Test coverage

### `login.cy.js`

- ✅ Valid login (account seeded via API in `before` hook, deleted in `after`)
- ✅ Invalid credentials show the expected error
- ✅ Empty form submission is blocked by HTML5 validation

### `product.cy.js`

- ✅ Products page lists items
- ✅ Search returns matching results, every result name contains the query
- ✅ No-match query returns zero results
- ✅ Product detail page loads with name, category, availability
- ✅ Product list API returns valid JSON with the expected schema

### `cart.cy.js`

- ✅ Add a single product, verify cart state
- ✅ Add two products, verify both line items
- ✅ Remove a product → empty-cart message renders
- ✅ Subtotal calculation matches `price × quantity`

### `checkout.cy.js`

- ✅ Full E2E: login → add to cart → address → place order → payment → confirmation
- ✅ Empty cart state hides the "Proceed To Checkout" path

---

## Custom commands

```js
cy.login(email, password);              // UI login + assertion
cy.logout();                            // navbar logout + assertion
cy.apiCreateAccount(overrides?);        // POST /api/createAccount, returns user
cy.apiDeleteAccount(email, password);   // DELETE /api/deleteAccount (cleanup)
cy.addNthProductToCart(index);          // add nth product card from listing
```

These live in `cypress/support/commands.js`.

---

## CI/CD

`.github/workflows/ci.yml` runs on every push to `main` and every pull request:

1. **Lint & format** — ESLint + Prettier `--check`. Acts as a gate.
2. **Cypress** — matrix over **Chrome** and **Firefox** on Ubuntu, using the official [`cypress-io/github-action@v6`](https://github.com/cypress-io/github-action). On every run it uploads:
   - The Mochawesome HTML report
   - Cypress videos (always)
   - Failure screenshots (only on failure)

You can browse them from the run's "Artifacts" panel.

---

## Visual evidence

Cypress records:

- 🎥 a video for every spec (`cypress/videos/<spec>.cy.js.mp4`) — useful for sharing reproducible failures
- 📸 a screenshot at the moment of failure (`cypress/screenshots/<spec>/<test-name>.png`)
- 📊 a Mochawesome HTML report with charts, durations, and per-test traces

Replace the placeholders below with screenshots from your local runs to make this README pop:

```
docs/
├── mochawesome-summary.png
├── cypress-runner.png
└── failure-screenshot.png
```

---

## Roadmap

- [ ] Visual regression with `cypress-image-snapshot`
- [ ] Performance budgets with Lighthouse via `cypress-audit`
- [ ] Parallel execution via Cypress Cloud (or sorry-cypress for self-hosted)
- [ ] Slack notifier on CI failure

---

## License

[MIT](LICENSE) © 2026 Paramjit Kaur

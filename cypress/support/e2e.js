// e2e.js — global support file loaded before every spec.
// Imports custom commands and configures global behavior.

import './commands';

// automationexercise.com loads Google AdSense + analytics that occasionally
// throw errors unrelated to the application under test. Don't fail the
// suite on those.
Cypress.on('uncaught:exception', (err) => {
  const message = err && err.message ? err.message : '';
  if (/adsbygoogle|googletag|gtag|google_ad/i.test(message)) {
    return false;
  }
  return undefined;
});

// Block third-party ad/analytics traffic at the network layer so tests run
// faster and don't depend on remote ad servers.
beforeEach(() => {
  cy.intercept(
    { hostname: /(doubleclick|googlesyndication|google-analytics|googletagmanager)\.(net|com)/ },
    { statusCode: 204, body: '' },
  );
});

// Custom commands for the automationexercise.com flows.
// Keep these focused on actions that are reused across more than one spec.

const API_BASE = 'https://automationexercise.com/api';

/**
 * Visits the login page and signs in via the UI.
 */
Cypress.Commands.add('login', (email, password) => {
  cy.visit('/login');
  cy.get('[data-qa="login-email"]').should('be.visible').type(email);
  cy.get('[data-qa="login-password"]').type(password, { log: false });
  cy.get('[data-qa="login-button"]').click();
  cy.contains('a', 'Logged in as').should('be.visible');
});

/**
 * Registers an account via the public API. Used in `before` hooks so the
 * UI tests have a known account without scraping the registration flow.
 *
 * Returns the user object that was registered (so tests can use the email).
 */
Cypress.Commands.add('apiCreateAccount', (overrides = {}) => {
  const ts = Date.now();
  const user = {
    name: 'Paramjit Tester',
    email: `pj.test.${ts}@example.com`,
    password: 'TestPass123!',
    title: 'Mrs',
    birth_date: '1',
    birth_month: '1',
    birth_year: '1995',
    firstname: 'Paramjit',
    lastname: 'Tester',
    company: 'QA Demo Co',
    address1: '123 Main St',
    address2: 'Apt 4',
    country: 'Canada',
    zipcode: 'M5V3L9',
    state: 'ON',
    city: 'Toronto',
    mobile_number: '4165551234',
    ...overrides,
  };

  return cy
    .request({
      method: 'POST',
      url: `${API_BASE}/createAccount`,
      form: true,
      body: user,
    })
    .then((response) => {
      const body = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;
      expect(body.responseCode, 'createAccount responseCode').to.equal(201);
      return cy.wrap(user);
    });
});

/**
 * Deletes the account via the API. Used in `after` hooks for cleanup.
 */
Cypress.Commands.add('apiDeleteAccount', (email, password) => {
  return cy
    .request({
      method: 'DELETE',
      url: `${API_BASE}/deleteAccount`,
      form: true,
      body: { email, password },
      failOnStatusCode: false,
    })
    .then((response) => {
      const body = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;
      // 200 = deleted, 404 = already gone — both are fine for cleanup.
      expect([200, 404]).to.include(body.responseCode);
    });
});

/**
 * Adds the nth product card on the products listing to the cart, then closes
 * the "Added!" modal and returns to the products page state.
 */
Cypress.Commands.add('addNthProductToCart', (index = 0) => {
  cy.get('.features_items .product-image-wrapper').eq(index).scrollIntoView();
  cy.get('.features_items .product-image-wrapper')
    .eq(index)
    .find('.add-to-cart')
    .first()
    .click({ force: true });
  cy.get('#cartModal', { timeout: 10000 }).should('be.visible');
  cy.get('#cartModal').contains('Continue Shopping').click();
});

/**
 * Logs the current user out via the navbar and asserts the login page loads.
 */
Cypress.Commands.add('logout', () => {
  cy.contains('a', 'Logout').click();
  cy.url().should('include', '/login');
});

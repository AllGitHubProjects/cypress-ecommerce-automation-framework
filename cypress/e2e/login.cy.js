describe('Login flow', () => {
  let testUser;

  before(() => {
    // Create a fresh account via the public API so the UI login test
    // always has a valid user, regardless of who ran the suite last.
    cy.fixture('user').then((data) => {
      cy.apiCreateAccount(data.valid).then((created) => {
        testUser = created;
      });
    });
  });

  after(() => {
    if (testUser) {
      cy.apiDeleteAccount(testUser.email, testUser.password);
    }
  });

  it('logs in successfully with valid credentials', () => {
    cy.login(testUser.email, testUser.password);
    cy.contains('a', `Logged in as ${testUser.name}`).should('be.visible');
    cy.logout();
  });

  it('shows an error for invalid credentials', () => {
    cy.fixture('user').then(({ invalid }) => {
      cy.visit('/login');
      cy.get('[data-qa="login-email"]').type(invalid.email);
      cy.get('[data-qa="login-password"]').type(invalid.password, { log: false });
      cy.get('[data-qa="login-button"]').click();
      cy.contains(invalid.expectedError).should('be.visible');
    });
  });

  it('requires both email and password fields', () => {
    cy.visit('/login');
    cy.get('[data-qa="login-button"]').click();
    // HTML5 form validation keeps the user on the same page
    cy.url().should('include', '/login');
    cy.get('[data-qa="login-email"]:invalid').should('exist');
  });
});

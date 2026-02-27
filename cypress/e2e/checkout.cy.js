describe('End-to-end checkout', () => {
  let testUser;

  before(() => {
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

  it('places an order through the full checkout flow', () => {
    cy.fixture('user').then(({ checkoutComment, card }) => {
      // 1. Log in
      cy.login(testUser.email, testUser.password);

      // 2. Add a product to the cart from the products page
      cy.visit('/products');
      cy.get('.features_items').should('be.visible');
      cy.addNthProductToCart(0);

      // 3. Open the cart and proceed to checkout
      cy.visit('/view_cart');
      cy.get('#cart_info_table tbody tr').should('have.length.gte', 1);
      cy.contains('Proceed To Checkout').click();

      // 4. Validate the address review step
      cy.contains('Address Details').should('be.visible');
      cy.contains('Review Your Order').should('be.visible');

      // 5. Add an order comment and place the order
      cy.get('textarea[name="message"]').type(checkoutComment);
      cy.contains('Place Order').click();

      // 6. Fill in payment details
      cy.get('[data-qa="name-on-card"]').type(card.name);
      cy.get('[data-qa="card-number"]').type(card.number, { log: false });
      cy.get('[data-qa="cvc"]').type(card.cvc, { log: false });
      cy.get('[data-qa="expiry-month"]').type(card.expiryMonth);
      cy.get('[data-qa="expiry-year"]').type(card.expiryYear);
      cy.get('[data-qa="pay-button"]').click();

      // 7. Order confirmation
      cy.contains(/(Order Placed!|Congratulations! Your order has been confirmed!)/).should(
        'be.visible',
      );

      // 8. Cleanup the post-order session by logging out
      cy.contains('a', 'Continue').click();
      cy.logout();
    });
  });

  it('blocks checkout when the cart is empty', () => {
    cy.login(testUser.email, testUser.password);
    cy.visit('/view_cart');
    cy.contains('Cart is empty').should('be.visible');
    cy.get('body').should('not.contain', 'Proceed To Checkout');
    cy.logout();
  });
});

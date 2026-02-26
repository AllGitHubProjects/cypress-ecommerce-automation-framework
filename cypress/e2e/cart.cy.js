describe('Shopping cart', () => {
  beforeEach(() => {
    cy.visit('/products');
    cy.get('.features_items').should('be.visible');
  });

  it('adds a single product to the cart and shows it on the cart page', () => {
    cy.addNthProductToCart(0);
    cy.visit('/view_cart');
    cy.get('#cart_info_table tbody tr').should('have.length', 1);
    cy.get('.cart_quantity')
      .first()
      .invoke('text')
      .then((t) => expect(t.trim()).to.equal('1'));
  });

  it('adds two products and shows both in the cart', () => {
    cy.addNthProductToCart(0);
    cy.addNthProductToCart(1);
    cy.visit('/view_cart');
    cy.get('#cart_info_table tbody tr').should('have.length', 2);
  });

  it('removes a product from the cart', () => {
    cy.addNthProductToCart(0);
    cy.visit('/view_cart');
    cy.get('#cart_info_table tbody tr').should('have.length', 1);
    cy.get('.cart_delete a').first().click();
    // Empty-cart message replaces the table
    cy.contains('Cart is empty').should('be.visible');
  });

  it('shows the correct subtotal calculation for a cart line item', () => {
    cy.addNthProductToCart(0);
    cy.visit('/view_cart');
    cy.get('#cart_info_table tbody tr')
      .first()
      .within(() => {
        cy.get('.cart_price').invoke('text').as('priceText');
        cy.get('.cart_quantity').invoke('text').as('qtyText');
        cy.get('.cart_total_price').invoke('text').as('totalText');
      });
    cy.get('@priceText').then((p) => {
      cy.get('@qtyText').then((q) => {
        cy.get('@totalText').then((t) => {
          const price = Number(String(p).replace(/[^0-9.]/g, ''));
          const qty = Number(String(q).trim());
          const total = Number(String(t).replace(/[^0-9.]/g, ''));
          expect(total).to.equal(price * qty);
        });
      });
    });
  });
});

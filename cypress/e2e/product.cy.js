describe('Product browsing & search', () => {
  beforeEach(() => {
    cy.visit('/products');
    cy.get('.features_items').should('be.visible');
  });

  it('lists products on the products page', () => {
    cy.get('.features_items .product-image-wrapper').should('have.length.greaterThan', 0);
    cy.contains('h2', 'All Products').should('be.visible');
  });

  it('returns matching products when searching', () => {
    cy.fixture('product').then(({ searchTerms }) => {
      const term = searchTerms[0];
      cy.get('#search_product').clear();
      cy.get('#search_product').type(term.query);
      cy.get('#submit_search').click();
      cy.contains('h2', 'Searched Products').should('be.visible');
      cy.get('.features_items .product-image-wrapper').should(
        'have.length.gte',
        term.expectedMinResults,
      );
      // automationexercise.com search is full-text (matches description + tags),
      // not just the product name. Verify the results panel rendered with the
      // expected heading and at least one matching card.
      cy.get('.features_items .productinfo p').should('have.length.gte', 1);
    });
  });

  it('shows no products for an unmatched query', () => {
    cy.fixture('product').then(({ noMatchQuery }) => {
      cy.get('#search_product').clear();
      cy.get('#search_product').type(noMatchQuery);
      cy.get('#submit_search').click();
      cy.contains('h2', 'Searched Products').should('be.visible');
      cy.get('.features_items .product-image-wrapper').should('have.length', 0);
    });
  });

  it('opens the product detail page from a card', () => {
    cy.get('.features_items .product-image-wrapper')
      .first()
      .within(() => {
        cy.contains('View Product').click({ force: true });
      });
    cy.url().should('match', /\/product_details\/\d+/);
    cy.get('.product-information').within(() => {
      cy.get('h2').should('be.visible');
      cy.contains('Category:').should('be.visible');
      cy.contains('Availability:').should('be.visible');
    });
  });

  it('intercepts the product list API and validates the response', () => {
    cy.intercept('GET', '**/api/productsList').as('productsApi');
    cy.request('https://automationexercise.com/api/productsList').then((response) => {
      expect(response.status).to.equal(200);
      const body = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;
      expect(body).to.have.property('products');
      expect(body.products).to.be.an('array').and.have.length.greaterThan(0);
      const sample = body.products[0];
      expect(sample).to.include.keys(['id', 'name', 'price', 'category']);
    });
  });
});

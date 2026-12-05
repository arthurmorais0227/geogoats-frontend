
Cypress.Commands.add('liberarClerk', () => {
    cy.task('tokenDeTesteClerk', null, { log: false }).then((token) => {
        cy.env(['CLERK_FRONTEND_API'], { log: false }).then(
            ({ CLERK_FRONTEND_API }) => {
                cy.intercept({ hostname: CLERK_FRONTEND_API }, (req) => {
                    const url = new URL(req.url);
                    url.searchParams.set('__clerk_testing_token', token);
                    req.url = url.toString();
                });
            },
        );
    });
});

// Preenche o formulário de login do Clerk (<SignIn />) com e-mail e senha.
Cypress.Commands.add('loginClerk', (email, senha) => {
    // 1ª etapa: e-mail
    cy.get('input[name="identifier"]')
        .should('be.visible')
        .type(email, { log: false });
    cy.get('button.cl-formButtonPrimary').click();

    // 2ª etapa: senha ({ log: false } não mostra a senha no painel do Cypress)
    cy.get('input[name="password"]')
        .should('be.visible')
        .type(senha, { log: false });
    cy.get('button.cl-formButtonPrimary').click();

    cy.location('pathname').should('match', /^\/admin|client-trust|factor-two/);
    cy.location('pathname').then((caminho) => {
        if (caminho.startsWith('/admin')) return;

        cy.task('ticketDeLoginClerk', email, { log: false }).then((ticket) => {
            cy.window().then(async (win) => {
                const tentativa = await win.Clerk.client.signIn.create({
                    strategy: 'ticket',
                    ticket,
                });
                await win.Clerk.setActive({
                    session: tentativa.createdSessionId,
                });
            });
        });
        cy.visit('/admin');
    });
});

Cypress.Commands.add('limparNoticiasDeTeste', () => {
    cy.env(['API_URL', 'API_KEY'], { log: false }).then(
        ({ API_URL, API_KEY }) => {
            cy.request({
                url: `${API_URL}/noticias`,
                headers: { 'x-api-key': API_KEY },
                log: false,
            }).then(({ body }) => {
                const deTeste = body.filter((n) =>
                    n.titulo.startsWith('[Cypress] Notícia de teste'),
                );
                if (deTeste.length === 0) return;

                cy.window({ log: false })
                    .then((win) => win.Clerk?.session?.getToken())
                    .then((token) => {
                        for (const n of deTeste) {
                            cy.log(`limpeza: apagando notícia ${n.id}`);
                            cy.request({
                                method: 'DELETE',
                                url: `${API_URL}/noticias/${n.id}`,
                                headers: {
                                    'x-api-key': API_KEY,
                                    Authorization: `Bearer ${token}`,
                                },
                            });
                        }
                    });
            });
        },
    );
});

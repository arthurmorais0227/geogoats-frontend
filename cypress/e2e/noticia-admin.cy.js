// Missão obrigatória do Integrador: login com Clerk + cadastro REAL de uma notícia.
// Sem mocks: o teste passa pela tela, pelo Clerk, pelo Back-end (Express + Prisma)
// e pelo PostgreSQL, e no fim apaga o que criou.

// Título único: assim o teste nunca confunde a notícia dele com uma notícia real
const titulo = `[Cypress] Notícia de teste ${Date.now()}`;

const noticia = {
    titulo,
    resumo: 'Resumo criado automaticamente pelo teste E2E do Cypress.',
    conteudo:
        'Primeiro parágrafo da notícia de teste.\n\nSegundo parágrafo: este registro é apagado ao final do teste.',
    // imagem do próprio portal: não depende de nenhum site de fora
    urlImagem: 'http://localhost:3000/images/login.png',
    // "2026-12-05" (formato do <input type="date">)
    data: new Date().toLocaleDateString('sv-SE'),
};

// a página de detalhe mostra a data assim: "5 de dezembro de 2026"
const dataPorExtenso = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeZone: 'UTC',
}).format(new Date(`${noticia.data}T12:00:00Z`));

// texto de um elemento sem quebras/espaços extras (o título animado divide as palavras)
const textoLimpo = ($el) => $el.text().replace(/\s+/g, ' ').trim();

describe('Painel administrativo — login e cadastro de notícia', () => {
    // id da notícia criada, preenchido no passo 5
    let idCriado = null;

    // mesmo padrão do repositório de referência: print no fim de cada teste
    afterEach(function () {
        const nomeTeste = this.currentTest.title;

        if (this.currentTest.state === 'passed') {
            cy.screenshot(`🟢 aprovado - ${nomeTeste}`);
        } else {
            cy.screenshot(`🔴 reprovado - ${nomeTeste}`);
        }
    });

    // Limpeza de segurança: se o teste falhar no meio, nenhuma notícia de teste
    // fica no banco (apaga todas com título "[Cypress] Notícia de teste ...")
    after(() => {
        cy.limparNoticiasDeTeste();
    });

    it('deve logar como admin, cadastrar, consultar e excluir uma notícia', () => {
        cy.env(['ADMIN_EMAIL', 'ADMIN_SENHA', 'API_URL', 'API_KEY']).then(
            ({ ADMIN_EMAIL, ADMIN_SENHA, API_URL, API_KEY }) => {
                expect(ADMIN_EMAIL, 'CYPRESS_ADMIN_EMAIL no .env').to.be.a(
                    'string',
                ).and.not.be.empty;
                expect(ADMIN_SENHA, 'CYPRESS_ADMIN_SENHA no .env').to.be.a(
                    'string',
                ).and.not.be.empty;

                const headersApi = { 'x-api-key': API_KEY };

                // ===== 1. Acessar o portal e ir para o login administrativo =====
                cy.liberarClerk();
                cy.visit('/');

                // espera o Clerk terminar de carregar: antes disso a Navbar ainda
                // se redesenha e o clique no cadeado pode se perder
                cy.window().its('Clerk.loaded').should('eq', true);
                cy.get('a[aria-label="Área do administrador"]:visible')
                    .should('have.attr', 'href', '/admin')
                    .first()
                    .click();

                // sem login, o proxy manda para /login e guarda a página pedida
                cy.location('pathname').should('eq', '/login');
                cy.location('search').should(
                    'include',
                    'redirect_url=%2Fadmin',
                );
                cy.screenshot('1 - tela de login');

                // ===== 2. Login com o Clerk (conta de admin de teste) =====
                cy.loginClerk(ADMIN_EMAIL, ADMIN_SENHA);

                // ===== 3. Painel administrativo (área protegida) =====
                cy.location('pathname').should('eq', '/admin');
                cy.contains('Painel administrativo').should('be.visible');
                cy.contains('button', 'Nova notícia').should('be.visible');
                cy.screenshot('2 - painel admin');

                // ===== 4. Cadastrar a notícia pelo formulário =====
                cy.contains('button', 'Nova notícia').click();
                cy.get('.ant-modal')
                    .should('be.visible')
                    .and('contain', 'Nova notícia');

                // o Ant Design usa o "name" de cada Form.Item como id do campo
                cy.get('#titulo').type(noticia.titulo);
                cy.get('#resumo').type(noticia.resumo);
                cy.get('#conteudo').type(noticia.conteudo);
                cy.get('#dataPublicacao').clear().type(noticia.data);
                cy.get('#urlImagem').type(noticia.urlImagem);
                cy.screenshot('3 - formulario preenchido');

                cy.contains('.ant-modal button', 'Cadastrar').click();

                // toast de sucesso + modal fechado + notícia na tabela do painel
                cy.contains(
                    '.Toastify__toast',
                    'Notícia criada com sucesso!',
                ).should('exist');
                cy.get('.ant-modal').should('not.be.visible');
                cy.get('input[placeholder="Buscar pelo título"]').type(titulo);
                cy.get('.ant-table-tbody').should('contain', titulo);
                cy.screenshot('4 - noticia no painel');

                // ===== 5. Persistência: a notícia está no PostgreSQL (via Back-end/Prisma) =====
                cy.request({
                    url: `${API_URL}/noticias`,
                    headers: headersApi,
                }).then((lista) => {
                    expect(lista.status).to.eq(200);

                    const salva = lista.body.find((n) => n.titulo === titulo);
                    expect(salva, 'notícia encontrada na API').to.exist;
                    idCriado = salva.id;

                    // busca pelo id: confere campo a campo o que foi gravado
                    cy.request({
                        url: `${API_URL}/noticias/${idCriado}`,
                        headers: headersApi,
                    })
                        .its('body.data')
                        .should((registro) => {
                            expect(registro.id).to.eq(idCriado);
                            expect(registro.titulo).to.eq(noticia.titulo);
                            expect(registro.resumo).to.eq(noticia.resumo);
                            expect(registro.conteudo).to.eq(noticia.conteudo);
                            expect(registro.urlImagem).to.eq(noticia.urlImagem);
                            expect(registro.dataPublicacao).to.match(
                                new RegExp(`^${noticia.data}`),
                            );
                        });
                });

                // ===== 6. A notícia aparece na listagem pública =====
                cy.visit('/noticias');
                cy.get('input[aria-label="Pesquisar"]').type(titulo);
                cy.get(`a[aria-label="Leia a notícia: ${titulo}"]`)
                    .should('be.visible')
                    .parents('article')
                    .should('contain', noticia.resumo);
                cy.screenshot('5 - listagem publica');

                // ===== 7. Página de detalhe: título, data, imagem e conteúdo =====
                cy.get(`a[aria-label="Leia a notícia: ${titulo}"]`).click();
                cy.location('pathname').should((caminho) => {
                    expect(caminho).to.eq(`/noticias/${idCriado}`);
                });

                cy.get('h1').should(($h1) =>
                    expect(textoLimpo($h1)).to.eq(titulo),
                );
                cy.contains(noticia.resumo).should('be.visible');
                cy.get('time').first().should('contain', dataPorExtenso);

                // imagem: está na página com a URL cadastrada e carregou de verdade
                cy.get(`header img[src="${noticia.urlImagem}"]`)
                    .should('exist')
                    .and(($img) =>
                        expect($img[0].naturalWidth).to.be.greaterThan(0),
                    );

                // conteúdo: cada parágrafo vira um <p> no <article> do texto
                // (o primeiro <article> da página; os de baixo são "Mais notícias")
                cy.get('main article').first().find('p').as('paragrafos');
                cy.get('@paragrafos').should('have.length', 2);
                cy.get('@paragrafos')
                    .eq(0)
                    .should(
                        'have.text',
                        'Primeiro parágrafo da notícia de teste.',
                    );
                cy.get('@paragrafos')
                    .eq(1)
                    .should('contain', 'apagado ao final do teste');
                cy.screenshot('6 - detalhe da noticia');

                // ===== Limpeza: exclui pelo painel (DELETE real) e confere no banco =====
                cy.visit('/admin');
                cy.get('input[placeholder="Buscar pelo título"]').type(titulo);
                cy.get(`button[aria-label='Excluir "${titulo}"']`).click();
                cy.contains('.ant-popconfirm button', 'Excluir').click();
                cy.contains(
                    '.Toastify__toast',
                    'foi deletada com sucesso!',
                ).should('exist');
                cy.get('.ant-table-tbody').should('not.contain', titulo);

                // cy.then: só monta a URL quando chegar a vez deste passo
                // (antes disso o idCriado ainda não existia)
                cy.then(() =>
                    cy.request({
                        url: `${API_URL}/noticias/${idCriado}`,
                        headers: headersApi,
                        failOnStatusCode: false,
                    }),
                )
                    .its('status')
                    .should('eq', 404);
            },
        );
    });
});

const { existsSync } = require('node:fs');
const { defineConfig } = require('cypress');

// Lê o .env do projeto (o mesmo do Next.js). Nada daqui vai para o GitHub.
if (existsSync('.env')) process.loadEnvFile('.env');

// A publishable key do Clerk é "pk_test_" + base64("<frontend-api>$").
// Daí sai o endereço do Clerk que o navegador usa no login.
function frontendApiDoClerk() {
    const chave = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
    const base64 = chave.split('_')[2] ?? '';
    return Buffer.from(base64, 'base64').toString().replace(/\$$/, '');
}

module.exports = defineConfig({
    e2e: {
        // o Next.js precisa estar rodando (npm run dev) antes de abrir o Cypress
        baseUrl: 'http://localhost:3000',

        // a API fica no Render e pode demorar para "acordar" na primeira chamada
        defaultCommandTimeout: 20000,
        requestTimeout: 60000,
        responseTimeout: 60000,
        pageLoadTimeout: 120000,

        // vídeo da execução (cypress run) serve de evidência para o relatório
        video: true,

        // Valores lidos nos testes com cy.env([...]).
        // Ficam só no Cypress, não aparecem na URL nem no código.
        env: {
            ADMIN_EMAIL: process.env.CYPRESS_ADMIN_EMAIL,
            ADMIN_SENHA: process.env.CYPRESS_ADMIN_SENHA,
            API_URL: process.env.API_URL,
            API_KEY: process.env.API_KEY,
            CLERK_FRONTEND_API: frontendApiDoClerk(),
        },

        setupNodeEvents(on) {
            on('task', {
                // Pede ao Clerk um "testing token". Sem ele, o Clerk trata o Cypress
                // como robô e bloqueia o login. Roda no Node, então a CLERK_SECRET_KEY
                // nunca chega ao navegador.
                async tokenDeTesteClerk() {
                    const resp = await fetch(
                        'https://api.clerk.com/v1/testing_tokens',
                        {
                            method: 'POST',
                            headers: {
                                Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
                            },
                        },
                    );

                    if (!resp.ok) {
                        throw new Error(
                            `Clerk recusou o testing token (HTTP ${resp.status}).`,
                        );
                    }

                    const { token } = await resp.json();
                    return token;
                },

                // Gera um "sign-in token" (uso único, 5 min) para a conta admin de teste.
                // Usado quando o Clerk pede o código de "novo dispositivo": como o Cypress
                // sempre abre um navegador limpo, esse código seria pedido em toda execução.
                async ticketDeLoginClerk(email) {
                    const clerk = (caminho, opcoes = {}) =>
                        fetch(`https://api.clerk.com/v1${caminho}`, {
                            ...opcoes,
                            headers: {
                                Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
                                'Content-Type': 'application/json',
                            },
                        }).then((r) => r.json());

                    const [usuario] = await clerk(
                        `/users?email_address=${encodeURIComponent(email)}`,
                    );
                    if (!usuario) {
                        throw new Error(
                            'Conta de teste não encontrada no Clerk.',
                        );
                    }

                    const { token } = await clerk('/sign_in_tokens', {
                        method: 'POST',
                        body: JSON.stringify({
                            user_id: usuario.id,
                            expires_in_seconds: 300,
                        }),
                    });
                    return token;
                },
            });
        },
    },
});

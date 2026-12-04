import { clerkClient, clerkMiddleware } from '@clerk/nextjs/server';
import { ACESSO } from '@lib/acesso';
import { NextResponse } from 'next/server';

// O portal é público: só as rotas listadas em ACESSO (ex.: /admin) exigem login.
// O Clerk é usado apenas para os administradores.
export default clerkMiddleware(async (auth, req) => {
    const rota = req.nextUrl.pathname.split('/')[1];
    if (!Object.hasOwn(ACESSO, rota)) return;

    const { userId } = await auth();

    // sem login → tela de login; depois de entrar, volta para onde estava
    if (!userId) {
        const login = new URL('/login', req.url);
        login.searchParams.set('redirect_url', req.nextUrl.pathname);
        return NextResponse.redirect(login);
    }

    // logado, mas sem o papel certo → aviso de acesso restrito
    const client = await clerkClient();
    const user = await client.users.getUser(userId);

    if (!ACESSO[rota].includes(user.publicMetadata?.role)) {
        return NextResponse.redirect(new URL('/sem-acesso', req.url));
    }
});

export const config = {
    matcher: [
        // Ignora arquivos internos do Next.js e arquivos estáticos
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        // Executa também nas rotas de API
        '/(api|trpc)(.*)',
    ],
};

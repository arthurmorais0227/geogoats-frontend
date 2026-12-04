import { SignIn } from '@clerk/nextjs';
import TelaAuth from '@/components/TelaAuth';
import { aparenciaAuth } from '@/lib/aparenciaAuth';

export const metadata = { title: 'Login do administrador | GeoGoats' };

// Login exclusivo dos administradores (o portal é público para os visitantes)
export default function Login() {
    return (
        <TelaAuth
            titulo="Bem-vindo de volta!"
            subtitulo="Entre com sua conta de administrador para gerenciar as notícias do portal."
        >
            {/* depois de entrar vai para o painel (ou para a página que pediu o login) */}
            <SignIn appearance={aparenciaAuth} fallbackRedirectUrl="/admin" />
        </TelaAuth>
    );
}

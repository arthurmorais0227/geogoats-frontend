import { SignOutButton } from '@clerk/nextjs';
import { Home, LogOut } from 'lucide-react';
import Link from 'next/link';
import TelaAuth from '@/components/TelaAuth';
import styles from '@/components/TelaAuth.module.css';

export const metadata = { title: 'Acesso restrito | GeoGoats' };

// Quem entrou com uma conta que não é de administrador cai aqui
export default function SemAcesso() {
    return (
        <TelaAuth
            titulo="Acesso restrito"
            subtitulo="Esta conta não tem permissão de administrador. Entre com uma conta autorizada ou continue navegando pelo portal."
        >
            <div className={styles.acoes}>
                <SignOutButton redirectUrl="/login">
                    <button type="button" className={styles.botao}>
                        <LogOut size={18} aria-hidden="true" />
                        Entrar com outra conta
                    </button>
                </SignOutButton>
                <Link href="/" className={styles.botaoSecundario}>
                    <Home size={18} aria-hidden="true" />
                    Ir para o portal
                </Link>
            </div>
        </TelaAuth>
    );
}

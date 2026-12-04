'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { LockKeyhole, Menu, X } from 'lucide-react';
import { UserButton, useUser } from '@clerk/nextjs';
import { Component } from '@/components/ui/liquid-glass';
import { ACESSO } from '@/lib/acesso';
import styles from './Navbar.module.css';

const links = [
    { href: '/', label: 'Início' },
    { href: '/materias', label: 'Matérias' },
    { href: '/noticias', label: 'Notícias' },
    { href: '/simulado', label: 'Simulado' },
    { href: '/carreiras', label: 'Carreiras' },
    { href: '/dicas', label: 'Dicas' },
    { href: '/estagio', label: 'Estágio' },
    { href: '/videos', label: 'Vídeos' },
    { href: '/sobre', label: 'Sobre nós' },
];

// nome que aparece no menu para cada área protegida (chaves de ACESSO)
const NOMES_AREAS = { admin: 'Painel' };

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    // a header é renderizada direto no <body> (portal) depois que a página carrega.
    // Assim ela sai de dentro do .hero de cada página, que tem overflow: hidden e
    // isolation: isolate e fazia a header e o menu mobile ficarem por baixo da <main>.
    const [montado, setMontado] = useState(false);
    useEffect(() => setMontado(true), []);

    const { user, isSignedIn } = useUser();
    const areas = Object.keys(ACESSO).filter((rota) =>
        ACESSO[rota].includes(user?.publicMetadata?.role),
    );

    useEffect(() => {
        const fecharMenu = () => {
            if (window.innerWidth > 960) setMenuOpen(false);
        };

        window.addEventListener('resize', fecharMenu);
        return () => window.removeEventListener('resize', fecharMenu);
    }, []);

    const header = (
        <div className={styles.header}>
            <div className={styles.container}>
                <Link
                    href="/"
                    className={styles.logoLink}
                    aria-label="GeoGoats - Início"
                >
                    <Image
                        src="/images/logo.png"
                        alt=""
                        width={572}
                        height={572}
                        className={styles.logoImg}
                    />
                </Link>

                <Component className={styles.nav}>
                    <nav aria-label="Navegação principal">
                        <ul className={styles.navList}>
                            {links.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className={styles.navLink}>
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </Component>

                <div className={styles.conta}>
                    {isSignedIn ? (
                        <>
                            {areas.map((rota) => (
                                <Link key={rota} href={`/${rota}`} className={styles.navLink}>
                                    {NOMES_AREAS[rota] ?? rota}
                                </Link>
                            ))}
                            <UserButton />
                        </>
                    ) : (
                        // acesso discreto para o administrador (visitantes não precisam de login)
                        // /admin sem login → proxy manda para /login → depois volta para o painel
                        <Link
                            href="/admin"
                            className={styles.botaoAdmin}
                            aria-label="Área do administrador"
                            title="Área do administrador"
                        >
                            <LockKeyhole size={17} aria-hidden="true" />
                        </Link>
                    )}
                </div>

                <button
                    type="button"
                    className={styles.menuButton}
                    aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
                    aria-expanded={menuOpen}
                    aria-controls="navegacao-mobile"
                    onClick={() => setMenuOpen((aberto) => !aberto)}
                >
                    {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>

                <Component
                    id="navegacao-mobile"
                    className={`${styles.mobileDrawer} ${menuOpen ? styles.mobileDrawerOpen : ''}`}
                >
                    <nav aria-label="Navegação principal mobile">
                        <ul className={styles.mobileDrawerList}>
                            {links.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className={styles.mobileDrawerLink}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                            {areas.map((rota) => (
                                <li key={rota}>
                                    <Link
                                        href={`/${rota}`}
                                        className={styles.mobileDrawerLink}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        {NOMES_AREAS[rota] ?? rota}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </Component>
            </div>
        </div>
    );

    return montado ? createPortal(header, document.body) : header;
}
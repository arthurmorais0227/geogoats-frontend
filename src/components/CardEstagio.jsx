import {
    ArrowUpRight,
    Briefcase,
    Building2,
    CalendarDays,
    ClipboardCheck,
    GraduationCap,
} from 'lucide-react';
import { dosis } from '@/app/fonts';
import styles from '@/app/estagio/estagio.module.css';

function urlSegura(valor) {
    if (typeof valor !== 'string' || !valor.trim()) return null;
    try {
        const url = new URL(valor);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

function formatarData(data) {
    const d = new Date(data);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'medium',
        timeZone: 'UTC',
    }).format(d);
}

// Card de uma vaga de estágio vinda da API
export default function CardEstagio({ estagio }) {
    const urlInscricao = urlSegura(estagio.urlInscricao);
    const data = estagio.dataPublicacao
        ? formatarData(estagio.dataPublicacao)
        : null;
    const cursos = Array.isArray(estagio.cursosRelacionados)
        ? estagio.cursosRelacionados.filter(Boolean)
        : [];

    return (
        <article className={styles.estagioCard} data-revelar="card">
            <header className={styles.estagioTopo}>
                <span className={styles.estagioIcone} aria-hidden="true">
                    <Briefcase size={24} strokeWidth={1.9} />
                </span>
                <div>
                    <h3 className={dosis.className}>{estagio.titulo}</h3>
                    {estagio.empresa && (
                        <p className={styles.estagioEmpresa}>
                            <Building2 size={15} aria-hidden="true" />
                            {estagio.empresa}
                        </p>
                    )}
                </div>
            </header>

            <div className={styles.estagioCorpo}>
                {estagio.descricao && (
                    <p className={styles.estagioDescricao}>
                        {estagio.descricao}
                    </p>
                )}

                {cursos.length > 0 && (
                    <div>
                        <h4
                            className={`${styles.estagioRotulo} ${dosis.className}`}
                        >
                            <GraduationCap size={15} aria-hidden="true" />
                            Cursos relacionados
                        </h4>
                        <ul className={styles.estagioChips}>
                            {cursos.map((curso) => (
                                <li key={curso}>{curso}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {estagio.requisitos && (
                    <div className={styles.estagioRequisitos}>
                        <h4
                            className={`${styles.estagioRotulo} ${dosis.className}`}
                        >
                            <ClipboardCheck size={15} aria-hidden="true" />
                            Requisitos
                        </h4>
                        <p>{estagio.requisitos}</p>
                    </div>
                )}
            </div>

            <footer className={styles.estagioRodape}>
                {data ? (
                    <time
                        className={styles.estagioData}
                        dateTime={estagio.dataPublicacao}
                    >
                        <CalendarDays size={15} aria-hidden="true" />
                        {data}
                    </time>
                ) : (
                    <span />
                )}

                {urlInscricao ? (
                    <a
                        className={styles.linkInscricao}
                        href={urlInscricao}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Inscreva-se
                        <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                ) : (
                    <span className={styles.inscricaoEmBreve}>
                        Inscrições em breve
                    </span>
                )}
            </footer>
        </article>
    );
}

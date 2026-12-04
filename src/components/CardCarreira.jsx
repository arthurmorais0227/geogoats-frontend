import {
    Building2,
    CloudSun,
    Code2,
    Compass,
    Earth,
    GraduationCap,
    Leaf,
    Map as MapIcon,
    Mountain,
    Satellite,
    Sparkles,
    Wallet,
} from 'lucide-react';
import { climateCrisis, dosis } from '@/app/fonts';
import styles from '@/app/carreiras/page.module.css';

// ignora acentos e maiúsculas ("Geógrafo" → "geografo")
const normalizar = (texto = '') =>
    texto
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase();

// ícone que combina com cada profissão (pela palavra no nome)
const ICONES = [
    [/geoprocess|sensoriamento|satelit/, Satellite],
    [/urban|cidade|arquitet/, Building2],
    [/ambient|ecolog|sustent/, Leaf],
    [/meteoro|clima/, CloudSun],
    [/software|desenvolvedor|programa|dados/, Code2],
    [/cartograf|agrimens|topograf/, MapIcon],
    [/geolog|relevo|mineral/, Mountain],
    [/professor|docente|ensino/, GraduationCap],
    [/geograf/, Earth],
];

function iconeDaCarreira(nome) {
    const texto = normalizar(nome);
    return ICONES.find(([regra]) => regra.test(texto))?.[1] ?? Compass;
}

// a API pode mandar lista ou texto separado por vírgula
const comoLista = (valor) =>
    Array.isArray(valor)
        ? valor
        : typeof valor === 'string'
          ? valor.split(',').map((item) => item.trim())
          : [];

export default function CardCarreira({ carreira, cor, indice = 0 }) {
    const { nome, descricao, salarioMedio } = carreira;
    const cursos = comoLista(carreira.cursosRelacionados).filter(Boolean);
    const habilidades = comoLista(carreira.habilidades).filter(Boolean);
    const Icone = iconeDaCarreira(nome);

    return (
        <article
            className={styles.careerCard}
            style={{ '--accent': cor }}
            data-revelar="card"
        >
            <header className={styles.cardTopo}>
                <span className={styles.cardIcone} aria-hidden="true">
                    <Icone size={30} strokeWidth={1.8} />
                </span>
                <span
                    className={`${styles.cardNumero} ${climateCrisis.className}`}
                    aria-hidden="true"
                >
                    {String(indice + 1).padStart(2, '0')}
                </span>
            </header>

            <div className={styles.cardCorpo}>
                <h3 className={`${styles.cardNome} ${dosis.className}`}>
                    {nome}
                </h3>

                {descricao && (
                    <p className={styles.cardDescricao}>{descricao}</p>
                )}

                {cursos.length > 0 && (
                    <div className={styles.cardGrupo}>
                        <h4 className={dosis.className}>
                            <GraduationCap size={16} aria-hidden="true" />
                            Cursos relacionados
                        </h4>
                        <ul className={styles.chips}>
                            {cursos.map((curso) => (
                                <li key={curso}>{curso}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {habilidades.length > 0 && (
                    <div className={styles.cardGrupo}>
                        <h4 className={dosis.className}>
                            <Sparkles size={16} aria-hidden="true" />
                            Habilidades
                        </h4>
                        <ul className={`${styles.chips} ${styles.chipsSuaves}`}>
                            {habilidades.map((habilidade) => (
                                <li key={habilidade}>{habilidade}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {salarioMedio && (
                <footer className={styles.cardSalario}>
                    <Wallet size={18} aria-hidden="true" />
                    <div>
                        <span className={dosis.className}>Salário médio</span>
                        <strong>{salarioMedio}</strong>
                    </div>
                </footer>
            )}
        </article>
    );
}

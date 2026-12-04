'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Earth, Map } from 'lucide-react';
import Image from 'next/image';
import CardSimulado from '@/components/CardSimulado';
import Navbar from '@/components/Navbar';
import ScrollEffects from '@/components/ScrollEffects';
import { climateCrisis } from '../fonts';
import styles from './simulado.module.css';
import TituloAnimado from '@/components/TituloAnimado';

// ===== Transição da hero: o chão do deserto "cortado" em camadas =====
// duna clara -> duna com cacto -> areia batida -> areia clara (fundo da main)

const CAMADAS = [
    {
        nome: 'duneFundo',
        viewBox: '0 0 1440 140',
        // fica baixa à esquerda pra não cobrir o mascote na pedra
        path: 'M0 140V60C100 50 200 80 320 96s240 4 380-26 300-40 480-26 200 26 260 12V140Z',
        // palmeira do oásis no alto da duna
        extra: (
            <g className={styles.palmeira} transform="translate(0 -12)">
                <path
                    d="M1078 54q-6-22 6-46"
                    fill="none"
                    strokeWidth="5"
                    strokeLinecap="round"
                />
                <path d="M1084 8c-14-8-30-6-40 4 14-2 26 0 40-4Zm0 0c12-12 30-12 42-4-14 0-28 0-42 4Zm0 0c-6-10-18-14-30-12 10 4 20 8 30 12Zm0 0c8 2 22 12 24 24-10-8-16-14-24-24Zm0 0c-10 4-18 14-20 26 8-10 14-18 20-26Z" />
            </g>
        ),
    },
    {
        nome: 'duneFrente',
        viewBox: '0 0 1440 120',
        path: 'M0 120V56c160 30 300 36 470 4S760 12 930 40s320 56 510 6v74Z',
        // cacto como o do canto da imagem
        extra: (
            <g className={styles.cacto}>
                <rect x="1282" y="12" width="18" height="70" rx="9" />
                <path d="M1282 54h-10a8 8 0 0 1-8-8V32a6 6 0 0 1 12 0v12h6Zm18-8h8V28a6 6 0 0 1 12 0v18a8 8 0 0 1-8 8h-12Z" />
            </g>
        ),
    },
    {
        nome: 'areia',
        viewBox: '0 0 1440 60',
        path: 'M0 60V30c200-20 380 16 600-2s400-20 600 2 180 8 240-4v34Z',
    },
    {
        // última camada: mesma cor do fundo da main, emenda sem corte
        nome: 'areiaClara',
        viewBox: '0 0 1440 60',
        path: 'M0 60V34c180-16 360-14 560 0s420 8 600-10 220-6 280 4v32Z',
    },
];

function TransicaoDeserto() {
    return CAMADAS.map(({ nome, viewBox, path, extra }) => (
        <div
            key={nome}
            className={`${styles.camada} ${styles[nome]}`}
            aria-hidden="true"
        >
            <svg viewBox={viewBox} preserveAspectRatio="none">
                {extra}
                <path d={path} />
            </svg>
            <span />
        </div>
    ));
}

const TEMAS_GEOGRAFIA = [
    {
        slug: 'geografia-agraria',
        nome: 'Geografia Agrária',
        descricao:
            'Estrutura fundiária, agricultura familiar, agronegócio e conflitos no campo.',
    },
    {
        slug: 'questoes-ambientais-biomas',
        nome: 'Questões Ambientais e Biomas Brasileiros',
        descricao:
            'Problemas ambientais, mudanças climáticas, desmatamento, sustentabilidade e biomas.',
    },
    {
        slug: 'urbanizacao',
        nome: 'Urbanização e Dinâmicas Urbanas',
        descricao:
            'Crescimento das cidades, rede urbana, metropolização e desafios urbanos.',
    },
    {
        slug: 'globalizacao',
        nome: 'Globalização e Geografia Econômica',
        descricao:
            'Fluxos globais, empresas transnacionais e divisão internacional do trabalho.',
    },
    {
        slug: 'demografia-migracoes',
        nome: 'Demografia e Migrações',
        descricao:
            'Crescimento populacional, transição demográfica e deslocamentos populacionais.',
    },
    {
        slug: 'cartografia',
        nome: 'Cartografia',
        descricao:
            'Leitura de mapas, escalas, coordenadas geográficas e projeções cartográficas.',
    },
    {
        slug: 'clima',
        nome: 'Clima, Tempo e Massas de Ar',
        descricao:
            'Elementos e fatores do clima e atuação das massas de ar.',
    },
    {
        slug: 'relevo',
        nome: 'Relevo e Agentes Modeladores',
        descricao:
            'Formas de relevo e ação dos agentes internos e externos.',
    },
    {
        slug: 'geopolitica',
        nome: 'Geopolítica e Organização Mundial',
        descricao:
            'Relações de poder, conflitos territoriais e organizações internacionais.',
    },
];

export default function SimuladoPage() {
    const router = useRouter();
    const [termoBusca, setTermoBusca] = useState('');
    const [simuladoSelecionado, setSimuladoSelecionado] = useState(null);

    const temasFiltrados = TEMAS_GEOGRAFIA.filter((tema) =>
        tema.nome.toLocaleLowerCase('pt-BR').includes(
            termoBusca.trim().toLocaleLowerCase('pt-BR'),
        ),
    );

    const iniciarSimulado = () => {
        if (!simuladoSelecionado?.questoesRaw?.length) return;
        sessionStorage.setItem(
            'simuladoSelecionado',
            JSON.stringify(simuladoSelecionado),
        );
        router.push('/simulado/exame');
    };

    return (
        <main className={styles.pagina}>
            <title>Simulados | GeoGoats</title>

            <ScrollEffects />

            <header className={styles.hero}>
                <Navbar />
                <Image
                    src="/images/simulado-hero.png"
                    alt="Mascote do GeoGoats observando um deserto com pirâmides, ruínas e um oásis"
                    width={2103}
                    height={748}
                    priority
                    unoptimized
                    className={styles.heroImage}
                />
                <div className={styles.heroConteudo}>
                    <TituloAnimado className={climateCrisis.className}>
                        SIMULADOS
                    </TituloAnimado>
                </div>
                <TransicaoDeserto />
            </header>

            <section
                className={`${styles.conteudo} ${simuladoSelecionado ? styles.comDetalhes : ''}`}
                aria-labelledby="temas-titulo"
            >
                <div className={styles.sectionHeader}>
                    <div>
                        <span className={styles.sectionEyebrow}>Aprenda explorando</span>
                        <h2 id="temas-titulo">Simulados por tema</h2>
                        <p>
                            Carregue questões específicas de cada conteúdo de Geografia.
                        </p>
                    </div>
                    <span className={styles.contagemTemas}>
                        {temasFiltrados.length}{' '}
                        {temasFiltrados.length === 1 ? 'tema' : 'temas'}
                    </span>
                </div>

                <label className={styles.searchWrapper}>
                    <Map size={19} aria-hidden="true" />
                    <input
                        type="search"
                        value={termoBusca}
                        onChange={(evento) => setTermoBusca(evento.target.value)}
                        onKeyDown={(evento) => {
                            if (evento.key === 'Escape') setTermoBusca('');
                        }}
                        placeholder="Buscar um tema de Geografia"
                        className={styles.searchInput}
                        aria-label="Buscar tema de Geografia"
                    />
                </label>

                <div className={styles.resultados}>
                    <div className={styles.cards}>
                        {temasFiltrados.length === 0 ? (
                            <p className={styles.noResults}>
                                Nenhum tema de Geografia encontrado.
                            </p>
                        ) : (
                            temasFiltrados.map((tema) => (
                                <CardSimulado
                                    key={tema.slug}
                                    tema={tema}
                                    selecionado={simuladoSelecionado?.slug === tema.slug}
                                    onSelect={setSimuladoSelecionado}
                                />
                            ))
                        )}
                    </div>

                    {simuladoSelecionado && (
                        <aside className={styles.detailsPanel} aria-live="polite">
                            <div className={styles.detailsCard}>
                                <span className={styles.detailsIcone}>
                                    <Earth size={26} aria-hidden="true" />
                                </span>
                                <span className={styles.detailsLabel}>Tema selecionado</span>
                                <h3 className={styles.detailsTitle}>
                                    {simuladoSelecionado.titulo}
                                </h3>
                                <p className={styles.detailsInfo}>
                                    {simuladoSelecionado.quantidade === 0
                                        ? 'Ainda não há questões disponíveis para este conteúdo.'
                                        : `${simuladoSelecionado.quantidade} ${
                                              simuladoSelecionado.quantidade === 1
                                                  ? 'questão disponível'
                                                  : 'questões disponíveis'
                                          }`}
                                </p>
                                <button
                                    className={styles.startButton}
                                    type="button"
                                    onClick={iniciarSimulado}
                                    disabled={simuladoSelecionado.quantidade === 0}
                                    aria-label={`Iniciar simulado de ${simuladoSelecionado.titulo}`}
                                >
                                    Iniciar simulado <span aria-hidden="true">→</span>
                                </button>
                            </div>
                        </aside>
                    )}
                </div>
            </section>
        </main>
    );
}

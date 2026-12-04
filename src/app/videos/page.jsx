'use client';

import { ExternalLink, Play, Search, SearchX } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ScrollEffects from '@/components/ScrollEffects';
import { climateCrisis } from '../fonts';
import styles from './videos.module.css';
import TituloAnimado from '@/components/TituloAnimado';

// ===== Transição da hero: a clareira da floresta "fecha" até a main =====
// moitas escuras -> campina com florzinhas -> fundo da main.
// Mais altas nas bordas e baixas no meio: emolduram o mascote sem cobri-lo.

// 0 no meio da tela, 1 nas bordas
const distanciaDoMeio = (x) => Math.abs((2 * x) / 1440 - 1);

// moitas: uma fileira de círculos apoiada num "chão" que acompanha o topo deles
const MOITAS = Array.from({ length: 26 }, (_, i) => {
    const x = -20 + i * 60;
    const r = 34 + ((i * 7) % 5) * 5;
    const topo = 84 - 70 * distanciaDoMeio(x) ** 2;
    return [x, topo + r, r];
});

const caminhoMoitas =
    `M-60 130${MOITAS.map(([x, cy]) => `L${x} ${cy}`).join('')}L1500 130Z` +
    MOITAS.map(
        ([x, cy, r]) => `M${x - r} ${cy}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`,
    ).join('');

// florzinhas brancas como as da imagem, na beirada da campina
const FLORES = [70, 190, 330, 1110, 1240, 1370].map((x) => [
    x,
    104 - 34 * distanciaDoMeio(x) ** 2,
]);

const CAMADAS_FLORESTA = [
    { nome: 'moitas', path: caminhoMoitas },
    {
        nome: 'campina',
        path: 'M0 130V62C300 74 500 96 720 96s440-24 720-38V130Z',
        depois: (
            <g className={styles.flores}>
                {FLORES.map(([x, y]) => (
                    <g key={x}>
                        <circle cx={x} cy={y} r="6" />
                        <circle cx={x} cy={y} r="2.5" className={styles.miolo} />
                    </g>
                ))}
            </g>
        ),
    },
    {
        nome: 'clareira',
        path: 'M0 130V112c240-10 480 4 720-2s480-8 720 2v18Z',
    },
];

function TransicaoFloresta() {
    return CAMADAS_FLORESTA.map(({ nome, path, depois }) => (
        <div
            key={nome}
            className={`${styles.camada} ${styles[nome]}`}
            aria-hidden="true"
        >
            <svg viewBox="0 0 1440 130" preserveAspectRatio="none">
                <path d={path} />
                {depois}
            </svg>
            <span />
        </div>
    ));
}

const normalizar = (texto = '') =>
    texto
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase();

function converterYoutube(url) {
    if (!url) return '';
    try {
        const u = new URL(url);
        const host = u.hostname.replace(/^www\.|^m\./, '');
        let id = '';

        if (host === 'youtu.be') id = u.pathname.slice(1);
        else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
            if (u.pathname === '/watch') id = u.searchParams.get('v') ?? '';
            else if (/^\/(shorts|embed|live)\//.test(u.pathname))
                id = u.pathname.split('/')[2];
        }

        id = id.split(/[?&/]/)[0];
        return /^[\w-]{11}$/.test(id)
            ? `https://www.youtube.com/embed/${id}`
            : '';
    } catch {
        return '';
    }
}

export default function VideosPage() {
    const [videos, setVideos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(false);
    const [termo, setTermo] = useState('');
    const [temaAtivo, setTemaAtivo] = useState('todos');

    useEffect(() => {
        const controller = new AbortController();

        async function carregarVideos() {
            try {
                const resp = await fetch('/api/videoAulas', {
                    cache: 'no-store',
                    signal: controller.signal,
                });
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

                const dados = await resp.json();
                if (!Array.isArray(dados))
                    throw new Error('Formato inesperado.');
                setVideos(dados);
            } catch (error) {
                if (error.name === 'AbortError') return;
                console.error('Erro ao buscar vídeo aulas:', error.message);
                setErro(true);
            } finally {
                if (!controller.signal.aborted) setCarregando(false);
            }
        }

        carregarVideos();
        return () => controller.abort();
    }, []);

    const temas = [
        ...new Map(
            videos
                .filter((v) => v.temaNome)
                .map((v) => [String(v.temaId), v.temaNome]),
        ),
    ];

    const busca = normalizar(termo.trim());
    const filtrados = videos.filter((video) => {
        const doTema =
            temaAtivo === 'todos' || String(video.temaId) === temaAtivo;
        const daBusca =
            !busca ||
            normalizar(
                `${video.titulo} ${video.descricao} ${video.temaNome ?? ''}`,
            ).includes(busca);
        return doTema && daBusca;
    });

    let mensagemVazia = 'Nenhuma vídeo aula corresponde à busca.';
    if (erro)
        mensagemVazia =
            'Não foi possível carregar as vídeo aulas. Atualize a página.';
    else if (videos.length === 0)
        mensagemVazia = 'Nenhuma vídeo aula disponível.';

    return (
        <main className={styles.pagina}>
            <title>Vídeo Aulas | GeoGoats</title>

            <ScrollEffects />

            <header className={styles.hero}>
                <Navbar />
                <Image
                    src="/images/videos-hero.png"
                    alt="Globinho do GeoGoats segurando uma estrela numa floresta com coelhos, cervo e raposa"
                    width={1920}
                    height={807}
                    priority
                    unoptimized
                    className={styles.heroImage}
                />
                <div className={styles.heroConteudo}>
                    <TituloAnimado className={climateCrisis.className}>
                        VÍDEO AULAS
                    </TituloAnimado>
                </div>
                <TransicaoFloresta />
            </header>

            <section
                className={styles.conteudo}
                aria-labelledby="videos-titulo"
            >
                <div className={styles.sectionHeader}>
                    <div>
                        <span className={styles.sectionEyebrow}>
                            Estude no seu ritmo
                        </span>
                        <h2 id="videos-titulo">Vídeo aulas por tema</h2>
                        <p>
                            Revise os conteúdos antes de encarar os simulados.
                        </p>
                    </div>
                    {!carregando && (
                        <span className={styles.contagem}>
                            {filtrados.length}{' '}
                            {filtrados.length === 1 ? 'vídeo' : 'vídeos'}
                        </span>
                    )}
                </div>

                <label className={styles.searchWrapper}>
                    <Search size={19} aria-hidden="true" />
                    <input
                        type="search"
                        value={termo}
                        onChange={(e) => setTermo(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') setTermo('');
                        }}
                        placeholder="Buscar uma vídeo aula"
                        className={styles.searchInput}
                        aria-label="Buscar vídeo aula"
                    />
                </label>

                {temas.length > 0 && (
                    <fieldset className={styles.filtros}>
                        <legend className={styles.srOnly}>
                            Filtrar por tema
                        </legend>
                        {[['todos', 'Todos'], ...temas].map(([id, nome]) => (
                            <button
                                key={id}
                                type="button"
                                className={`${styles.chip} ${temaAtivo === id ? styles.chipAtivo : ''}`}
                                aria-pressed={temaAtivo === id}
                                onClick={() => setTemaAtivo(id)}
                            >
                                {nome}
                            </button>
                        ))}
                    </fieldset>
                )}

                {carregando ? (
                    <div className={styles.grid} aria-busy="true">
                        {['a', 'b', 'c', 'd', 'e', 'f'].map((chave) => (
                            <div
                                key={chave}
                                className={`${styles.card} ${styles.esqueleto}`}
                            >
                                <div className={styles.midia} />
                                <div className={styles.cardCorpo}>
                                    <span className={styles.linhaFake} />
                                    <span
                                        className={`${styles.linhaFake} ${styles.curta}`}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filtrados.length === 0 ? (
                    <p className={styles.semResultados}>
                        <SearchX size={20} aria-hidden="true" />
                        {mensagemVazia}
                    </p>
                ) : (
                    <div className={styles.grid}>
                        {filtrados.map((video) => {
                            const embed = converterYoutube(video.urlMidia);
                            return (
                                <article className={styles.card} key={video.id}>
                                    <div className={styles.midia}>
                                        {embed ? (
                                            <iframe
                                                src={embed}
                                                title={video.titulo}
                                                loading="lazy"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                referrerPolicy="strict-origin-when-cross-origin"
                                                allowFullScreen
                                            />
                                        ) : (
                                            <a
                                                href={video.urlMidia}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={styles.capa}
                                                aria-label={`Assistir ${video.titulo} no YouTube`}
                                            >
                                                <span className={styles.play}>
                                                    <Play
                                                        size={26}
                                                        fill="currentColor"
                                                    />
                                                </span>
                                            </a>
                                        )}
                                    </div>

                                    <div className={styles.cardCorpo}>
                                        {video.temaNome && (
                                            <span className={styles.cardTema}>
                                                {video.temaNome}
                                            </span>
                                        )}
                                        <h3 className={styles.cardTitulo}>
                                            {video.titulo}
                                        </h3>
                                        <p className={styles.cardTexto}>
                                            {video.descricao}
                                        </p>
                                        {video.urlMidia && (
                                            <a
                                                href={video.urlMidia}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={styles.cardLink}
                                            >
                                                Assistir no YouTube
                                                <ExternalLink
                                                    size={15}
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}

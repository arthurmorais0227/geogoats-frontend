import axios from 'axios';
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    ExternalLink,
    Newspaper,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { climateCrisis } from '@/app/fonts';
import CardNoticia from '@/components/CardNoticia';
import Navbar from '@/components/Navbar';
import styles from './detalhe.module.css';
import TituloAnimado from '@/components/TituloAnimado';

export const revalidate = 60;

const api = () => ({
    headers: { 'x-api-key': process.env.API_KEY },
    timeout: 30000,
});

// mesmo contorno de nuvens da Home / Vídeos
const contornoNuvem =
    'M0 760V130a63 63 0 1 1 100 52a101 101 0 0 1 170 109a56 56 0 1 1 95 30a123 123 0 0 1 220 108a66 66 0 1 1 115 24a96 96 0 0 1 180 67a59 59 0 1 1 105 7a123 123 0 0 1 240 51a67 67 0 1 1 120-8a48 48 0 0 1 95 18a57 57 0 1 1 100-18a85 85 0 0 1 170 2a56 56 0 1 1 95-29a111 111 0 0 1 220-29a70 70 0 1 1 115-48a93 93 0 0 1 180-46a67 67 0 1 1 105-59a130 130 0 0 1 240-99a82 82 0 1 1 120-83a53 53 0 0 1 95-49V760Z';

function CamadaNuvens({ className }) {
    return (
        <div
            className={`${styles.camadaNuvens} ${className}`}
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 2880 760"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <path d={contornoNuvem} />
            </svg>
            <span />
        </div>
    );
}

// Busca uma notícia pelo id. Retorna null quando ela não existe (404 da API).
async function buscarNoticia(id) {
    if (!/^\d+$/.test(id)) return null;

    try {
        const resp = await axios.get(
            `${process.env.API_URL}/noticias/${id}`,
            api(),
        );
        // a API responde { data: {...} }
        return resp.data?.data ?? resp.data ?? null;
    } catch (error) {
        if (error.response?.status === 404) return null;
        throw error;
    }
}

// Outras notícias (as mais recentes, sem a atual) para o fim da página
async function buscarOutras(idAtual, quantidade = 3) {
    try {
        const resp = await axios.get(`${process.env.API_URL}/noticias`, api());
        if (!Array.isArray(resp.data)) return [];
        return resp.data
            .filter((n) => String(n.id) !== String(idAtual))
            .sort(
                (a, b) =>
                    new Date(b.dataPublicacao).getTime() -
                    new Date(a.dataPublicacao).getTime(),
            )
            .slice(0, quantidade);
    } catch (error) {
        console.error('Erro ao buscar outras notícias:', error.message);
        return [];
    }
}

function formatarData(iso) {
    const data = iso ? new Date(iso) : null;
    if (!data || Number.isNaN(data.getTime())) return null;
    return new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'long',
        timeZone: 'UTC',
    }).format(data);
}

function urlSegura(valor) {
    if (typeof valor !== 'string' || !valor.trim()) return null;
    try {
        const url = new URL(valor.trim());
        return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

// ~200 palavras por minuto
function tempoDeLeitura(texto = '') {
    const palavras = texto.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(palavras / 200));
}

export async function generateMetadata({ params }) {
    const { id } = await params;
    const noticia = await buscarNoticia(id).catch(() => null);
    if (!noticia) return { title: 'Notícia não encontrada | GeoGoats' };
    return {
        title: `${noticia.titulo} | GeoGoats`,
        description: noticia.resumo,
    };
}

export default async function NoticiaDetalhe({ params }) {
    const { id } = await params;

    let noticia = null;
    let falhou = false;
    try {
        noticia = await buscarNoticia(id);
    } catch (error) {
        console.error(`Erro ao buscar a notícia ${id}:`, error.message);
        falhou = true;
    }

    if (!noticia && !falhou) notFound();

    const outras = falhou ? [] : await buscarOutras(id);

    const dataFormatada = formatarData(noticia?.dataPublicacao);
    const fonte =
        typeof noticia?.fonte === 'string' ? noticia.fonte.trim() : '';
    const urlFonte = urlSegura(fonte);
    const urlImagem = urlSegura(noticia?.urlImagem);
    const minutos = tempoDeLeitura(noticia?.conteudo);

    // parágrafos do conteúdo (linhas em branco separam os blocos)
    const paragrafos = (noticia?.conteudo ?? '')
        .split(/\n\s*\n|\r\n\s*\r\n/)
        .map((p) => p.trim())
        .filter(Boolean);

    return (
        <div className={styles.pagina}>
            {/* ===== Capa: foto da notícia em tela cheia ===== */}
            <header className={styles.hero}>
                <Navbar />

                {urlImagem ? (
                    <Image
                        src={urlImagem}
                        alt=""
                        fill
                        priority
                        unoptimized
                        sizes="100vw"
                        className={styles.heroImagem}
                    />
                ) : (
                    <div className={styles.heroSemImagem} aria-hidden="true" />
                )}
                <div className={styles.heroVeu} aria-hidden="true" />

                <div className={styles.heroConteudo}>
                    <Link href="/noticias" className={styles.voltar}>
                        <ArrowLeft size={16} aria-hidden="true" />
                        Notícias
                    </Link>

                    {falhou ? (
                        <h1 className={styles.titulo}>
                            Não foi possível carregar esta notícia
                        </h1>
                    ) : (
                        <>
                            <div className={styles.meta}>
                                {dataFormatada && (
                                    <time
                                        className={styles.chip}
                                        dateTime={noticia.dataPublicacao}
                                    >
                                        <CalendarDays
                                            size={15}
                                            aria-hidden="true"
                                        />
                                        {dataFormatada}
                                    </time>
                                )}
                                <span className={styles.chip}>
                                    <Clock size={15} aria-hidden="true" />
                                    {minutos} min de leitura
                                </span>
                            </div>

                            <TituloAnimado className={styles.titulo} porPalavra>
                                {noticia.titulo}
                            </TituloAnimado>

                            {noticia.resumo && (
                                <p className={styles.resumo}>
                                    {noticia.resumo}
                                </p>
                            )}
                        </>
                    )}
                </div>

                <CamadaNuvens className={styles.nuvensFundo} />
                <CamadaNuvens className={styles.nuvensFrente} />
            </header>

            <main className={styles.main}>
                {falhou ? (
                    <p className={styles.erro}>
                        A API não respondeu. Atualize a página para tentar
                        novamente.
                    </p>
                ) : (
                    <div className={styles.layout}>
                        {/* ===== Texto da notícia ===== */}
                        <article className={styles.artigo}>
                            {paragrafos.map((paragrafo, i) => (
                                <p
                                    key={paragrafo}
                                    className={
                                        i === 0 ? styles.primeiro : undefined
                                    }
                                >
                                    {paragrafo}
                                </p>
                            ))}
                        </article>

                        {/* ===== Lateral ===== */}
                        <aside className={styles.lateral}>
                            <div className={styles.cartao}>
                                <span className={styles.cartaoIcone}>
                                    <Newspaper size={22} aria-hidden="true" />
                                </span>
                                <span className={styles.cartaoRotulo}>
                                    Sobre esta notícia
                                </span>

                                <dl className={styles.detalhes}>
                                    {dataFormatada && (
                                        <div>
                                            <dt>Publicada em</dt>
                                            <dd>{dataFormatada}</dd>
                                        </div>
                                    )}
                                    <div>
                                        <dt>Leitura</dt>
                                        <dd>
                                            {minutos}{' '}
                                            {minutos === 1
                                                ? 'minuto'
                                                : 'minutos'}
                                        </dd>
                                    </div>
                                    {fonte && (
                                        <div>
                                            <dt>Fonte</dt>
                                            <dd>
                                                {urlFonte ? (
                                                    <a
                                                        href={urlFonte}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        {new URL(
                                                            urlFonte,
                                                        ).hostname.replace(
                                                            /^www\./,
                                                            '',
                                                        )}
                                                        <ExternalLink
                                                            size={13}
                                                            aria-hidden="true"
                                                        />
                                                    </a>
                                                ) : (
                                                    fonte
                                                )}
                                            </dd>
                                        </div>
                                    )}
                                </dl>

                                <Link href="/noticias" className={styles.botao}>
                                    <ArrowLeft size={17} aria-hidden="true" />
                                    Ver todas as notícias
                                </Link>
                            </div>
                        </aside>
                    </div>
                )}

                {/* ===== Mais notícias ===== */}
                {outras.length > 0 && (
                    <section
                        className={styles.mais}
                        aria-labelledby="mais-noticias"
                    >
                        <div className={styles.maisCabecalho}>
                            <h2
                                id="mais-noticias"
                                className={climateCrisis.className}
                            >
                                MAIS NOTÍCIAS
                            </h2>
                            <p>Continue explorando o mundo da Geografia.</p>
                        </div>
                        <div className={styles.cards}>
                            {outras.map((outra, indice) => (
                                <CardNoticia
                                    key={outra.id}
                                    indice={indice}
                                    {...outra}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

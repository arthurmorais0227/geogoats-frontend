import axios from 'axios';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    ChevronRight,
    Clock,
    ExternalLink,
    Lightbulb,
    ListOrdered,
    PlayCircle,
    Sparkles,
    Target,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { climateCrisis, dosis } from '@/app/fonts';
import Navbar from '@/components/Navbar';
import TituloAnimado from '@/components/TituloAnimado';
import { nomeDaArea } from '@/lib/areas';
import { converterYoutube } from '@/lib/youtube';
import styles from './materia.module.css';

export const revalidate = 60;

const api = () => ({
    headers: { 'x-api-key': process.env.API_KEY },
    timeout: 30000,
});

// mesmo contorno de nuvens da Home, Vídeos e Notícias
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

// Busca o tema completo pelo slug (GET /temas/slug/:slug).
// Retorna null só quando a API diz que o tema não existe.
async function buscarTema(slug) {
    if (!/^[a-z0-9-]+$/.test(slug)) return null;

    try {
        const resp = await axios.get(
            `${process.env.API_URL}/temas/slug/${slug}`,
            api(),
        );
        return resp.data?.data ?? null;
    } catch (error) {
        // 404 com JSON = tema não existe; 404 em HTML = rota ainda não publicada
        if (error.response?.status === 404 && error.response.data?.error) {
            return null;
        }
        throw error;
    }
}

// Outros temas para o fim da página (primeiro os da mesma área)
async function buscarOutrosTemas(temaAtual, quantidade = 3) {
    try {
        const resp = await axios.get(`${process.env.API_URL}/temas`, api());
        if (!Array.isArray(resp.data)) return [];
        return resp.data
            .filter((t) => t.slug !== temaAtual.slug)
            .sort(
                (a, b) =>
                    Number(b.area === temaAtual.area) -
                    Number(a.area === temaAtual.area),
            )
            .slice(0, quantidade);
    } catch (error) {
        console.error('Erro ao buscar outros temas:', error.message);
        return [];
    }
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

// "texto\n\noutro texto" → ['texto', 'outro texto']
const paragrafos = (texto = '') =>
    texto
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const tema = await buscarTema(slug).catch(() => null);
    if (!tema) return { title: 'Matéria não encontrada | GeoGoats' };
    return {
        title: `${tema.nome} | Matérias | GeoGoats`,
        description: tema.resumo,
        keywords: tema.palavrasChave,
    };
}

export default async function MateriaPage({ params }) {
    const { slug } = await params;

    let tema = null;
    let falhou = false;
    try {
        tema = await buscarTema(slug);
    } catch (error) {
        console.error(`Erro ao buscar o tema ${slug}:`, error.message);
        falhou = true;
    }

    if (!tema && !falhou) notFound();

    if (falhou) {
        return (
            <div className={styles.pagina}>
                <header className={`${styles.hero} ${styles.heroSimples}`}>
                    <Navbar />
                </header>
                <main className={styles.main}>
                    <p className={styles.erro}>
                        Não foi possível carregar esta matéria agora. Atualize a
                        página para tentar novamente.
                    </p>
                    <Link href="/materias" className={styles.botao}>
                        <ArrowLeft size={17} aria-hidden="true" />
                        Voltar para Matérias
                    </Link>
                </main>
            </div>
        );
    }

    const outros = await buscarOutrosTemas(tema);
    const secoes = tema.secoes ?? [];
    const conceitos = tema.conceitos ?? [];
    const fontes = tema.fontes ?? [];
    const pontosResumo = tema.pontosResumo ?? [];
    const palavrasChave = tema.palavrasChave ?? [];
    const urlImagem = urlSegura(tema.urlImagem);
    const video = (tema.videos ?? [])
        .map((v) => ({ ...v, embed: converterYoutube(v.urlMidia) }))
        .find((v) => v.embed);

    // itens do sumário (só o que existe neste tema)
    const sumario = [
        { id: 'introducao', titulo: 'Introdução' },
        ...secoes.map((s, i) => ({ id: `secao-${i + 1}`, titulo: s.titulo })),
        conceitos.length > 0 && { id: 'conceitos', titulo: 'Conceitos-chave' },
        pontosResumo.length > 0 && { id: 'resumo', titulo: 'Resumo' },
        video && { id: 'video', titulo: 'Videoaula' },
        fontes.length > 0 && { id: 'fontes', titulo: 'Fontes' },
    ].filter(Boolean);

    return (
        <div className={styles.pagina}>
            {/* ===== Capa ===== */}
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
                    <nav aria-label="Você está em" className={styles.trilha}>
                        <Link href="/materias">Matérias</Link>
                        <ChevronRight size={14} aria-hidden="true" />
                        <span>{nomeDaArea(tema.area)}</span>
                    </nav>

                    <TituloAnimado
                        className={`${styles.titulo} ${climateCrisis.className}`}
                    >
                        {tema.nome}
                    </TituloAnimado>

                    {tema.resumo && (
                        <p className={styles.resumoCapa}>{tema.resumo}</p>
                    )}

                    <div className={styles.meta}>
                        <span className={styles.chip}>
                            <BookOpen size={15} aria-hidden="true" />
                            {nomeDaArea(tema.area)}
                        </span>
                        <span className={styles.chip}>
                            <Clock size={15} aria-hidden="true" />
                            {tema.tempoLeitura ?? 5} min de leitura
                        </span>
                    </div>
                </div>

                <CamadaNuvens className={styles.nuvensFundo} />
                <CamadaNuvens className={styles.nuvensFrente} />
            </header>

            <main className={styles.main}>
                <div className={styles.layout}>
                    {/* ===== Sumário ===== */}
                    <aside className={styles.lateral}>
                        <nav
                            className={styles.sumario}
                            aria-labelledby="sumario-titulo"
                        >
                            <h2 id="sumario-titulo" className={dosis.className}>
                                <ListOrdered size={18} aria-hidden="true" />
                                Tópicos desta matéria
                            </h2>
                            <ol>
                                {sumario.map((item) => (
                                    <li key={item.id}>
                                        <a href={`#${item.id}`}>
                                            {item.titulo}
                                        </a>
                                    </li>
                                ))}
                            </ol>
                        </nav>

                        <Link href="/simulado" className={styles.botao}>
                            <Target size={17} aria-hidden="true" />
                            Fazer o simulado
                        </Link>
                    </aside>

                    {/* ===== Texto ===== */}
                    <article className={styles.artigo}>
                        <section id="introducao" className={styles.bloco}>
                            {paragrafos(tema.introducao).map((p, i) => (
                                <p
                                    key={p}
                                    className={
                                        i === 0 ? styles.lead : undefined
                                    }
                                >
                                    {p}
                                </p>
                            ))}
                        </section>

                        {secoes.map((secao, i) => {
                            const imagemSecao = urlSegura(secao.urlImagem);
                            return (
                                <section
                                    key={secao.id ?? secao.titulo}
                                    id={`secao-${i + 1}`}
                                    className={styles.bloco}
                                >
                                    <h2 className={dosis.className}>
                                        <span className={styles.numero}>
                                            {i + 1}
                                        </span>
                                        {secao.titulo}
                                    </h2>

                                    {paragrafos(secao.conteudo).map((p) => (
                                        <p key={p}>{p}</p>
                                    ))}

                                    {imagemSecao && (
                                        <figure className={styles.figura}>
                                            <Image
                                                src={imagemSecao}
                                                alt={secao.legendaImagem ?? ''}
                                                width={1200}
                                                height={675}
                                                unoptimized
                                            />
                                            {secao.legendaImagem && (
                                                <figcaption>
                                                    {secao.legendaImagem}
                                                </figcaption>
                                            )}
                                        </figure>
                                    )}

                                    {secao.saibaMais && (
                                        <aside className={styles.saibaMais}>
                                            <strong className={dosis.className}>
                                                <Lightbulb
                                                    size={18}
                                                    aria-hidden="true"
                                                />
                                                Saiba mais
                                            </strong>
                                            <p>{secao.saibaMais}</p>
                                        </aside>
                                    )}
                                </section>
                            );
                        })}

                        {conceitos.length > 0 && (
                            <section id="conceitos" className={styles.bloco}>
                                <h2 className={dosis.className}>
                                    Conceitos-chave
                                </h2>
                                <dl className={styles.conceitos}>
                                    {conceitos.map((c) => (
                                        <div key={c.id ?? c.termo}>
                                            <dt className={dosis.className}>
                                                {c.termo}
                                            </dt>
                                            <dd>{c.definicao}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </section>
                        )}

                        {tema.curiosidade && (
                            <aside className={styles.curiosidade}>
                                <span className={styles.curiosidadeIcone}>
                                    <Sparkles size={22} aria-hidden="true" />
                                </span>
                                <div>
                                    <strong className={dosis.className}>
                                        Você sabia?
                                    </strong>
                                    <p>{tema.curiosidade}</p>
                                </div>
                            </aside>
                        )}

                        {pontosResumo.length > 0 && (
                            <section id="resumo" className={styles.bloco}>
                                <h2 className={dosis.className}>Resumo</h2>
                                <ul className={styles.resumo}>
                                    {pontosResumo.map((ponto) => (
                                        <li key={ponto}>
                                            <CheckCircle2
                                                size={19}
                                                aria-hidden="true"
                                            />
                                            {ponto}
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {video && (
                            <section id="video" className={styles.bloco}>
                                <h2 className={dosis.className}>
                                    <PlayCircle size={22} aria-hidden="true" />
                                    Videoaula
                                </h2>
                                <div className={styles.video}>
                                    <iframe
                                        src={video.embed}
                                        title={video.titulo}
                                        loading="lazy"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        referrerPolicy="strict-origin-when-cross-origin"
                                        allowFullScreen
                                    />
                                </div>
                                <p className={styles.videoTitulo}>
                                    {video.titulo}
                                </p>
                            </section>
                        )}

                        {palavrasChave.length > 0 && (
                            <ul
                                className={styles.palavras}
                                aria-label="Palavras-chave"
                            >
                                {palavrasChave.map((p) => (
                                    <li key={p}>#{p}</li>
                                ))}
                            </ul>
                        )}

                        {(fontes.length > 0 || tema.creditoImagem) && (
                            <section id="fontes" className={styles.fontes}>
                                {fontes.length > 0 && (
                                    <>
                                        <h2 className={dosis.className}>
                                            Fontes
                                        </h2>
                                        <ul>
                                            {fontes.map((f) => {
                                                const url = urlSegura(f.url);
                                                return (
                                                    <li key={f.id ?? f.titulo}>
                                                        {url ? (
                                                            <a
                                                                href={url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                {f.titulo}
                                                                <ExternalLink
                                                                    size={13}
                                                                    aria-hidden="true"
                                                                />
                                                            </a>
                                                        ) : (
                                                            f.titulo
                                                        )}
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </>
                                )}
                                {tema.creditoImagem && (
                                    <p className={styles.credito}>
                                        Imagem de capa: {tema.creditoImagem}
                                    </p>
                                )}
                            </section>
                        )}
                    </article>
                </div>

                {/* ===== Chamada para o simulado ===== */}
                <section className={styles.chamada}>
                    <div>
                        <h2 className={dosis.className}>
                            Pronto para testar o que aprendeu?
                        </h2>
                        <p>
                            Responda às questões de {tema.nome} no simulado e
                            veja quantas você acerta.
                        </p>
                    </div>
                    <Link href="/simulado" className={styles.botaoClaro}>
                        Ir para o simulado
                        <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                </section>

                {/* ===== Outros temas ===== */}
                {outros.length > 0 && (
                    <section
                        className={styles.outros}
                        aria-labelledby="outros-temas"
                    >
                        <h2 id="outros-temas" className={dosis.className}>
                            Continue estudando
                        </h2>
                        <div className={styles.outrosGrid}>
                            {outros.map((outro) => (
                                <Link
                                    key={outro.slug}
                                    href={`/materias/${outro.slug}`}
                                    className={styles.outroCard}
                                >
                                    <span className={styles.outroArea}>
                                        {nomeDaArea(outro.area)}
                                    </span>
                                    <strong className={dosis.className}>
                                        {outro.nome}
                                    </strong>
                                    {outro.resumo && <p>{outro.resumo}</p>}
                                    <span className={styles.outroLink}>
                                        Estudar <ArrowRight size={15} />
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

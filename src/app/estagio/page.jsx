import axios from 'axios';
import Image from 'next/image';
import {
    Compass,
    FileText,
    Flag,
    Handshake,
    MapIcon,
    ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import ScrollEffects from '@/components/ScrollEffects';
import CardEstagio from '@/components/CardEstagio';
import { climateCrisis, dosis, kalam } from '../fonts';
import styles from './estagio.module.css';
import TituloAnimado from '@/components/TituloAnimado';

export const revalidate = 60;

export const metadata = {
    title: 'Estágios | GeoGoats',
    description: 'Informações sobre estágio e direitos de estudantes.',
};

// ===== Transição da hero: o canal da imagem continua até a main =====
// água escura -> água clara com vitórias-régias -> margem (fundo da main).
// As ondas têm 2880 de largura (duas vezes a tela) e se repetem a cada 1440:
// a animação anda metade do SVG e volta pro começo sem emenda.

// onda "senoidal" feita de curvas: amp = altura, periodo = largura de uma onda
const onda = (y, amp, periodo) =>
    `M0 60V${y}q${periodo / 4} ${-amp} ${periodo / 2} 0` +
    `t${periodo / 2} 0`.repeat((2880 / periodo) * 2 - 1) +
    'V60Z';

// repete cada elemento nas duas metades da onda
const nasDuasMetades = (lista) => lista.flatMap((x) => [x, x + 1440]);

// vitória-régia vista de lado: elipse com o "cortezinho" da folha
const vitoriaRegia = (x, y, r) => {
    const ry = r * 0.36;
    const ponto = (graus) => {
        const rad = (graus * Math.PI) / 180;
        return `${x + r * Math.cos(rad)} ${y - ry * Math.sin(rad)}`;
    };
    return `M${x} ${y}L${ponto(8)}A${r} ${ry} 0 1 1 ${ponto(42)}Z`;
};

const REGIAS = [
    [160, 30, 30],
    [560, 34, 20],
    [930, 28, 26],
    [1250, 33, 18],
];

// brilhos do sol na água
const BRILHOS = [90, 420, 700, 1010, 1300];

const CAMADAS = [
    {
        nome: 'aguaFundo',
        path: onda(30, 9, 360),
        extra: (
            <g className={styles.brilho}>
                {nasDuasMetades(BRILHOS).map((x) => (
                    <path key={x} d={`M${x} 44h46m20 0h12`} />
                ))}
            </g>
        ),
    },
    {
        nome: 'aguaFrente',
        path: onda(30, 12, 480),
        // desenhadas depois da água: ficam boiando por cima
        depois: (
            <g className={styles.regia}>
                {REGIAS.flatMap(([x, y, r]) =>
                    [x, x + 1440].map((px) => (
                        <path key={px} d={vitoriaRegia(px, y, r)} />
                    )),
                )}
            </g>
        ),
    },
    {
        nome: 'margem',
        path: onda(32, 6, 720),
    },
];

function TransicaoCanal() {
    return CAMADAS.map(({ nome, path, extra, depois }) => (
        <div
            key={nome}
            className={`${styles.camada} ${styles[nome]}`}
            aria-hidden="true"
        >
            <svg viewBox="0 0 2880 60" preserveAspectRatio="none">
                {extra}
                <path d={path} />
                {depois}
            </svg>
            <span />
        </div>
    ));
}

// etiqueta no topo de cada nota do mural ("Missão 1", "Fique ligado"...)
function Etiqueta({ Icone, children }) {
    return (
        <span className={`${styles.etiqueta} ${dosis.className}`}>
            <Icone size={13} strokeWidth={2.4} aria-hidden="true" />
            {children}
        </span>
    );
}

export default async function EstagioPage() {
    let estagios = [];
    let carregamentoFalhou = false;

    try {
        if (!process.env.API_URL || !process.env.API_KEY) {
            throw new Error(
                'Configure API_URL e API_KEY para carregar estágios.',
            );
        }

        const resposta = await axios.get(`${process.env.API_URL}/estagios`, {
            headers: { 'x-api-key': process.env.API_KEY },
            timeout: 30000,
        });

        if (!Array.isArray(resposta.data)) {
            throw new Error(
                'A API de estágios retornou um formato inesperado.',
            );
        }

        estagios = resposta.data;
    } catch (error) {
        const nenhumEstagioEncontrado =
            axios.isAxiosError(error) &&
            error.response?.status === 400 &&
            error.response.data?.message === 'Nenhum registro encontrado.';

        if (!nenhumEstagioEncontrado) {
            console.error('Erro ao buscar estágios:', error.message);
            carregamentoFalhou = true;
        }
    }

    return (
        <>
            <ScrollEffects />

            <header className={styles.hero}>
                <Navbar />
                <Image
                    src="/images/estagio-hero.png"
                    alt="Mascote do GeoGoats andando numa ponte sobre um canal, com a cidade ao fundo"
                    width={1881}
                    height={836}
                    priority
                    unoptimized
                    className={styles.heroImage}
                />
                <div className={styles.heroContent}>
                    <TituloAnimado className={climateCrisis.className}>
                        ESTÁGIOS
                    </TituloAnimado>
                </div>
                <TransicaoCanal />
            </header>

            <main className={styles.main}>
                <section
                    className={`${styles.mural} ${kalam.className}`}
                    aria-label="Mural de estágios"
                >
                    <article className={`${styles.nota} ${styles.notaMissao}`}>
                        <span className={styles.tachinha} aria-hidden="true" />
                        <Etiqueta Icone={Compass}>Missão 1</Etiqueta>
                        <h2>Descobrir o que é estágio</h2>
                        <Image
                            src="/images/mochila.png"
                            alt="Ilustração de uma mochila"
                            width={1080}
                            height={1080}
                            className={styles.mochila}
                        />
                        <p className={styles.legenda}>
                            Experiência de aprendizado no trabalho real, ligada
                            ao seu curso.
                        </p>
                    </article>

                    <article
                        className={`${styles.nota} ${styles.notaDireitos}`}
                    >
                        <span className={styles.tachinha} aria-hidden="true" />
                        <Etiqueta Icone={ShieldCheck}>Fique ligado</Etiqueta>
                        <h2>Seus direitos no estágio</h2>
                        <ul>
                            <li>Até 6h por dia / 30h semanais</li>
                            <li>
                                Bolsa e auxílio-transporte no estágio não
                                obrigatório
                            </li>
                            <li>Seguro contra acidentes</li>
                            <li>Recesso de 30 dias por ano</li>
                            <li>
                                Supervisor na empresa e orientador na escola
                            </li>
                        </ul>
                    </article>

                    <article className={`${styles.nota} ${styles.notaAmarela}`}>
                        <span className={styles.tachinha} aria-hidden="true" />
                        <Etiqueta Icone={MapIcon}>Missão 2</Etiqueta>
                        <h2>Explorar as áreas de atuação</h2>
                        <ul>
                            <li>
                                Mapeamento, Cartografia e Geoprocessamento (SIG)
                            </li>
                            <li>Licenciamento e consultoria ambiental</li>
                            <li>Planejamento urbano e defesa civil</li>
                        </ul>
                    </article>

                    <article className={`${styles.nota} ${styles.notaAzul}`}>
                        <span className={styles.tachinha} aria-hidden="true" />
                        <Etiqueta Icone={FileText}>Missão 3</Etiqueta>
                        <h2>Preparar seu equipamento (currículo)</h2>
                        <ul>
                            <li>
                                Destaque projetos escolares e feiras de ciências
                            </li>
                            <li>
                                Liste ferramentas digitais (Excel, Google Earth,
                                QGIS)
                            </li>
                            <li>
                                Mostre interesse por atualidades, meio ambiente
                                e trabalho em equipe
                            </li>
                        </ul>
                    </article>

                    <article className={`${styles.nota} ${styles.notaBranca}`}>
                        <span className={styles.tachinha} aria-hidden="true" />
                        <Etiqueta Icone={Handshake}>Missão 4</Etiqueta>
                        <h2>Conquistar a vaga</h2>
                        <ul>
                            <li>
                                Pesquise sobre a empresa antes da entrevista
                            </li>
                            <li>Mostre curiosidade e vontade de aprender</li>
                            <li>
                                Ninguém espera que você saiba tudo no primeiro
                                dia!
                            </li>
                        </ul>
                    </article>

                    <article className={`${styles.nota} ${styles.notaLarga}`}>
                        <span className={styles.tachinha} aria-hidden="true" />
                        <Etiqueta Icone={Flag}>Missão final</Etiqueta>
                        <h2>Onde encontrar oportunidades?</h2>
                        <ul className={styles.listaDuasColunas}>
                            <li>
                                <strong>Agentes de integração:</strong> CIEE,
                                IEL, Nube e Super Estágios (cadastro gratuito)
                            </li>
                            <li>
                                <strong>Órgãos públicos:</strong> prefeituras,
                                secretarias de meio ambiente, IBGE e Defesa
                                Civil
                            </li>
                            <li>
                                <strong>Setor privado:</strong> consultorias
                                ambientais, geotecnologia, agronegócio e escolas
                            </li>
                            <li>
                                <strong>Dica extra:</strong> fique de olho no
                                mural da sua escola ou faculdade!
                            </li>
                        </ul>
                    </article>
                </section>

                <aside
                    className={styles.saudacao}
                    aria-label="Dica sobre estágios"
                >
                    <div className={styles.mascote}>
                        <Image
                            src="/images/mascote-pidao.webp"
                            alt="Mascote GeoGoats"
                            width={150}
                            height={150}
                            className={styles.mascoteImage}
                        />
                    </div>
                    <div className={`${styles.balao} ${dosis.className}`}>
                        O estágio é a sua primeira expedição no mercado de
                        trabalho! Complete as missões acima para preparar sua
                        mochila e boa viagem!
                    </div>
                </aside>

                <section
                    className={styles.oportunidades}
                    aria-labelledby="oportunidades-title"
                >
                    <h2 id="oportunidades-title" className={dosis.className}>
                        Oportunidades de estágio
                    </h2>

                    {carregamentoFalhou ? (
                        <p className={styles.mensagemEstagios} role="alert">
                            Não foi possível carregar as oportunidades agora.
                        </p>
                    ) : estagios.length === 0 ? (
                        <p className={styles.mensagemEstagios} role="status">
                            Nenhuma oportunidade de estágio disponível no
                            momento.
                        </p>
                    ) : (
                        <div className={styles.estagiosGrid}>
                            {estagios.map((estagio) => (
                                <CardEstagio
                                    key={estagio.id}
                                    estagio={estagio}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </>
    );
}

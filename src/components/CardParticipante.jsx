import styles from '@/app/sobre/sobre.module.css';

// Tons do site para o círculo da inicial (cada pessoa ganha sempre a mesma cor)
const CORES = [
    ['#2e9e5b', '#1d6b3e'],
    ['#3fb8a0', '#1f7a6a'],
    ['#7cc36b', '#3f8a35'],
    ['#4aa3c9', '#2a6f8f'],
    ['#b5c94a', '#7a8a25'],
];

function corDoNome(nome) {
    let soma = 0;
    for (const letra of nome) soma += letra.codePointAt(0);
    return CORES[soma % CORES.length];
}

// LGPD: sem fotos dos integrantes, só a inicial do nome
export default function CardParticipante({ participante }) {
    const nome = participante.nome?.trim() || '?';
    const inicial = nome.charAt(0).toLocaleUpperCase('pt-BR');
    const [cor1, cor2] = corDoNome(nome);

    return (
        <article className={styles.participante} data-revelar="card">
            <div
                className={styles.inicial}
                style={{
                    background: `linear-gradient(135deg, ${cor1}, ${cor2})`,
                }}
                aria-hidden="true"
            >
                {inicial}
            </div>
            <h3>{nome}</h3>
            <p>{participante.curso}</p>
            <span>{participante.idade} anos</span>
        </article>
    );
}

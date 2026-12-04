import {
    Clock,
    Compass,
    Earth,
    Globe,
    Leaf,
    Map as MapIcon,
    Mountain,
    Users,
} from 'lucide-react';
import Link from 'next/link';
import styles from '@/app/materias/materias.module.css';
import { nomeDaArea } from '@/lib/areas';

const iconesTema = [Mountain, Users, MapIcon, Globe, Compass, Leaf, Earth];

// Card de um tema na página Matérias. "Estudar este tema" leva para a
// página da matéria (/materias/[slug]).
export default function CardTema({ tema, indice }) {
    const Icon = iconesTema[indice % iconesTema.length];
    // "resumo" é o texto curto feito para o card; "descricao" fica de reserva
    const texto = tema.resumo || tema.descricao;

    return (
        <article className={styles.card} data-revelar>
            <span className={styles.cardIcon}>
                <Icon size={28} aria-hidden="true" />
            </span>
            <h3>{tema.nome}</h3>
            {texto && <p>{texto}</p>}

            <ul className={styles.topics} aria-label={`Sobre ${tema.nome}`}>
                {tema.area && <li>{nomeDaArea(tema.area)}</li>}
                {tema.tempoLeitura && (
                    <li>
                        <Clock size={12} aria-hidden="true" />{' '}
                        {tema.tempoLeitura} min
                    </li>
                )}
            </ul>

            <Link
                href={`/materias/${tema.slug}`}
                className={styles.cardAction}
                aria-label={`Estudar ${tema.nome}`}
            >
                Estudar este tema <span aria-hidden="true">→</span>
            </Link>
        </article>
    );
}

import { Climate_Crisis, Dosis, Kalam } from 'next/font/google';

// fonte dos títulos das páginas (usar com font-weight: 400, ela só tem esse peso)
export const climateCrisis = Climate_Crisis({ subsets: ['latin'] });

// fonte arredondada dos subtítulos e cards (Carreiras, Estágio)
export const dosis = Dosis({ subsets: ['latin'], weight: ['600', '700', '800'] });

// letra "escrita à mão" das notas do mural de Estágio
export const kalam = Kalam({ subsets: ['latin'], weight: ['400', '700'] });

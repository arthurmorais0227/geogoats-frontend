// Nome de cada área (enum Area do Prisma) para mostrar na tela
export const NOMES_AREAS = {
    FISICA: 'Geografia Física',
    HUMANA: 'Geografia Humana',
    CARTOGRAFIA: 'Cartografia',
};

export const nomeDaArea = (area) => NOMES_AREAS[area] ?? 'Geografia';

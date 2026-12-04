import axios from 'axios';
import { NextResponse } from 'next/server';

export const revalidate = 60;

export async function GET() {
    // evita "//videoAulas" quando o API_URL termina com "/"
    const base = process.env.API_URL?.replace(/\/+$/, '');
    const headers = { 'x-api-key': process.env.API_KEY };

    try {
        const [videosResp, temasResp] = await Promise.all([
            axios.get(`${base}/videoAulas`, { headers, timeout: 30000 }),
            axios
                .get(`${base}/temas`, { headers, timeout: 30000 })
                .catch(() => null),
        ]);

        if (!Array.isArray(videosResp.data)) {
            throw new Error(
                'A API de vídeo aulas retornou um formato inesperado.',
            );
        }
        const temas = Array.isArray(temasResp?.data) ? temasResp.data : [];
        const videos = videosResp.data.map((video) => {
            const tema = temas.find(
                (t) => String(t.id) === String(video.temaId),
            );
            return {
                ...video,
                temaNome: tema?.nome ?? null,
                temaSlug: tema?.slug ?? null,
            };
        });

        return NextResponse.json(videos);
    } catch (error) {
        console.error(
            'Erro ao buscar vídeo aulas:',
            error.response?.status,
            error.message,
        );
        return NextResponse.json(
            { error: 'Não foi possível carregar as vídeo aulas.' },
            { status: 502 },
        );
    }
}

// Converte links do YouTube (watch, youtu.be, shorts, embed, live) para o
// formato de incorporação (embed). Links que não apontam para um vídeo
// (ex.: página de busca) retornam ''.
export function converterYoutube(url) {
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

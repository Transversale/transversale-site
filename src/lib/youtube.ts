// Vidéos YouTube intégrées : extraction de l'identifiant depuis les formes d'adresse courantes,
// et adresse d'intégration « sans cookies » (youtube-nocookie.com).
const ID = /^[A-Za-z0-9_-]{11}$/;
const HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']);

/** Identifiant (11 caractères) d'une adresse YouTube, ou `null` si l'adresse n'est pas une vidéo YouTube valide. */
export function youtubeId(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const host = url.hostname.toLowerCase();
  let candidate: string | null | undefined;
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    candidate = url.pathname.split('/')[1];
  } else if (HOSTS.has(host)) {
    const [first, second] = url.pathname.split('/').filter(Boolean);
    if (first === 'watch') candidate = url.searchParams.get('v');
    else if (first === 'embed' || first === 'shorts' || first === 'live' || first === 'v') candidate = second;
  } else {
    return null;
  }
  return candidate && ID.test(candidate) ? candidate : null;
}

export const isYoutubeUrl = (input: unknown): boolean => youtubeId(input) !== null;

/** Adresse d'intégration respectueuse de la vie privée, ou `null` si l'adresse n'est pas valide. */
export function youtubeEmbedUrl(input: unknown): string | null {
  const id = youtubeId(input);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

/** Vidéos { url, title } → { src, title } prêtes pour une iframe ; les adresses invalides sont ignorées. */
export function youtubeClips(videos: { url: string; title: string }[]): { src: string; title: string }[] {
  return videos.flatMap((v) => {
    const src = youtubeEmbedUrl(v.url);
    return src ? [{ src, title: v.title }] : [];
  });
}

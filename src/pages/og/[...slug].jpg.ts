// Cartes de partage : /og/<page>-<empreinte>.jpg, une par page (voir src/lib/og.ts).
import type { APIRoute, GetStaticPaths } from 'astro';
import { getOgTargets, renderOg } from '../../lib/og.ts';

export const getStaticPaths = (async () => {
  const targets = await getOgTargets();
  return [...targets.values()].map((target) => ({
    params: { slug: target.path.slice('/og/'.length, -'.jpg'.length) },
    props: { target },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderOg(props.target)), { headers: { 'Content-Type': 'image/jpeg' } });

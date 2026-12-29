// Accueil, « À la une » : si l'emplacement montre un événement, on garde celui qui n'est pas passé au moment où la page
// s'ouvre (Bruxelles), pas au moment du build. Le build rend tous les candidats (un seul visible) ; ici on ne fait que
// changer lequel est visible. Rien n'est supprimé. Même règle que le build (pickFeaturedEvent, src/lib/events.ts).
import { pickFeaturedEvent } from '../lib/events.ts';

const blocks = [...document.querySelectorAll<HTMLElement>('[data-une-event]')];
if (blocks.length > 0) {
  const chosen = blocks.find((b) => b.dataset.uneChosen !== undefined)?.dataset.uneEvent;
  const id = pickFeaturedEvent(
    chosen,
    blocks.map((b) => ({
      id: b.dataset.uneEvent ?? '',
      start: b.dataset.uneStart ?? '',
      last: b.dataset.uneLast ?? '',
      featured: b.dataset.uneFeatured !== undefined,
    })),
  );
  for (const b of blocks) b.hidden = b.dataset.uneEvent !== id;
}

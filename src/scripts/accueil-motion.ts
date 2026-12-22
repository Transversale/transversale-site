// Accueil : parallaxe, apparitions et tracé de la barre, en JS léger (requestAnimationFrame + transform translate3d).
// Marche dans Firefox, Chromium et Safari. Seuls les éléments visibles (IntersectionObserver) sont recalculés.
//
// Attributs posés dans src/pages/index.astro :
//   data-px="0.45"        vitesse de retard d'un plan (0 = suit la page, 1 = immobile) ; data-px-m pour < 1024 px
//   data-px-free          pas de butée (colonnes de projets qui glissent entre elles)
//   data-px-mode="top"    plan du héros : il descend avec le défilement depuis le haut de la page
//   data-px-copy          texte du héros : il monte un peu plus vite et s'efface
//   data-scrub            la grande barre de l'asbl : elle se trace selon la progression du défilement (--p)
//   data-reveal           bloc qui apparaît quand il entre dans l'écran (classe .is-in, voir accueil.css)
// Mouvement réduit (prefers-reduced-motion) : ni parallaxe ni tracé au défilement ; les blocs apparaissent en fondu.

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 1023px)');

type Layer = {
  el: HTMLElement;
  box: HTMLElement;
  speed: number;
  speedNarrow: number;
  mode: 'center' | 'top' | 'copy' | 'scrub';
  max: number; // déplacement maximal (px) avant de laisser voir un bord
  visible: boolean;
};

const layers: Layer[] = [];
const byBox = new Map<Element, Layer[]>();

function add(el: HTMLElement, mode: Layer['mode']) {
  const box = (el.closest('[data-px-box]') as HTMLElement) ?? (el.parentElement as HTMLElement);
  const speed = parseFloat(el.dataset.px ?? '0');
  const layer: Layer = { el, box, speed, speedNarrow: parseFloat(el.dataset.pxM ?? String(speed)), mode, max: Infinity, visible: false };
  layers.push(layer);
  if (!byBox.has(box)) byBox.set(box, []);
  byBox.get(box)!.push(layer);
}

document.querySelectorAll<HTMLElement>('[data-px]:not([data-px-copy])').forEach((el) => add(el, el.dataset.pxMode === 'top' ? 'top' : 'center'));
document.querySelectorAll<HTMLElement>('[data-px-copy]').forEach((el) => add(el, 'copy'));
document.querySelectorAll<HTMLElement>('[data-scrub]').forEach((el) => add(el, 'scrub'));

function measure() {
  for (const l of layers) {
    // un plan plus grand que son cadre peut glisser de la moitié de l'écart, pas plus (offsetHeight ignore le transform)
    l.max = l.mode === 'center' && !('pxFree' in l.el.dataset) ? Math.max(0, (l.el.offsetHeight - l.box.clientHeight) / 2) : Infinity;
  }
}

let ticking = false;
function update() {
  ticking = false;
  if (reduce.matches) return;
  const vh = innerHeight;
  const y = scrollY;
  const small = narrow.matches;
  // lectures d'abord, écritures ensuite
  const reads = layers.map((l) => (l.visible ? l.box.getBoundingClientRect() : null));
  layers.forEach((l, i) => {
    const r = reads[i];
    if (!r) return;
    const s = small ? l.speedNarrow : l.speed;
    if (l.mode === 'center') {
      const offset = (vh / 2 - (r.top + r.height / 2)) * s;
      const t = Math.max(-l.max, Math.min(l.max, offset));
      l.el.style.transform = `translate3d(0, ${t.toFixed(1)}px, 0)`;
    } else if (l.mode === 'top') {
      const t = Math.min(y, vh * 1.5) * s;
      l.el.style.transform = `translate3d(0, ${t.toFixed(1)}px, 0)`;
    } else if (l.mode === 'copy') {
      const k = Math.min(y, vh) ;
      l.el.style.transform = `translate3d(0, ${(-k * s).toFixed(1)}px, 0)`;
      l.el.style.opacity = String(Math.max(0, 1 - k / (vh * 0.85)));
    } else {
      // la barre se trace entre le moment où le haut de la section passe à 90 % de l'écran et celui où il passe à 20 %
      const p = Math.max(0, Math.min(1, (vh * 0.9 - r.top) / (vh * 0.7)));
      l.el.style.setProperty('--p', p.toFixed(3));
    }
  });
}
const schedule = () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
};

function reset() {
  for (const l of layers) {
    l.el.style.transform = '';
    l.el.style.opacity = '';
    l.el.style.removeProperty('--p');
  }
}

function applyPreference() {
  root.classList.toggle('acc-rm', reduce.matches);
  if (reduce.matches) reset();
  else {
    measure();
    schedule();
  }
}

// n'animer que ce qui est près de l'écran
const seen = new IntersectionObserver(
  (entries) => {
    for (const e of entries) for (const l of byBox.get(e.target) ?? []) l.visible = e.isIntersecting;
    schedule();
  },
  { rootMargin: '25% 0px 25% 0px' },
);
byBox.forEach((_, box) => seen.observe(box));

// apparitions : une fois entrées, elles restent
const reveals = document.querySelectorAll<HTMLElement>('[data-reveal]');
const appear = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      appear.unobserve(e.target);
    }
  },
  { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
);
reveals.forEach((el) => appear.observe(el));
root.classList.add('acc-ready');

addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', () => {
  measure();
  schedule();
});
addEventListener('load', () => {
  measure();
  schedule();
});
reduce.addEventListener('change', applyPreference);
narrow.addEventListener('change', () => {
  measure();
  schedule();
});
applyPreference();

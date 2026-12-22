# Transversale asbl — site

Site statique Astro de Transversale asbl, édité par l'équipe via Pages CMS et servi par Cloudflare Workers (static assets). Ce README s'adresse à la personne qui reprend le dépôt. Le site est en français uniquement.

Démo en ligne : https://transversale.aubuscule.com. Dépôt : `github.com/Transversale/transversale-site`.

## Avant de commencer

Node ≥ 22.12 (`engines` dans `package.json` ; `.nvmrc` indique 22).

```sh
npm install
```

## Commandes

```sh
npm run dev      # serveur de développement, http://localhost:4321
npm test         # node --test test/ : schémas de contenu, filtrage des événements passés
npm run build    # génère dist/
npm run preview  # sert dist/
```

### Déploiement

```sh
npm run build && npx wrangler deploy
```

`wrangler.jsonc` publie `dist/` (`assets.directory`) sous le nom `transversale-site` et rattache le Worker au domaine personnalisé `transversale.aubuscule.com` (`routes`, `custom_domain: true`). `wrangler` n'est pas une dépendance du projet : `npx` le télécharge.

- Il n'y a pas de workflow GitHub Actions dans le dépôt : le déploiement se lance à la main.
- L'URL publique du site est définie à **un seul endroit** : `SITE_URL` dans `astro.config.mjs` (aujourd'hui la démo `https://transversale.aubuscule.com`). Elle alimente les liens canoniques, `og:url`, les URL absolues des cartes de partage, `sitemap.xml` et `robots.txt`. Pour basculer vers `https://transversale.be`, changer cette valeur (ou construire avec `SITE_URL=https://transversale.be npm run build`) et régler le domaine personnalisé dans les réglages GitHub Pages. TODO(verify): la date de la bascule.

> **Dates passées** : le site est statique, un événement disparaît donc au **prochain build** après sa date. Il faut un build quotidien (cron GitHub Actions ou déploiement planifié) pour que l'agenda reste à jour ; aucun n'est configuré. TODO(verify): où ce déclencheur sera hébergé.

## Où vit le contenu

| Quoi | Où | Collection Astro |
|---|---|---|
| Projets (9, une page de détail chacun) | `src/content/projects/*.md` | `projects` |
| Agenda | `src/content/events/*.md` | `events` |
| Actualités | `src/content/news/*.md` | `news` |
| Accueil (à la une, intro, sections) | `src/content/home/home.json` | `home` |
| À propos (« Qui sommes-nous ? » : objectifs, activités) | `src/content/about/about.json` | `about` |
| Réglages (contact, adresse, partenaires) | `src/content/settings/settings.json` | `settings` |
| Photos | `src/assets/photos/` | — |
| Logos de partenaires | `src/assets/partners/` | — |
| Logo, marque, barre (SVG) | `src/assets/brand/`, favicon dans `public/` | — |

Les schémas zod sont dans `src/lib/schemas.ts` (branchés dans `src/content.config.ts`). Chaque fichier est rangé
à la même profondeur (`src/content/<collection>/<fichier>`) pour que les images s'écrivent toujours
`../../assets/photos/xxx.jpg`, ce qui permet à `astro:assets` de les optimiser (WebP, tailles).

- **Projet** : `title`, `summary`, `discipline`, `order`, `active`, `images[{src, alt, caption}]`, `links[]`, corps Markdown. Le slug est le nom du fichier.
- **Événement** : `title`, `date` (+ `endDate`), `dateNote`, `time`, `place`, `summary`, `image`, `link`, `project` (référence), `featured`. Les événements dont le dernier jour est passé sont filtrés au build (`src/lib/events.ts`, fuseau Europe/Brussels).
- **Actualité** : `title`, `date`, `summary`, `template` (`annonce` · `recit` · `galerie` · `bref`), `featured`, `image`, `gallery[]`, `cta`, corps Markdown.
- **Accueil** : `hero.source` = `auto` (dernière actu « à la une », sinon prochain événement « à la une »), `news`, `event` (références) ou `text` (texte libre) ; `intro` ; `sections` (agenda, projets, actus, partenaires) à activer/désactiver.
- **À propos** : `intro`, `objectives[]`, `activitiesIntro`, `activities[]` (texte institutionnel de l'asbl, repris de l'ancien site). L'accroche, les trois missions et la photo viennent de `home.intro`.
- **Réglages** : nom, e-mail, adresse, BCE, réseaux sociaux, partenaires (`role` : `support` = « Avec le soutien de », seul pouvoir subsidiant = la Ville de Bruxelles ; `partner` = « Partenaires » ; `showOnHome` pour l'accueil). Le pied de page n'affiche que les entrées qui ont un logo.
- **Fiches projets** : un bouton « Contact » (`mailto:` vers `settings.email`) est ajouté automatiquement quand la fiche n'a aucun lien `mailto:` (`src/lib/project-links.ts`).

Toute image a un `alt` obligatoire. Aucun logo FWB.

### Référencement et cartes de partage
Chaque page a son `<title>`, sa description (≤ 160 caractères, tirée du contenu : le résumé du projet, etc.), son lien canonique, ses balises Open Graph et X, et sa **carte de partage** : un JPEG 1200×630 produit au build (`src/lib/og.ts`, servi sous `/og/<page>-<empreinte>.jpg`).

- Accueil : photo du héros · Agenda : photo de `home.json` › `agenda` · À propos : photo de l'introduction · Projets : triptyque des trois projets de l'accueil · Actualités : photo de la dernière actualité réelle · Fiche projet : première photo du projet, `og:image:alt` = son texte alternatif.
- Les photos des cartes reçoivent le **duotone Prune/Vermillon** du kit (même formule que le filtre `#duo-transversale` de `Base.astro`, appliquée dans `src/lib/og.ts`) ; la carte de marque n'est pas retraitée.
- Sans photo exploitable (absente, ou de moins de 600 px de large), la page prend la carte de marque `src/assets/brand/og-default.jpg`. Un nouveau projet ajouté dans Pages CMS avec une photo a sa carte sans autre étape.
- L'empreinte dans le nom du fichier change quand la photo change : les réseaux sociaux (qui gardent les images en cache) la rechargent.
- Régénérer la carte de marque : `node scripts/render-og-default.mjs` (demande Playwright, hors dépendances du projet). Sa source est `scripts/og-default.html`.
- `npm test` reconstruit le site et vérifie les balises de chaque page, l'existence et le format de chaque image (`test/seo.test.js`).
- Pour vérifier un aperçu réel, utiliser les débogueurs des réseaux (Facebook Sharing Debugger, LinkedIn Post Inspector) sur l'URL publique : ils demandent un site en ligne.

### Gabarits d'actualité
`annonce` (encart d'action, bouton) · `recit` (article de fond, grande photo) · `galerie` (retour en images) · `bref` (une ou deux phrases).
Les noms sont ceux du champ `template` ; le design de chacun est à faire.

### Préparer une deuxième langue plus tard
Rien n'est construit, mais rien ne l'empêche : le contenu actuel est le français par défaut. On pourra ajouter
`i18n` à Pages CMS (fichiers `*.nl.md`) et le routage `i18n` d'Astro (`/nl/…`) sans changer les schémas.

## Pages CMS ↔ contenu

`.pages.yml` (à la racine) décrit l'interface d'édition en français :

- **Contenu du site** → *Page d'accueil* (`home.json`), *Agenda* (`events/`), *Actualités* (`news/`), *Projets* (`projects/`)
- **Réglages du site** → `settings.json`
- **Médias** : `photos` → `src/assets/photos`, `partners` → `src/assets/partners`. Le champ `output` (`../../assets/…`) est le chemin écrit dans les fichiers ; il doit rester relatif pour qu'`astro:assets` trouve l'image.
- Les blocs « photo + description » et « lien » sont des `components` réutilisés partout.
- Les références (projet d'un événement, actualité à la une) enregistrent le chemin du fichier ; `src/lib/schemas.ts` (`ref()`) le convertit en identifiant.

Quand on ajoute ou renomme un champ : modifier **les deux** — `src/lib/schemas.ts` et `.pages.yml` — puis lancer `npm test`.

## Jetons de design

`src/styles/tokens.css` (chargé par `Base.astro` avec `fonts.css` et `site.css`) vient du kit « Le Trait ». C'est la **seule** source de couleurs et de typographie : `site.css` ne contient que des `var(--…)`.

- **Palette brute** `--palette-*` : prune `#4a1230`, vermillon `#e8361f`, orange `#ff9a1f`, sarcelle `#0b8f96`, blanc `#ffffff` (les 5 couleurs du kit, rien d'autre).
- **Rôles** `--color-ink`, `--color-paper`, `--color-accent-1/2/3`, `--color-on-*` : à utiliser dans les composants.
- **Fontes** : `--font-display` (Shrikhand 400, titres ; une seule graisse) et `--font-body` (Alegreya Sans 400/700/800), auto-hébergées dans `public/fonts/` avec `font-display: swap`.
- Échelle typographique `--text-xs … --text-4xl` (fluide), espacements `--space-1 … --space-10`, rayons (kit « sharp » : `--radius-default: 0`), mouvement, biais de la barre (`--bar-tilt`). Points de rupture en commentaire dans le fichier.
- Contrastes WCAG du kit notés dans le fichier : blanc et vermillon/sarcelle seulement pour grands textes.

### Barre et traitement photo (kit « Le Trait »)

- **Barre** (masque `--trait`, biais `--bar-tilt`, teinte selon le fond : vermillon sur blanc et sur photo, orange sur prune, blanche sur orange) : elle souligne les titres de section (`.section-head h2::after`), sépare deux zones (`.section--sep`, avant « Nos projets ») et traverse les photos (`.photo-barre`). Le héros garde sa barre tracée sous le texte.
- **Photos** : deux traitements, pas de troisième. `.photo-duo` = duotone Prune/Vermillon (filtre SVG `#duo-transversale` injecté une fois dans `Base.astro`) pour le héros et l'agenda, qui annoncent ; `.photo-barre` = couleurs naturelles signées par la barre, pour les cartes de projet, la présentation et la photo de groupe. `FillPhoto` prend `treatment="duo" | "barre"`.
- **Logo** : lockup couleur en en-tête et en pied de page (fond blanc, ≥ 110 px de large) ; le mark seul sert de favicon.

## Mise en page : kit design-taste-frontend

Le kit de mise en page (grille, sections d'un écran, en-tête, pied de page, mouvement au survol, un moment « la photo se développe ») est copié **tel quel** dans `public/assets/` et chargé comme fichiers simples avant le CSS d'Astro. Ne jamais l'éditer : `src/styles/site.css` relie ses variables (`--p-*`, `--t-*`, `--r-*`) aux jetons de `tokens.css` et règle les détails (cartes, héros, pied de page).

- Trois fonds : blanc (`ground-base`), orange (`ground-surface`), prune (`ground-inverse`). Le texte courant (paragraphes) ne se pose pas sur l'orange en petit : le prune y fait 6,97 : 1, il y faut du grand (≥ 24 px).
- Chaque section de l'accueil fait un ou deux écrans de haut ; les pages libres (Projets, pages à venir) utilisent `Page.astro` (pas de hauteur d'écran).
- Vérifications (hors dépôt, `.taste-skill/` est ignoré) : `consistency.mjs`, `assets/layout/check.mjs`, `perf.mjs`, `gate.mjs` du skill, sur `dist/` après `npm run build`. Dérogations motivées : `.taste-skill/waivers.json` (adresse du siège et numéro BCE, voulus dans le pied de page).

## Structure

```
src/
  assets/{brand,photos,partners}/
  components/               # Header, Footer, Logo, Button, Section, SectionHead, EventCard, NewsCard, ProjectCard,
                            # FeaturedBlock, FillPhoto, PartnerStrip, Barre, Page
  content/{projects,events,news,home,settings}/
  layouts/Base.astro        # <head>, fontes, jetons, kit, en-tête, pied de page
  lib/{schemas,events,content,clean,featured,markdown,nav,palette,typo}.ts
  pages/
    index.astro             # accueil
    projets/index.astro     # liste des projets
    projets/[slug].astro    # une page de détail par projet actif (slug = nom du fichier)
    agenda/  actualites/  a-propos/  404.astro
    robots.txt.ts  sitemap.xml.ts   # sitemap : les pages de la navigation (`nav.ts`), pas les fiches projet
  styles/{tokens,fonts,site}.css
public/{assets,fonts,favicon.svg,apple-touch-icon.png}   # assets/ = kit de mise en page (copie non modifiée)
docs/screenshots/           # captures de référence (accueil, projets, agenda, à propos…)
test/{content,helpers}.test.js
.pages.yml  wrangler.jsonc  astro.config.mjs
```

### Accueil : d'où vient chaque bloc

- **Héros** (un écran entier) : le titre « Créer, transmettre, accompagner » reprend les trois missions ; l'accroche est `home.intro.text` ; la photo en duotone est `home.hero.image`. La carte **À la une** posée dessus vient de `home.hero` (une actualité, un événement ou un texte libre).
- **Prochaines dates** : `events` à venir (les dates passées disparaissent seules), `home.agendaCount` (3 au plus), photo `home.agenda.image`.
- **Projets** : un aperçu de 3 projets au plus, choisis dans `home.projects.featured` (Pages CMS : « Aperçu des projets ») ; le bouton mène à `/projets/`, dont chaque carte renvoie à la page de détail du projet. Titre, discipline et résumé viennent de la fiche.
- **Notre asbl** : `home.intro.missions` et la photo `home.intro.image`, les partenaires marqués « sur l'accueil », un lien vers `/a-propos/`.
- **Programmateurs** : appel à l'action de fin de page (pied de page), texte écrit dans `src/pages/index.astro`, contact `settings.email`.
- Les textes marqués `TODO:` ne s'affichent jamais (`src/lib/clean.ts`, `src/lib/markdown.ts`). Un projet dont tout le corps est un TODO s'affiche donc avec son seul résumé.

## Contenus à compléter (`TODO:`)

Recherche : `grep -rn "TODO" src/content`. État vérifié :

- **Mini-festival de mai 2027** (agenda et actualité) : date, lieu, programme, entrée libre ou payante. La date est un repère (1–31 mai) affiché « mai 2027 » (la mention TODO est retirée à l'affichage).
- **Stage du 21 au 23 décembre 2026** : lieu, public, contenu, inscription. Il disparaît de l'agenda au premier build après le 23 décembre.
- **Textes détaillés** de 5 projets (seul le résumé existe) : Un Dimanche au Soleil, Ateliers Voix et Rythmes, Lutherie Récup', Balade Contes et Musique, IMANA.
- **Trois actualités d'exemple** (`exemple-recit`, `exemple-galerie`, `exemple-bref`) : titre en `TODO:`, donc masquées du site ; à remplacer ou supprimer, elles servent de modèles de gabarit.
- **Photos** : aucun événement ni aucune actualité « à la une » n'a de photo (aucun champ `image` dans ces fichiers).
- **Réseaux sociaux** de Transversale : `settings.social` est vide (ceux de Potlatch Orchestra sont sur sa fiche).
- **Partenaires** : aucun partenaire n'a de `url` (champ optionnel du schéma) dans `settings.json`. Maison de la Création et ITECO (sans logo) ne figurent plus au pied de page ; ITECO reste cité sur la fiche de Caliban et la Macrale.

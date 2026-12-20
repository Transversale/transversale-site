# Transversale asbl — site (refonte v2)

Site statique **Astro** édité avec **Pages CMS**, servi par **Cloudflare Workers (static assets)**.
Français uniquement pour l'instant. Cette base contient les fondations (jetons de design, contenus, CMS,
deux pages de preuve) : la mise en page et le design viennent à l'étape suivante.

## Lancer le projet

Node ≥ 22.

```sh
npm install
npm run dev      # http://localhost:4321
npm test         # schémas de contenu + filtrage des événements passés
npm run build    # génère dist/
npm run preview  # sert dist/
```

Déploiement (pas encore fait, aucune route ni domaine configuré) : `npm run build && npx wrangler deploy`
publiera `dist/` d'après `wrangler.jsonc` (`assets.directory = ./dist`). L'ancien workflow GitHub Actions
a été supprimé : à recréer au moment de la mise en ligne.

> **Dates passées** : le site est statique, un événement disparaît donc au **prochain build** après sa date.
> Prévoir un déclencheur de build quotidien (cron GitHub Actions ou déploiement planifié) au moment de la mise en ligne.

## Où vit le contenu

| Quoi | Où | Collection Astro |
|---|---|---|
| Projets (9) | `src/content/projects/*.md` | `projects` |
| Agenda | `src/content/events/*.md` | `events` |
| Actualités | `src/content/news/*.md` | `news` |
| Accueil (à la une, intro, sections) | `src/content/home/home.json` | `home` |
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
- **Réglages** : nom, e-mail, adresse, BCE, réseaux sociaux, partenaires (`showOnHome` pour l'accueil).

Toute image a un `alt` obligatoire. Aucun logo FWB.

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

`src/styles/tokens.css` (chargé par `Base.astro` avec `fonts.css` et `base.css`) vient du kit « Le Trait ».

- **Palette brute** `--palette-*` : prune `#4a1230`, vermillon `#e8361f`, orange `#ff9a1f`, sarcelle `#0b8f96`, blanc `#ffffff` (les 5 couleurs du kit, rien d'autre).
- **Rôles** `--color-ink`, `--color-paper`, `--color-accent-1/2/3`, `--color-on-*` : à utiliser dans les composants.
- **Fontes** : `--font-display` (Shrikhand, titres) et `--font-body` (Alegreya Sans 400/700/800), auto-hébergées dans `public/fonts/` avec `font-display: swap`.
- Échelle typographique `--text-xs … --text-4xl` (fluide), espacements `--space-1 … --space-10`, rayons (kit « sharp » : `--radius-default: 0`), mouvement, biais de la barre (`--bar-tilt`). Points de rupture en commentaire dans le fichier.
- Contrastes WCAG du kit notés dans le fichier : blanc et vermillon/sarcelle seulement pour grands textes.

## Structure

```
src/
  assets/{brand,photos,partners}/
  content/{projects,events,news,home,settings}/
  layouts/Base.astro        # <head>, fontes, jetons, squelette
  lib/{schemas,events,content}.ts
  pages/{index.astro,projets/index.astro}   # HTML sémantique, sans design
  styles/{tokens,fonts,base}.css
test/content.test.js
.pages.yml  wrangler.jsonc
```

## Contenus à compléter (`TODO:`)

Recherche : `grep -rn "TODO" src/content`.

- **Mini-festival de mai 2027** (agenda et actualité) : date, lieu, programme, entrée libre/payante, photo. La date est un repère (1–31 mai) affiché « mai 2027 (TODO: date à confirmer) ».
- **Stage du 21 au 23 décembre 2026** : lieu, public, contenu, inscription.
- **Textes détaillés** de 5 projets (seul le résumé existe) : Un Dimanche au Soleil, Ateliers Voix et Rythmes, Lutherie Récup', Balade Contes et Musique, IMANA.
- **Photos** manquantes : aucune pour l'agenda ; les actualités « à la une » n'ont pas de photo.
- **Réseaux sociaux** de Transversale (Facebook, Instagram…) : aucune adresse trouvée (celles de Potlatch Orchestra sont sur sa fiche).
- **Sites web des partenaires** et logos de Maison de la Création et ITECO.
- **Trois actualités d'exemple** (`exemple-recit`, `exemple-galerie`, `exemple-bref`) : à remplacer ou supprimer ; elles servent à concevoir les gabarits.

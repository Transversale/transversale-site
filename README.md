<p align="center">
  <img src="docs/assets/banner.svg" alt="Transversale asbl : logo Le Trait sur fond prune, avec la barre transversale orange" width="100%">
</p>

<h1 align="center">Le site de Transversale</h1>

<p align="center">
  <em>Créer, transmettre, accompagner.</em><br>
  Ici vit le site web de l'asbl Transversale. Ce guide explique, sans jargon, comment le faire vivre.
</p>

<p align="center">
  <a href="https://transversale.aubuscule.com"><img alt="Voir le site" src="https://img.shields.io/badge/Voir_le_site-4a1230?style=for-the-badge"></a>
  <a href="https://brand-transversale.aubuscule.com"><img alt="Voir l'identité graphique" src="https://img.shields.io/badge/Identit%C3%A9_graphique-ff9a1f?style=for-the-badge"></a>
  <a href="https://pagescms.org"><img alt="Modifier le contenu avec Pages CMS" src="https://img.shields.io/badge/Modifier_le_contenu-e8361f?style=for-the-badge"></a>
  <img alt="Site en français" src="https://img.shields.io/badge/Site_en-fran%C3%A7ais-0b8f96?style=for-the-badge">
</p>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="360"></p>

## Bienvenue

Ce dépôt est la « boîte » qui contient tout le site de Transversale : les textes, les photos, les projets, l'agenda, les actualités et le logo. Vous n'avez **pas besoin de savoir programmer** pour le faire vivre. Il suffit de savoir remplir un formulaire.

- **Le site en ligne (version de démonstration)** : <https://transversale.aubuscule.com>
- **La future adresse définitive** : `transversale.be` (pas encore branchée au site, voir « Le coin technique » plus bas).
- **Où l'on écrit** : [Pages CMS](https://pagescms.org), un outil qui présente le contenu du site sous forme de formulaires en français.

> [!NOTE]
> Quand vous enregistrez un changement dans Pages CMS, il est conservé dans ce dépôt, puis le site se met à jour tout seul au bout de quelques minutes. Rien à publier à la main.

## Je veux… → où je clique

Dans Pages CMS, ouvrez le dépôt `Transversale/transversale-site`. Le menu de gauche comporte deux grandes familles : **Contenu du site** et **Réglages du site**.

| Je veux… | Où je clique dans Pages CMS | Ce que je fais |
|---|---|---|
| Changer la phrase d'accueil | Contenu du site → **Page d'accueil** | Je modifie le texte et j'enregistre |
| Modifier la page « Qui sommes-nous ? » (objectifs, activités) | Contenu du site → **Page « À propos »** | Je modifie les textes et les listes, puis j'enregistre |
| Mettre une actualité ou un événement « à la une » | Contenu du site → **Page d'accueil** → « Emplacement À la une » | Je choisis « Automatique », ou je désigne l'élément voulu |
| Ajouter une date à l'agenda | Contenu du site → **Agenda** → **Ajouter une date** | Je remplis titre, date, lieu |
| Publier une actualité | Contenu du site → **Actualités** → **Ajouter une actualité** | Je choisis une mise en page, j'écris, j'ajoute une photo |
| Ajouter un projet | Contenu du site → **Projets** → **Ajouter un projet** | Je donne un nom, un type, un résumé |
| Cacher un projet terminé | Contenu du site → **Projets** → le projet | Je décoche « Afficher sur le site » (rien n'est supprimé) |
| Changer l'adresse, l'e-mail, les partenaires | **Réglages du site** | Je modifie et j'enregistre |
| Ajouter un partenaire | **Réglages du site** → **Partenaires** | Je choisis son rôle (voir l'encadré ci-dessous), j'ajoute son logo |

> [!NOTE]
> Chaque partenaire a un **rôle** : « Avec le soutien de » est réservé à la Ville de Bruxelles, seul pouvoir subsidiant ; tous les autres sont des « Partenaires ». Le pied de page n'affiche que les partenaires qui ont un logo.

### Ajouter une photo

1. Ouvrez la page concernée (un projet, une actualité, un événement…).
2. Dans le champ **Photo**, choisissez un fichier (jpg, png ou webp, 10 Mo au maximum) ou envoyez-en un nouveau.
3. Remplissez la **description de la photo**. Elle est obligatoire : elle sert aux personnes qui ne voient pas l'image. Une phrase suffit, par exemple « Six musiciens posent devant une porte bleue ».
4. La **légende ou le crédit** est facultatif.

> [!TIP]
> Pas besoin de réduire la photo avant de l'envoyer : le site la redimensionne et l'optimise lui-même. Les photos servent aussi, automatiquement, à fabriquer l'image de prévisualisation qui s'affiche quand on partage une page sur Facebook, LinkedIn ou WhatsApp (aux couleurs prune et vermillon). Une photo d'au moins 600 px de large suffit ; sinon le site utilise une image de marque par défaut.

### Ajouter une vidéo YouTube

Les vidéos peuvent être ajoutées aux **projets** (elles apparaissent dans la galerie, après les photos) et aux **actualités** (elles apparaissent sous le texte).

1. Ouvrez le projet ou l'actualité, puis le champ **Vidéos YouTube**.
2. Collez l'adresse de la vidéo (`https://www.youtube.com/watch?v=…` ou `https://youtu.be/…`).
3. Donnez-lui un titre ou une courte description : il est lu par les lecteurs d'écran.

> [!NOTE]
> Une adresse qui n'est pas celle d'une vidéo YouTube est refusée à l'enregistrement. C'est voulu, cela évite les vidéos cassées.

### Ajouter une date à l'agenda

Renseignez le **titre**, le **premier jour** et le **lieu**. Le reste est facultatif : dernier jour (si l'événement dure plusieurs jours), heure, texte court, photo, lien vers la billetterie, projet concerné.

Si la date n'est pas encore fixée, écrivez à la place un texte comme « mai 2027 » dans **Date à afficher à la place**.

> [!IMPORTANT]
> Une date passée disparaît de l'agenda quand le site est reconstruit après cette date. Aujourd'hui, la reconstruction a lieu à chaque enregistrement dans Pages CMS, pas automatiquement chaque nuit. Si l'agenda affiche encore un événement terminé, il suffit de refaire un enregistrement, ou de demander à la personne technique de relancer la mise en ligne (voir « Le coin technique »).

### Changer l'icône d'une activité

Chaque activité de la page « À propos » (section « Nos activités ») a une petite icône. Pour la changer :

1. Allez sur **https://fonts.google.com/icons** et cherchez une icône (par exemple « music » pour la musique).
2. Cliquez sur l'icône choisie : son **nom** (en minuscules, avec des `_`) s'affiche dans le panneau de droite. Par exemple `music_note`.
3. Dans Pages CMS : **Page « À propos »** → **Activités** → l'activité voulue → champ **Icône (nom)**. Collez le nom, par exemple `music_note`, puis enregistrez.

Quelques exemples : `music_note` (musique), `groups` (groupe de personnes), `theater_comedy` (spectacle), `explore` (boussole).

> [!NOTE]
> Si le champ est **vide**, ou si le nom est **mal tapé** ou n'existe pas, le site n'affiche pas d'erreur : il met une icône générique à la place (trois petites formes). Il suffit alors de corriger le nom. Les majuscules, les espaces et les tirets sont acceptés (« Theater Comedy » fonctionne comme `theater_comedy`).

### Publier une actualité

Quatre mises en page au choix :

| Mise en page | À utiliser pour |
|---|---|
| **Annonce** | un appel, une billetterie, une inscription (avec un bouton) |
| **Récit** | un article de fond, un bilan, une rétrospective |
| **Galerie** | un retour en images |
| **Brève** | une ou deux phrases |

<p align="center"><img src="docs/assets/divider.svg" alt="" width="360"></p>

## Transmettre le site à une nouvelle personne

Le site ne dépend de personne en particulier. Pour passer le relais :

1. **Donner l'accès au dépôt.** Sur GitHub, la personne qui administre l'organisation `Transversale` invite la nouvelle personne (page *Settings → Collaborators* du dépôt, droit « Write »).
2. **Ouvrir Pages CMS** sur <https://pagescms.org>, se connecter avec son compte GitHub et choisir le dépôt `Transversale/transversale-site`.
3. **Lire ce guide**, puis essayer sans crainte : chaque enregistrement est conservé dans l'historique du dépôt, on peut toujours revenir en arrière.
4. **Garder sous la main l'identité graphique** : le logo, les couleurs et les fontes sont détaillés dans le [kit en ligne](https://brand-transversale.aubuscule.com) et dans le [dépôt `transversale-identite`](https://github.com/Transversale/transversale-identite).
5. **Prévoir une personne technique** pour les rares opérations hors CMS : nom de domaine, nouveaux types de contenu, changements de mise en page. Le coin technique plus bas lui est destiné.

> [!TIP]
> Pour se faire la main : ajouter un événement fictif, vérifier qu'il apparaît sur le site, puis le supprimer.

### Où est quoi ?

| Ce que je vois sur le site | Où ça se modifie |
|---|---|
| Titre, accroche, « À la une », missions | Page d'accueil |
| Page « Qui sommes-nous ? » : présentation, objectifs, activités | Page « À propos » |
| Prochaines dates | Agenda |
| Fiches des projets (une page par projet) | Projets |
| Actualités | Actualités |
| Adresse, e-mail, numéro BCE, réseaux sociaux, logos des partenaires (soutien et partenaires) | Réglages du site |

### Les textes marqués `TODO:`

Dans le contenu, certains textes commencent par `TODO:` : c'est une note pour dire « à compléter ». Ils **ne s'affichent jamais** sur le site. Pour les retrouver, demandez à la personne technique de chercher `TODO` dans `src/content`. À compléter à ce jour : lieu et programme du mini-festival de mai 2027, lieu du stage de décembre 2026, textes détaillés de cinq projets (Un Dimanche au Soleil, Ateliers Voix et Rythmes, Lutherie Récup', Balade Contes et Musique, IMANA), réseaux sociaux de l'asbl. Maison de la Création et ITECO n'ont pas de logo et n'apparaissent donc pas au pied de page.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="360"></p>

## L'identité visuelle : « Le Trait »

Le site suit l'identité graphique **Le Trait** : un logo, une **barre transversale** qui souligne les titres et traverse les photos, cinq couleurs et deux fontes.

> [!TIP]
> **Tout le détail de l'identité est ailleurs.** Pour le logo, les règles d'usage, les maquettes (affiche, carte de visite, en-tête de lettre…) et les fichiers à télécharger :
>
> - **Voir le kit de marque en ligne** : <https://brand-transversale.aubuscule.com>
> - **Dépôt GitHub de l'identité** : <https://github.com/Transversale/transversale-identite>

<p align="center">
  <img src="docs/assets/palette.svg" alt="Palette Le Trait : prune 4A1230, vermillon E8361F, orange FF9A1F, sarcelle 0B8F96, blanc FFFFFF" width="100%">
</p>

- **Titres** : Shrikhand. **Textes** : Alegreya Sans.
- **Photos** : soit en duotone prune et vermillon (pour annoncer), soit en couleurs naturelles signées par la barre.
- Le logo officiel est dans `src/assets/brand/` (couleur, noir et blanc, blanc). Merci de ne pas le déformer ni changer ses couleurs.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="360"></p>

## Le coin technique (pour un·e développeur·se)

Tout ce qui suit s'adresse à la personne qui reprend le code.

<details>
<summary><strong>Démarrer en local et commandes</strong></summary>

Node ≥ 22.12 (`engines` dans `package.json`, `.nvmrc` indique 22).

```sh
npm install
npm run dev      # serveur de développement, http://localhost:4321
npm test         # node --test test/*.test.js : contenu, événements passés, balises SEO (reconstruit le site)
npm run build    # génère dist/
npm run preview  # sert dist/
```

</details>

<details>
<summary><strong>Hébergement et déploiement</strong></summary>

- Le site est **100 % statique** (Astro, sortie dans `dist/`) et hébergé sur **GitHub Pages**, avec le domaine personnalisé `transversale.aubuscule.com`.
- `.github/workflows/deploy-pages.yml` se lance à chaque push sur `main` (ou à la main : onglet *Actions* → *Deploy to GitHub Pages* → *Run workflow*). Il exécute `npm ci`, `npm test`, `npm run build`, puis publie `dist/`.
- Chaque enregistrement dans Pages CMS crée un commit sur `main` et déclenche donc une mise en ligne.
- L'URL publique du site est définie à **un seul endroit** : `SITE_URL` dans `astro.config.mjs` (aujourd'hui la démo `https://transversale.aubuscule.com`). Elle alimente les liens canoniques, `og:url`, les URL absolues des cartes de partage, `sitemap.xml` et `robots.txt`. Pour basculer vers `https://transversale.be`, changer cette valeur (ou construire avec `SITE_URL=https://transversale.be npm run build`) et régler le domaine personnalisé dans les réglages GitHub Pages. TODO(verify) : la date de la bascule.
- Un `wrangler.jsonc` (Cloudflare Workers) subsiste dans le dépôt ; le déploiement actuel ne l'utilise pas.
- **Dates passées** : aucun build planifié n'existe. Un événement ne disparaît qu'au prochain build après sa date. Pour que l'agenda reste à jour sans intervention, ajouter un déclencheur `schedule` (cron) au workflow. TODO(verify) : décider où héberger ce déclencheur.

</details>

<details>
<summary><strong>Où vit le contenu (collections Astro)</strong></summary>

| Quoi | Où | Collection |
|---|---|---|
| Projets (une page de détail chacun) | `src/content/projects/*.md` | `projects` |
| Agenda | `src/content/events/*.md` | `events` |
| Actualités | `src/content/news/*.md` | `news` |
| Accueil | `src/content/home/home.json` | `home` |
| À propos (« Qui sommes-nous ? ») | `src/content/about/about.json` | `about` |
| Réglages | `src/content/settings/settings.json` | `settings` |
| Photos, logos de partenaires | `src/assets/photos/`, `src/assets/partners/` | — |
| Logo, marque, barre (SVG) | `src/assets/brand/`, favicon dans `public/` | — |

Les schémas zod sont dans `src/lib/schemas.ts` (branchés dans `src/content.config.ts`). Chaque fichier de contenu est rangé à la même profondeur (`src/content/<collection>/<fichier>`) pour que les images s'écrivent toujours `../../assets/photos/xxx.jpg` et passent par `astro:assets` (WebP, tailles).

- **Projet** : `title`, `summary`, `discipline`, `order`, `active`, `images[]`, `videos[]` (YouTube), `links[]`, corps Markdown. Le slug est le nom du fichier.
- **Événement** : `title`, `date` (+ `endDate`), `dateNote`, `time`, `place`, `summary`, `image`, `link`, `project` (référence). Les événements terminés sont filtrés au build (`src/lib/events.ts`, fuseau Europe/Brussels).
- **Actualité** : `title`, `date`, `summary`, `template` (`annonce` · `recit` · `galerie` · `bref`), `image`, `gallery[]`, `videos[]`, `cta`, corps Markdown.
- **À propos** : `lead` (accroche), `image`, `missions[]`, `intro`, `objectives[]`, `activitiesTitle`, `activities[]`.
- **Réglages** : nom, e-mail, adresse, BCE, réseaux sociaux, partenaires (`role` : `support` = « Avec le soutien de », la Ville de Bruxelles ; `partner` = « Partenaires » ; `showOnHome`). Le pied de page n'affiche que les entrées qui ont un logo.
- **Fiches projets** : un bouton « Contact » (`mailto:` vers `settings.email`) est ajouté quand la fiche n'a aucun lien `mailto:` (`src/lib/project-links.ts`).
- **Vidéos YouTube** : adresse validée par `src/lib/youtube.ts`, intégrée via `youtube-nocookie.com`.
- Toute image a un `alt` obligatoire.

</details>

<details>
<summary><strong>Référencement et cartes de partage</strong></summary>

Chaque page a son `<title>`, sa description (≤ 160 caractères, tirée du contenu), son lien canonique, ses balises Open Graph et X, et sa **carte de partage** : un JPEG 1200×630 produit au build (`src/lib/og.ts`, servi sous `/og/<page>-<empreinte>.jpg`).

- Accueil : photo du héros · Agenda : photo de `home.json` › `agenda` · À propos : photo de l'introduction · Projets : triptyque des trois projets de l'accueil · Actualités : photo de la dernière actualité réelle · Fiche projet : première photo du projet (`og:image:alt` = son texte alternatif).
- Les photos reçoivent le **duotone Prune/Vermillon** du kit (même formule que le filtre `#duo-transversale` de `Base.astro`) ; la carte de marque n'est pas retraitée.
- Sans photo exploitable (absente, ou de moins de 600 px de large), la page prend la carte de marque `src/assets/brand/og-default.jpg`. Un nouveau projet ajouté dans Pages CMS avec une photo a sa carte sans autre étape.
- L'empreinte dans le nom du fichier change quand la photo change : les réseaux sociaux (qui gardent les images en cache) la rechargent.
- Régénérer la carte de marque : `node scripts/render-og-default.mjs` (demande Playwright, hors dépendances du projet). Source : `scripts/og-default.html`.
- `npm test` reconstruit le site et vérifie les balises de chaque page et le format de chaque image (`test/seo.test.js`).
- Pour un aperçu réel, utiliser les débogueurs des réseaux (Facebook Sharing Debugger, LinkedIn Post Inspector) sur l'URL publique.

</details>

<details>
<summary><strong>Pages CMS ↔ schémas</strong></summary>

`.pages.yml` (à la racine) décrit l'interface d'édition en français : *Contenu du site* (accueil, À propos, agenda, actualités, projets), *Réglages du site*, et les médias `photos` et `partners`. Le champ `output` des médias (`../../assets/…`) doit rester relatif pour qu'`astro:assets` trouve l'image.

Quand on ajoute ou renomme un champ, modifier **les deux** : `src/lib/schemas.ts` et `.pages.yml`, puis lancer `npm test`.

</details>

<details>
<summary><strong>Jetons de design et mise en page</strong></summary>

- `src/styles/tokens.css` (kit « Le Trait ») est la **seule** source de couleurs et de typographie ; `site.css` ne contient que des `var(--…)`.
- Palette brute `--palette-*` : prune `#4a1230`, vermillon `#e8361f`, orange `#ff9a1f`, sarcelle `#0b8f96`, blanc `#ffffff`.
- Fontes auto-hébergées dans `public/fonts/` : Shrikhand 400 (`--font-display`) et Alegreya Sans 400/700/800 (`--font-body`).
- Le kit de mise en page (grille, sections, en-tête, pied de page) est copié **tel quel** dans `public/assets/` : ne pas l'éditer. `src/styles/site.css` relie ses variables aux jetons.
- Accessibilité : le prune sur orange n'atteint 6,97 : 1 ; pas de petit texte courant sur l'orange. Blanc et vermillon/sarcelle seulement pour de grands textes.
- Les ressources de ce README (bandeau, séparateur, palette) sont dans `docs/assets/`, hors du build du site.

</details>

<details>
<summary><strong>Structure du dépôt</strong></summary>

```
src/
  assets/{brand,photos,partners}/
  components/            # Header, Footer, Logo, Button, Section, EventCard, NewsCard, ProjectCard…
  content/{projects,events,news,home,settings}/
  layouts/Base.astro     # <head>, fontes, jetons, kit, en-tête, pied de page
  lib/                   # schemas, events, youtube, content, clean, featured, markdown, nav…
  pages/                 # accueil, projets, agenda, actualites, a-propos, 404, robots.txt, sitemap.xml
  styles/{tokens,fonts,site}.css
public/{assets,fonts,favicon.svg,apple-touch-icon.png}
docs/{assets,screenshots}/   # assets = images de ce README ; screenshots = captures de référence
test/                        # tests Node (contenu, utilitaires)
.pages.yml  .github/workflows/deploy-pages.yml  astro.config.mjs
```

</details>

<details>
<summary><strong>Préparer une deuxième langue plus tard</strong></summary>

Rien n'est construit : le site est en français uniquement. Rien ne l'empêche : on pourra ajouter `i18n` à Pages CMS (fichiers `*.nl.md`) et le routage `i18n` d'Astro (`/nl/…`) sans changer les schémas.

</details>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="360"></p>

<p align="center"><sub>Transversale asbl · Créer, transmettre, accompagner</sub></p>

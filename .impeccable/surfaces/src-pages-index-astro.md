---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: []
---

# Accueil — exploration « parallaxe » (branche explo-accueil-parallaxe)

Scope: page d'accueil uniquement (src/pages/index.astro + src/styles/accueil.css). Mode : Persuade. Piste parallèle, ne remplace rien.
Audience : habitant·es et familles de Neder-over-Heembeek qui viennent aux événements ; programmateurs qui engagent les projets.
Job : comprendre en une vue ce que fait Transversale, voir la prochaine date, aller vers l'agenda ou les projets.
Contraintes : kit « Le Trait » figé (Shrikhand titres, Alegreya Sans texte, cinq couleurs, barre −4°, duotone prune/vermillon du kit) ; textes issus du contenu ou de la note d'audit ; photos Transversale du dépôt ; teaser + « voir tout » ; hero dominant ; prefers-reduced-motion sans parallaxe ; LCP/CLS corrects.

## Direction contract

THESIS: Le trait traverse la scène. L'accueil est une suite de tableaux plein cadre (photos en duotone du kit, sur un plan plus lent) que la barre au pinceau traverse à −4° en se traçant à leur arrivée. Refuse le héros scindé texte/photo et les rangées de cartes égales de l'accueil actuel.
OWN-WORLD: Prune, vermillon, orange, blanc ; photos plein cadre en duotone (héros, agenda, asbl), photos de projets en couleurs naturelles signées par la barre ; Shrikhand très grand, en escalier ; angles droits ; aucun conteneur arrondi ; la barre est le seul ornement.
STORY: Le visiteur lit les trois verbes, l'accroche, voit l'actualité à la une, puis trois dates au plus, trois projets, les trois missions sur la conteuse, et finit sur l'appel aux programmateurs.
FIRST VIEWPORT: Sous l'en-tête blanc, la photo du chanteur au chapeau rouge en duotone remplit l'écran ; à gauche, « Créer, / transmettre, / accompagner » en Shrikhand blanc sur trois lignes décalées (jusqu'à ~8rem), la barre vermillon tracée sous le dernier mot ; l'accroche et deux boutons (prochaines dates en orange, projets) en bas à gauche ; un bandeau blanc « À la une » posé sur le pied de la photo.
FORM: Parallaxe classique à tableaux (forme imposée par le brief, pas de tirage : direction épinglée, monde établi). Seed: none (brief-pinned).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Signature interaction: au chargement, la photo se pose (échelle 1,06 → 1), les trois verbes montent de leur masque, la barre se trace à travers ; au défilement, chaque tableau glisse plus lentement que son texte et sa barre se trace selon la progression (CSS scroll-driven, sans JS). Réduit : tout est posé, rien ne bouge.

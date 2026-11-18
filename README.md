# Transversale asbl — Site Web & CMS Éditorial

> Preuve de concept (POC) d'architecture web artisanale réalisée par [Aubuscule](https://www.aubuscule.com) pour l'asbl **Transversale** (création sonore, polyphonies et transmissions citoyennes).

---

## 🏛️ Architecture & Philosophie

- **Framework :** [Astro](https://astro.build/) (Static Site Generation ultra-rapide, 0 ko de JavaScript client superflu).
- **CMS Éditorial :** [Pages CMS](https://pagescms.org) (`app.pagescms.org`) — interface d'administration web moderne sans base de données, sans serveur, connectée directement au dépôt Git via `.pages.yml`.
- **Hébergement & CDN :** [Cloudflare](https://cloudflare.com) (Workers Static Assets & Cloudflare Pages) — 0 €/an de frais récurrents.
- **Agenda Dynamique :** Synchronisation directe avec Google Sheets (filtrage automatique des dates expirées).
- **Gabarits Éditoriaux :** 4 modèles de mise en page pour les articles (Grand Récit, Duo Magazine, Galerie Concert, Encart Action).
- **Projets :** Présentation des 10 créations réelles via des cartes à divulgation progressive (UX accessible).

---

## 🛠️ Commandes Locales

```bash
# Installation des dépendances
npm install

# Lancement du serveur de développement local
npm run dev

# Construction de la version statique de production
npm run build

# Déploiement Cloudflare
npx wrangler deploy
```

---

## 📝 Administration Web (Pages CMS)

Pour ajouter un article ou modifier les contenus sans toucher au code :
👉 Connectez-vous sur [app.pagescms.org](https://app.pagescms.org) avec votre compte GitHub et sélectionnez le dépôt.
Chaque sauvegarde déclenche un commit Git et reconstruit automatiquement le site en ~30 secondes.

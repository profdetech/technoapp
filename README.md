# Portail d'activités interactives

Projet d'activités pédagogiques interactives développé avec **Antigravity**, 100 % autonome (HTML / CSS / JS) et prêt à être publié sur **GitHub Pages**.

## Structure du projet
- `index.html` & `catalog.json` : portail d'accueil listant automatiquement toutes les activités avec filtres.
- `activites/` : un dossier par activité et `_template-mission/`, modèle pour en créer de nouvelles.
- `shared/` : feuille de style globale (`theme.css`) et modules JS partagés (`ui.js`, `quiz-engine.js`, `storage.js`).
- `.agent/` & `AGENTS.md` : règles et workflows pour guider l'agent Antigravity.
- `.github/workflows/deploy.yml` : publication automatique sur GitHub Pages à chaque push sur `main`.

## Lancer en local
Pour éviter les restrictions CORS sur `fetch('catalog.json')`, lancez un petit serveur local à la racine :

```bash
python3 -m http.server 8000
```
Puis ouvrez `http://localhost:8000` dans votre navigateur.

## Déployer sur GitHub Pages
1. Poussez ce dépôt sur GitHub (branche `main`).
2. Dans **Settings → Pages → Build and deployment**, sélectionnez **GitHub Actions**.
3. Le workflow `deploy.yml` publiera automatiquement le site.

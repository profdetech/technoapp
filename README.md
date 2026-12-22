# Portail d'activités interactives

Projet d'activités pédagogiques interactives développé avec **Antigravity**, 100 % autonome (HTML / CSS / JS) et prêt à être publié sur **GitHub Pages**.

## Structure du projet
- `index.html` & `catalog.json` : portail d'accueil listant automatiquement toutes les activités avec filtres.
- `activites/` : un dossier par activité et `_template-mission/`, modèle pour en créer de nouvelles.
- `shared/` : feuille de style globale (`theme.css`) et modules JS partagés (`ui.js`, `quiz-engine.js`, `storage.js`).
- `.agent/` & `AGENTS.md` : règles et workflows pour guider l'agent Antigravity.
- `.github/workflows/deploy.yml` : publication automatique sur GitHub Pages à chaque push sur `main`.

## Lancer en local
Dans VS Code, ouvrez le dossier du projet et autorisez les tâches automatiques si le logiciel le demande. La tâche « Serveur local » démarre automatiquement à l'ouverture du dossier. Python 3 doit être installé.

Ouvrez ensuite http://127.0.0.1:8000/. Si un serveur utilise déjà le port 8000, arrêtez-le avant de relancer la tâche.

Pour démarrer manuellement le serveur depuis la racine du projet :

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```
Sous Windows, remplacez `python3` par `py`. Le serveur local évite les restrictions CORS sur `fetch('catalog.json')`.

## Déployer sur GitHub Pages
1. Poussez ce dépôt sur GitHub (branche `main`).
2. Dans **Settings → Pages → Build and deployment**, sélectionnez **GitHub Actions**.
3. Le workflow `deploy.yml` publiera automatiquement le site.

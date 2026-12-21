# Règles de développement (Antigravity)

## Architecture
- Utiliser des chemins relatifs (`../../shared/...`) dans les activités pour garantir la compatibilité avec GitHub Pages (sous-dossier `/nom-du-depot/`).
- Ne jamais inclure de clés API ou de secrets dans le code client.

## Code & Style
- **HTML** : structure sémantique (`<header>`, `<main>`, `<section>`, `<footer>`), attribut `lang="fr"`.
- **CSS** : utiliser les variables définies dans `shared/css/theme.css` (`--primary`, `--bg`, `--surface`, `--text`, `--radius`, etc.).
- **JavaScript** : ES6+ (`const`, `let`, fonctions fléchées), pas de frameworks externes, gestion propre des erreurs.

## Pédagogie
- Chaque activité doit afficher clairement : le titre, le niveau, les objectifs et une barre de progression.
- Prévoir un retour immédiat et bienveillant après chaque réponse au quiz.
- Sauvegarder automatiquement l'avancement via `StorageManager` (`shared/js/storage.js`).

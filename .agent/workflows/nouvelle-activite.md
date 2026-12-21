# Workflow : Créer une nouvelle activité

## Étapes à exécuter par l'agent
1. **Demander ou récupérer les paramètres** :
   - Titre de l'activité
   - Niveau (ex. 6e, 5e, 4e, 3e)
   - Thème / matière
   - Durée estimée
   - Contenu pédagogique et questions du quiz
2. **Créer le dossier** :
   - Copier `activites/_template/` vers `activites/activite-XX-<slug>/`.
3. **Remplir `data.json`** :
   - Renseigner les métadonnées (`id`, `titre`, `niveau`, `theme`, `duree`, `objectifs`).
   - Ajouter les étapes de contenu et les questions du quiz.
4. **Adapter `index.html`, `style.css` et `app.js`** si l'activité nécessite un simulateur ou une interaction spécifique.
5. **Mettre à jour `catalog.json`** :
   - Ajouter une entrée pointant vers `./activites/activite-XX-<slug>/index.html`.
6. **Vérifier** :
   - Contrôler que tous les chemins relatifs fonctionnent et que le JSON est valide.

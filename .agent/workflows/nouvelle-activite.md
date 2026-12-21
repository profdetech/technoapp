# Workflow : Créer une nouvelle activité

## Étapes à exécuter par l'agent
1. **Demander ou récupérer les paramètres** :
   - Titre de l'activité
   - Niveau (ex. 6e, 5e, 4e, 3e)
   - Thème / matière
   - Durée estimée
   - Objectifs pédagogiques, étapes, défis cadenas et questions du quiz
   - Exemple d'identifiant élève à afficher sur l'écran de démarrage
2. **Créer le dossier** :
   - Copier `activites/_template-mission/` vers `activites/activite-XX-<slug>/`.
   - Conserver les quatre fichiers du modèle : `index.html`, `style.css`, `app.js` et `data.json`.
3. **Remplir `data.json`** :
   - Renseigner les métadonnées (`id`, `missionId`, `titre`, `niveau`, `theme`, `duree`, `objectifs`).
   - Configurer les libellés d'étapes, les défis cadenas et le quiz selon le format du modèle.
   - Utiliser un identifiant unique pour `id` et le format attendu par `missionId`.
   - Laisser `logging.webappUrl` vide si aucun journal Google Sheets n'est configuré.
4. **Adapter l'activité** :
   - Remplacer le contenu pédagogique d'exemple dans `index.html`.
   - Ajouter les simulateurs et styles propres à l'activité dans `app.js` et `style.css`.
   - Garder les fonctions communes dans `shared/js/mission-core.js` et charger les scripts partagés déjà référencés dans le modèle.
   - Conserver l'écran d'identification fourni par `shared/js/student-id.js`. Modifier `data-example` sur `#start-gate` pour l'exemple d'identifiant; le traitement de l'identifiant validé se fait dans le callback `StudentId.bind`.
   - Sauvegarder la progression avec `StorageManager` (`shared/js/storage.js`) sous l'identifiant de l'activité. Les données sont stockées dans le navigateur et le portail peut afficher le bilan enregistré.
   - Si une reprise après rechargement est nécessaire, définir explicitement les données à restaurer (par exemple, la mission 5B conserve les cadenas validés et le Code Bilan, mais pas un quiz interrompu).
   - Ne pas ajouter de dépendance CDN obligatoire ni de clé ou secret dans le code client. Le journal Google Sheets est optionnel; le mode enseignant du modèle n'est pas configuré par défaut.
5. **Mettre à jour `catalog.json`** :
   - Ajouter une entrée pointant vers `./activites/activite-XX-<slug>/index.html`.
6. **Vérifier** :
   - Vérifier que les chemins relatifs vers `shared/` fonctionnent après le déploiement GitHub Pages.
   - Valider la syntaxe JSON de `data.json` et vérifier la cohérence entre le nombre d'étapes, les cadenas et les questions.
   - Tester le démarrage, la navigation, le déblocage des cadenas et le quiz final.

# Guide d'utilisation

## Ajouter une activité manuellement
1. Dupliquez `activites/_template-mission/` et renommez le dossier (ex. `activites/activite-02-reseaux/`).
2. Modifiez `data.json` pour définir les métadonnées, les étapes, les cadenas et les questions du quiz.
3. Adaptez `index.html`, `style.css` et `app.js` pour le contenu et les simulateurs propres à l'activité. Réutilisez les scripts partagés déjà référencés par le modèle.
4. Ajoutez l'activité dans `catalog.json` à la racine du projet.

Pour le processus complet et les vérifications, suivez le [workflow de création](../.agent/workflows/nouvelle-activite.md).

## Ajouter une activité avec Antigravity
Demandez simplement à Antigravity :
> « Utilise le workflow `.agent/workflows/nouvelle-activite.md` pour créer une nouvelle activité de niveau 4e sur le thème [votre thème] avec 5 questions de quiz. »

## Suivi élève
L'identifiant de démarrage est géré par `shared/js/student-id.js`. Son exemple est défini par `data-example` sur la section `start-gate`; le traitement de l'identifiant validé est propre à chaque activité.

Les scores enregistrés par `StorageManager` dans `localStorage` via `shared/js/storage.js` apparaissent sous forme de badge sur le portail principal. La reprise des détails d'une mission dépend de ce que son code sauvegarde : pour la mission 5B, les cadenas validés et le Code Bilan sont conservés sur cet appareil pour le dernier identifiant utilisé; un quiz interrompu avant la génération du code doit être recommencé.

Le journal Google Sheets est optionnel et n'est pas configuré par défaut dans le modèle. Le mode enseignant du modèle nécessite une configuration spécifique.

# Guide d'utilisation

## Ajouter une activité manuellement
1. Dupliquez le dossier `activites/_template/` et renommez-le (ex. `activites/activite-02-reseaux/`).
2. Modifiez `data.json` pour définir le contenu et les questions du quiz.
3. Ajoutez l'activité dans `catalog.json` à la racine du projet.

## Ajouter une activité avec Antigravity
Demandez simplement à Antigravity :
> « Utilise le workflow `.agent/workflows/nouvelle-activite.md` pour créer une nouvelle activité de niveau 4e sur le thème [votre thème] avec 5 questions de quiz. »

## Suivi élève
Les scores sont enregistrés localement dans le navigateur (`localStorage`) via `shared/js/storage.js` et apparaissent sous forme de badge sur le portail principal.

Pour la mission 5B, les cadenas et le Code Bilan généré sont conservés pour le dernier identifiant utilisé sur cet appareil. Un quiz interrompu avant génération du code doit être recommencé. Aucun envoi vers Google Sheets n'est activé ; le mode enseignant du modèle n'est pas configuré.

Les missions utilisent l'écran et la validation d'identifiant communs de `shared/js/student-id.js`. L'exemple affiché est défini par `data-example` sur la section `start-gate` ; chaque mission conserve son propre traitement après validation.

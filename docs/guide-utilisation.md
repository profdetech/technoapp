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
Dans le modèle et les missions qui utilisent `shared/js/student-id.js`, l'exemple d'identifiant est défini par `data-example` sur la section `start-gate`. Le traitement de l'identifiant validé est propre à chaque activité.

L'identifiant `PROF` est réservé aux démonstrations et ne peut pas être utilisé pour démarrer une mission élève, quelle que soit la casse. Les anciennes progressions locales et lignes Google Sheets associées à cet identifiant ne sont pas modifiées, mais il n'est plus possible de reprendre une mission élève avec `PROF`.

Les scores enregistrés par `StorageManager` dans `localStorage` via `shared/js/storage.js` apparaissent sous forme de badge sur le portail principal. La reprise des détails d'une mission dépend de ce que son code sauvegarde : pour la mission 5B, les cadenas validés et le Code Bilan sont conservés sur cet appareil pour le dernier identifiant utilisé; un quiz interrompu avant la génération du code doit être recommencé.

Le journal Google Sheets est optionnel et n'est pas configuré par défaut dans le modèle. Le mode enseignant du modèle nécessite une configuration spécifique.

## Démonstration en mode professeur
Après activation du mode professeur, une démonstration isolée s'ouvre directement et débloque les cadenas. Sa barre permet de les débloquer à nouveau et de passer le quiz avec toutes les réponses fausses. Les cadenas ouverts par cette démonstration sont indiqués comme forcés dans son Code Bilan. Le quiz peut être recommencé avant ou après la génération du code.

Aucune progression ni journal Google Sheets n'est enregistré depuis cette fenêtre. En la fermant, on quitte le mode professeur et retrouve la tentative élève en cours dans la page d'origine. Le code de démonstration est destiné à la présentation, pas au suivi d'un élève. Pour activer le mode professeur d'une activité issue du modèle, renseignez `profCode` dans son fichier `data.json`.

## Débogage en mode professeur local
Sur le portail ouvert depuis `localhost` ou `127.0.0.1`, le bouton « Mode professeur local » active ou désactive l'accès professeur automatique pour les missions ouvertes ensuite. Rechargez les missions déjà ouvertes pour appliquer le nouveau choix. Le bouton n'apparaît pas sur GitHub Pages ; en local, la démonstration et ses cadenas s'ouvrent automatiquement.

Le choix reste enregistré dans le navigateur pour l'adresse utilisée : `localhost` et `127.0.0.1` sont distincts, comme les profils de navigateur. Lorsque ce mode est actif à l'ouverture d'une mission, aucun journal Google Sheets n'est envoyé pendant cette session, même après fermeture de la démonstration. Désactivez-le et rechargez la mission pour tester les journaux réels : le mode élève peut envoyer des données vers Google Sheets.

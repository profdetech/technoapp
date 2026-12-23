# Guide d'utilisation

## Ajouter une activité manuellement
1. Dupliquez `activites/_template-mission/` et renommez le dossier (ex. `activites/activite-02-reseaux/`).
2. Modifiez `data.json` pour définir les métadonnées, les étapes, les cadenas et les questions du quiz.
3. Adaptez `index.html`, `style.css` et `app.js` pour le contenu et les simulateurs propres à l'activité. Réutilisez les scripts partagés déjà référencés par le modèle.
4. Ajoutez l'activité dans `catalog.json` à la racine du projet.

Dans le catalogue, renseignez `"statut": "beta"` pour afficher le badge « Bêta » sur la vignette, ou `"statut": "stable"` pour ne pas l'afficher. Un statut absent ou inconnu est traité comme bêta ; une valeur inconnue produit aussi un avertissement dans la console du navigateur.

Pour le processus complet et les vérifications, suivez le [workflow de création](../.agent/workflows/nouvelle-activite.md).

## Moteur commun de mission
Le modèle et les missions 4A, 5A, 5B, 5C et 5D utilisent `shared/js/mission-engine.js`. Leurs scripts locaux contiennent les simulateurs propres à chaque activité, pas une copie du parcours commun.

Dans les missions 4A, 5A, 5B, 5C et 5D, les simulateurs sont répartis dans des fichiers `etape-*.js`, un par étape. `app.js` les initialise ; les scripts sont chargés avant lui dans `index.html`.

Dans `data.json`, renseignez les métadonnées et objectifs, puis `etapes` : une entrée par cadenas, suivie d'une entrée pour le quiz final. `cadenas` contient les clés consécutives `"1"` à `"8"` au maximum. Chaque cadenas QCM définit `question`, `attente`, `suivant`, `opts`, `ans` (indice commençant à zéro), `hint` et `ok`. Le quiz contient de 1 à 16 questions ; leurs champs sont `id` (entiers consécutifs de 0 à N−1), `topic`, `q`, `opts`, `ans` et `why`. Le moteur refuse une configuration incohérente et affiche une erreur de chargement.

Dans le HTML, chaque étape possède un panneau `mission-N` et chaque cadenas un emplacement `lock-box-N`. Le moteur construit l'interface du cadenas. Quand les conditions du simulateur sont remplies, appelez `MissionEngine.unlockLock(N)` pour rendre son QCM accessible. Pour un cadenas validé directement par un simulateur, définissez `"type": "validation"` avec `attente`, `suivant` et `ok`, puis appelez `MissionEngine.completeLock(N)` ; `MissionEngine.isLockSolved(N)` permet de consulter son état. Initialisez les simulateurs avec `MissionEngine.start({ initActivity: ... })` ; la configuration JSON chargée est transmise à cette fonction.

Si l'activité possède un affichage spécifique à mettre à jour après validation, forçage ou reprise d'un cadenas, `onLockCompleted(numero, force)` peut être fourni à `MissionEngine.start`. Les fonctions optionnelles `confirmGenerateCode` et `confirmRestartMission` permettent de demander confirmation avant ces actions.

Chargez d'abord `theme.css` puis `mission.css` ; une feuille de thème optionnelle peut suivre, avant le `style.css` propre aux simulateurs. Les chemins doivent rester relatifs. Le chargement de `data.json` nécessite un serveur web local, comme indiqué dans le README.

## Ajouter une activité avec Antigravity
Demandez simplement à Antigravity :
> « Utilise le workflow `.agent/workflows/nouvelle-activite.md` pour créer une nouvelle activité de niveau 4e sur le thème [votre thème] avec 5 questions de quiz. »

## Suivi élève
Dans le modèle et les missions qui utilisent `shared/js/student-id.js`, l'exemple d'identifiant est défini par `data-example` sur la section `start-gate`. Pour les missions utilisant le moteur commun, celui-ci gère l'identifiant validé.

L'identifiant `PROF` est réservé aux démonstrations et ne peut pas être utilisé pour démarrer une mission élève, quelle que soit la casse. Les anciennes progressions locales et lignes Google Sheets associées à cet identifiant ne sont pas modifiées, mais il n'est plus possible de reprendre une mission élève avec `PROF`.

Les scores enregistrés par `StorageManager` dans `localStorage` via `shared/js/storage.js` apparaissent sous forme de badge sur le portail principal. La reprise des détails dépend de la mission. Avec le moteur commun, les cadenas validés et le Code Bilan sont conservés sur cet appareil pour le dernier identifiant utilisé ; un quiz interrompu avant la génération du code doit être recommencé. Les anciens scores 4A et 5A restent visibles jusqu'au nouveau bilan, mais ne permettent pas de reprendre le parcours, faute d'identifiant et de détail des cadenas.

Pour 5C, un ancien Code Bilan valide est repris avec ses réponses et les cadenas forcés. Les anciennes sauvegardes sans code ne permettent pas toujours de retrouver les cadenas déjà ouverts. Le quiz présente désormais une question à la fois, comme les autres missions du moteur.

L'ancienne version de 5D ne sauvegardait pas automatiquement son parcours : le nouveau moteur ne peut donc pas reprendre les étapes effectuées auparavant.

Le journal Google Sheets est optionnel et n'est pas configuré par défaut dans le modèle. Le mode enseignant du modèle nécessite une configuration spécifique.

Pour conserver le format des journaux préexistants de 5A, 5C et 5D, `logging.format: "historique"` transmet le taux sous forme numérique et les cadenas forcés sans leur nombre. Pour 5C, `logging.page: "fichier"` conserve également le nom du fichier plutôt que l'adresse complète ; pour 5D, `logging.titre` conserve le titre historique du journal. Sans ces options, le moteur conserve son format habituel.

## Démonstration en mode professeur
Pour les missions utilisant le moteur commun, cliquez sur le badge de classe en haut de la page, puis sur « Mpf » en bas de page et saisissez le mot de passe professeur. Le bouton reste activé jusqu'à l'ouverture du mode professeur, sans délai pour parcourir la page.

Après activation du mode professeur, une démonstration isolée s'ouvre directement et débloque les cadenas. Sa barre permet de les débloquer à nouveau et de passer le quiz avec toutes les réponses fausses. Les cadenas ouverts par cette démonstration sont indiqués comme forcés dans son Code Bilan. Le quiz peut être recommencé avant ou après la génération du code.

Aucune progression ni journal Google Sheets n'est enregistré depuis cette fenêtre. En la fermant, on quitte le mode professeur et retrouve la tentative élève en cours dans la page d'origine. Le code de démonstration est destiné à la présentation, pas au suivi d'un élève. Pour activer le mode professeur d'une activité issue du modèle, renseignez `profCode` dans son fichier `data.json`.

## Débogage en mode professeur local
Sur le portail ouvert depuis `localhost` ou `127.0.0.1`, le bouton « Mode professeur local » active ou désactive l'accès professeur automatique pour les missions ouvertes ensuite. Rechargez les missions déjà ouvertes pour appliquer le nouveau choix. Le bouton n'apparaît pas sur GitHub Pages ; en local, la démonstration et ses cadenas s'ouvrent automatiquement.

Le choix reste enregistré dans le navigateur pour l'adresse utilisée : `localhost` et `127.0.0.1` sont distincts, comme les profils de navigateur. Lorsque ce mode est actif à l'ouverture d'une mission, aucun journal Google Sheets n'est envoyé pendant cette session, même après fermeture de la démonstration. Désactivez-le et rechargez la mission pour tester les journaux réels : le mode élève peut envoyer des données vers Google Sheets.

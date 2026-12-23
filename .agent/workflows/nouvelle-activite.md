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
   - Configurer les libellés d'étapes, les défis cadenas et le quiz selon le format du modèle : jusqu'à 8 cadenas suivis du quiz final, qui contient de 1 à 16 questions.
   - Utiliser un identifiant unique pour `id` et le format attendu par `missionId`.
   - Laisser `logging.webappUrl` vide si aucun journal Google Sheets n'est configuré.
4. **Adapter l'activité** :
   - Remplacer le contenu pédagogique d'exemple dans `index.html`.
   - Ajouter les simulateurs et styles propres à l'activité dans `app.js` et `style.css`.
   - Conserver le moteur `shared/js/mission-engine.js` et les autres scripts partagés référencés dans le modèle. Utiliser `MissionEngine.unlockLock(n)` lorsque le simulateur rend le QCM accessible, ou un cadenas de type `validation` et `MissionEngine.completeLock(n)` pour une validation directe.
   - Conserver l'écran d'identification fourni par `shared/js/student-id.js`. Modifier `data-example` sur `#start-gate` pour l'exemple d'identifiant ; le moteur traite l'identifiant validé.
   - Le moteur sauvegarde les cadenas et le Code Bilan via `StorageManager` sous l'identifiant de l'activité. Un quiz interrompu avant génération du code doit être recommencé.
   - Charger éventuellement une feuille de thème après les CSS partagés et avant `style.css`, réservé aux styles propres de l'activité.
   - Ne pas ajouter de dépendance CDN obligatoire ni de clé ou secret dans le code client. Le journal Google Sheets est optionnel; le mode enseignant du modèle n'est pas configuré par défaut.
5. **Mettre à jour `catalog.json`** :
   - Ajouter une entrée pointant vers `./activites/activite-XX-<slug>/index.html`.
   - Renseigner `"statut": "beta"` pour afficher le badge « Bêta », ou `"statut": "stable"` pour le masquer. Un statut absent ou inconnu est traité comme bêta ; une valeur inconnue produit un avertissement dans la console.
6. **Vérifier** :
   - Vérifier que les chemins relatifs vers `shared/` fonctionnent après le déploiement GitHub Pages.
   - Valider la syntaxe JSON de `data.json` et vérifier la cohérence entre le nombre d'étapes, les cadenas et les questions.
   - Tester le démarrage, la navigation, le déblocage des cadenas et le quiz final.

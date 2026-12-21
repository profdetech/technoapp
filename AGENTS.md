# Instructions pour l'agent Antigravity

Ce dépôt contient un portail d'activités pédagogiques interactives (HTML / CSS / JS pur, sans dépendance externe) conçu pour être déployé sur GitHub Pages.

## Principes généraux
- **Autonomie** : aucune dépendance CDN obligatoire ; le projet doit fonctionner hors-ligne et sur GitHub Pages.
- **Modularité** : chaque activité vit dans son propre dossier sous `activites/<slug>/`.
- **Réutilisation** : toujours utiliser les ressources communes dans `shared/css/theme.css` et `shared/js/` plutôt que de dupliquer le code.
- **Accessibilité** : contrastes suffisants (WCAG AA), navigation au clavier, balises sémantiques HTML5.
- **Langue** : interface, commentaires et documentation en français.

## Créer une nouvelle activité
Suivre le workflow défini dans `.agent/workflows/nouvelle-activite.md` :
1. Dupliquer `activites/_template-mission/` vers `activites/<nom-activite>/`.
3. Adapter `data.json`, `index.html`, `style.css` et `app.js`.
4. Référencer la nouvelle activité dans `catalog.json` à la racine.

## Règles détaillées
Consulter `.agent/rules/guidelines.md` avant toute génération de code.

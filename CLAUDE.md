# CLAUDE.md

Ce fichier donne le contexte et les règles à suivre pour travailler sur ce projet.

## Le projet

« Escalade » est une application Angular (front uniquement, pas de backend pour
l'instant) pour suivre ses séances en salle d'escalade :

1. un **plan interactif** de la salle, où chaque point (secteur) regroupe 2 ou 3 voies ;
2. le **détail d'une voie** au clic (cotation, niveau, couleur des prises, hauteur,
   types de prises) ;
3. l'**ajout à la séance du jour** avec cases à cocher (enchaînée, flash) et curseurs
   de ressenti de 1 à 5 (ça tire sur les bras, longueur, prises galères) ;
4. à venir : **statistiques et évolution** (dont les mètres grimpés cumulés).

Le plan et les voies de `gym-data.ts` sont **provisoires** : l'utilisateur fournira
le vrai plan de la salle. Il faudra alors remplacer le SVG de `gym-map-page.html` par
ce plan (image ou SVG dans `public/`) et repositionner les secteurs (`x`/`y` en % du
plan) dans `gym-data.ts`.

## Structure

- `src/app/climbing/` — domaine « salle » :
  - `route.model.ts` — `Sector` (point du plan, coordonnées en %), `ClimbRoute`,
    `HoldColor`, `HoldType`.
  - `gym-data.ts` — secteurs et voies de la salle (provisoire). Un secteur a toujours
    2 ou 3 voies : vérifié par `gym-data.spec.ts`.
  - `grade.ts` — fonctions pures sur la cotation française : `gradeRank` (tri),
    `compareGrades`, `gradeLevel` (débutant → expert).
  - `hold-colors.ts` — couleur de prise → code hexadécimal affiché.
  - `route.service.ts` — `RouteService` : accès aux secteurs/voies (voies d'un
    secteur triées par cotation).
- `src/app/session/` — domaine « séance » :
  - `session.model.ts` — `SessionEntry` (une montée), `Feeling` (ressenti 1–5).
    La cotation et la hauteur sont **copiées** dans l'entrée au moment de l'ajout :
    la salle change ses voies, l'historique et les stats doivent rester justes.
  - `session-storage.ts` — `parseStoredEntries()` relit le `localStorage` sans lui
    faire confiance (JSON invalide, champs manquants, ressenti hors bornes).
    Tout nouveau champ de `SessionEntry` doit y être relu avec une valeur par défaut.
    `toLocalDateKey()` donne le jour local (AAAA-MM-JJ) d'une séance.
  - `feeling-criteria.ts` — libellés des curseurs de ressenti. Ajouter un critère =
    l'ajouter ici, dans `Feeling` et dans `parseFeeling`.
  - `session.service.ts` — `SessionService` : montées (signal persisté), séance du
    jour, mètres grimpés, ajout/retrait/restauration.
- `src/app/gym-map-page/` — page « Plan » (route `/`) : plan, points des secteurs,
  liste des voies du secteur choisi, détail de la voie.
- `src/app/route-detail/` — détail d'une voie + formulaire d'ajout à la séance
  (`input` `route`, `output` `added`). Le formulaire se réinitialise quand la voie
  change (`linkedSignal`).
- `src/app/session-page/` — page « Séance » (route `/seance`) : voies du jour, résumé,
  retrait annulable.
- `src/app/bottom-nav/` — menu fixé en bas d'écran.
- `src/app/app.*` — coquille : `<router-outlet>` + menu du bas, aucune logique métier.
- `src/styles.scss` — variables de thème (clair + `data-theme="dark"`) et classes
  partagées (`.page`, `.card`, `h1`, `.date`, `.summary`, `.hint`, `.toast`,
  `button.primary`, `button.ghost`).

## Commandes

```bash
npm start          # ng serve
npm test           # ng test (Vitest)
npm run build      # build de production
npx prettier --write "src/**/*.{ts,html,scss}"
```

Toujours lancer `npm test` (et idéalement `npm run build`) après une modification.

## Tests

Chaque fonctionnalité ajoutée ou modifiée est accompagnée de tests (`*.spec.ts`) :

- une fonction pure a son fichier de test (cas nominal, limites, replis) ;
- un comportement utilisateur est testé au niveau du composant en simulant la vraie
  interaction (clic, curseur) — voir `gym-map-page.spec.ts` ;
- un bug corrigé a un test qui aurait échoué avant le correctif.

## Stack

- Angular 22, composants **standalone**, sans Zone.js (signaux).
- SCSS, un fichier de style par composant.
- Vitest via `ng test`. Prettier pour le formatage (`.prettierrc`).
- `provideRouter(routes, withViewTransitions())`.

## UX

- Mobile d'abord (on s'en sert en salle, téléphone à la main) mais utilisable sur
  desktop : pas de largeur figée en px pour la mise en page (`%`, `rem`, `clamp()`,
  `max-width`), zones tactiles d'au moins ~36px.
- Respecter `prefers-reduced-motion` (filet global dans `styles.scss`).
- Retour au clic `:active { transform: scale(...) }`, easing
  `cubic-bezier(0.22, 1, 0.36, 1)`.
- Toute suppression est annulable (toast « Annuler » quelques secondes), jamais
  silencieuse et définitive — voir `SessionPage.remove`/`undo`.
- La couleur des prises est toujours visible à côté d'une voie (pastille).

## Règles de base TypeScript

- Pas de `any`. Si un type est difficilement exprimable, créer une interface/type
  dédié plutôt que d'élargir le typage.
- Toujours typer les paramètres et les valeurs de retour des fonctions publiques.
- Préférer `interface` pour les formes de données, `type` pour les unions/alias.
- Utiliser `const` par défaut ; `let` seulement si la variable est réellement réassignée.
- Pas de valeurs magiques répétées : extraire une constante nommée (ex. `UNDO_DURATION_MS`).
- Une fonction = une responsabilité. Si une méthode fait plusieurs choses distinctes,
  la découper en méthodes privées nommées explicitement.

## Règles de base Angular

- Composants **standalone**, jamais de `NgModule`.
- Utiliser la nouvelle syntaxe de template (`@if`, `@for`, `@switch`), jamais `*ngIf`/`*ngFor`.
- Injection via `inject()`, pas via le constructeur.
- Un service par domaine métier, suffixé `Service` (ex. `SessionService`), annoté
  `@Injectable({ providedIn: 'root' })`.
- Les composants communiquent avec leurs parents via `input()` / `output()` (signal-based),
  pas via `@Input()` / `@Output()` ni `EventEmitter` direct.
- Un composant ne doit pas connaître les détails d'implémentation d'un autre : il passe
  par les `input`/`output` exposés, jamais par un accès direct à l'état interne.
- Chaque route pointe vers un composant `*-page`. Une nouvelle page = sa route dans
  `app.routes.ts` + son entrée dans `bottom-nav.ts` si besoin.
- Nommage : `nom.model.ts`, `nom.service.ts`, `nom.ts`/`.html`/`.scss` (un dossier
  par composant), modèles au singulier.

## Règles spécifiques à ce projet

### État : signaux et `computed`

- Tout l'état réactif passe par `signal()` et `computed()` — pas de champs mutables
  observés « à la main », pas de RxJS pour de l'état simple.
- Une valeur dérivée (compteur, filtre appliqué, pourcentage, message…) est **toujours**
  un `computed`, jamais recalculée à la volée dans le template ou dupliquée dans plusieurs
  méthodes.
- `effect()` est réservé aux effets de bord réels (persistance `localStorage`, déclenchement
  d'une animation…), jamais pour dériver une valeur affichée.

### Visibilité des membres

- `private` par défaut pour tout ce qui n'est utilisé que dans la classe.
- `protected` uniquement pour ce qui est lu depuis le template du composant.
- `public` (donc sans modificateur) réservé à l'API réellement consommée depuis
  l'extérieur de la classe (ex. méthodes d'un service appelées par un composant).
- `readonly` sur toute propriété qui n'est jamais réassignée après son initialisation
  (signaux compris : `protected readonly duplicate = signal(false)`).

### Peu de logique dans le HTML

- Le template ne fait que de l'affichage et de la liaison d'événements. Toute logique
  (condition métier, mise en forme de texte, pluriel, calcul, concaténation de chaînes…)
  est calculée côté composant (`computed`, méthode) et exposée déjà prête à afficher.
- Un `@if`/`@for`/`@switch` structurel reste dans le template (c'est de l'affichage),
  mais la condition elle-même doit rester simple (lecture d'un signal, pas de calcul
  inline).
- Exemple à suivre : `summary = computed(() => ...)` dans `session-page.ts`, affiché en
  `{{ summary() }}` dans le template — pas de `@if`/`@else` imbriqués ni de ternaire
  dans le template pour construire ce message.

### Accolades sur les `if`

- Toujours des accolades, même pour une seule instruction :

  ```ts
  // À éviter
  if (!trimmed) return false;

  // À faire
  if (!trimmed) {
    return false;
  }
  ```

### Code lisible et aéré

- Une ligne vide entre les blocs logiques distincts d'une méthode (garde/retour anticipé,
  calcul, effet de bord, retour final).
- Pas de one-liner qui enchaîne plusieurs opérations (ex. ne pas écrire
  `if (added) input.value = '';` sur une ligne — cf. règle sur les accolades).
- Des noms explicites plutôt que des commentaires : un commentaire n'est utile que pour
  expliquer un _pourquoi_ non évident (contrainte cachée, contournement), jamais pour
  répéter ce que le code dit déjà.

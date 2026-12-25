# CLAUDE.md

Ce fichier donne le contexte et les règles à suivre pour travailler sur ce projet.

## Le projet

« Escalade » est une application Angular (front uniquement, pas de backend pour
l'instant) pour suivre ses séances en salle d'escalade :

1. un **plan interactif** de la salle d'Albi, avec une bascule **Voie / Bloc** : sur le
   plan des voies, chaque point numéroté (relais, 3 à 44) regroupe 1 à 4 voies ; sur le
   plan des blocs, chaque point (secteur S1–S7, S9, S12, S13) regroupe 2 à 14 blocs ;
2. une **liste** de toutes les voies (ou de tous les blocs), sans passer par le plan, triable
   par relais/secteur ou par cotation, inspirée de l'application de la salle ;
3. le **détail d'une voie ou d'un bloc** au clic (cotation, couleur des prises, style,
   profil). Pas de « niveau » (débutant, expert…) : la cotation suffit ; pas de hauteur non
   plus, elle n'apparaît que sur la page Séance ;
4. l'**ajout à la séance du jour** avec un nombre d'**essais** et de **réussites** (« j'ai
   essayé 5 fois, réussi 2 fois » ; 1 et 1 par défaut) et des curseurs de ressenti de 1 à 5
   (ça tire sur les bras, longueur, prises galères). Il n'y a plus de notion d'enchaînée ni
   de flash ;
5. à venir : **statistiques et évolution** (dont les mètres grimpés cumulés).

L'application ne sert que pour **une seule salle : celle d'Albi**. Ses données viennent
de l'application officielle de la salle :

- `carte.jpg` (capture, onglet Voie) : disposition du plan des voies, redessinée en SVG dans
  `public/plan-albi.svg` ;
- `bloc.jpg` (capture, onglet Bloc) : plan des blocs, redessiné dans
  `public/plan-albi-blocs.svg`. Les deux SVG ont le même viewBox `0 0 752 852`, et les
  secteurs de `gym-data.ts` sont en % de cette boîte ;

Les ids de secteur sont préfixés par leur discipline : `R3` (relais 3), `S7` (secteur de
blocs 7). Les secteurs de blocs n'ont pas de numéros 8, 10 et 11 (absents de la source).

Hauteurs (renseignées par l'utilisateur, absentes de la source) : les voies des relais 3 à 17,
43 et 44 font **10 m**, toutes les autres **15 m**, et chaque **bloc 4 m**
(`wall-height.ts`, appliqué dans `gym-data.ts`). Elles ne servent qu'au calcul des mètres
grimpés, affichés sur la page Séance.

Autres limites de cette source : les voies et blocs n'ont ni nom, ni types de prises, une voie n'a pas de couleur et une autre pas de style/profil, et le relais 25 n'apparaît
pas sur la capture (sa position, entre 24 et 26, a été confirmée par l'utilisateur). Sur le
plan des blocs, les numéros des secteurs 1 à 7, 9 et 12 ont été relevés sur une capture nette
fournie par l'utilisateur ; l'emplacement du 13 (dans la grande salle, hors de cette
capture) est confirmé lui aussi. `gym-data.spec.ts` fige cette disposition.

La salle de blocs est à **un autre niveau** que le bas du plan des voies (relais 4 à 13,
boutique) : c'est normal que `plan-albi-blocs.svg` la dessine au même endroit.

Le suivi du projet (avancement, remarques, questions ouvertes) est dans `SUIVI.md` :
le mettre à jour à chaque étape significative.

## Structure

- `src/app/climbing/` — domaine « salle » :
  - `route.model.ts` — `Sector` (point du plan d'une `Discipline` : relais de voies ou
    secteur de blocs, coordonnées en %), `ClimbRoute` (une voie **ou un bloc**, sa
    discipline est celle de son secteur ; couleur, style, profil optionnels ; `heightM`
    renseigné pour toutes les voies et tous les blocs de `gym-data.ts`),
    `HoldColor`, `RouteStyle`, `RouteProfile`.
  - `gym-data.ts` — relais, secteurs de blocs, voies et blocs de la salle d'Albi. Un relais
    a 1 à 4 voies, un secteur de blocs 1 à 14 : vérifié par `gym-data.spec.ts`.
  - `wall-height.ts` — `relaisHeightM()` : hauteur d'une voie selon son relais (10 m ou 15 m) ;
    `BLOC_HEIGHT_M` : 4 m pour chaque bloc.
  - `grade-colors.ts` — couleur du cercle de cotation par dizaine (3 jaune … 7 rouge, 8 gris),
    reprise de l'application de la salle.
  - `route-sort.ts` — `compareRoutes()` : tri des voies par secteur ou par cotation (l'autre
    critère départage).
  - `grade.ts` — fonctions pures sur la cotation française (« 3 », « 4 » et « 4+ » sans
    lettre comptent comme « 3a », « 4a » et « 4a+ ») : `gradeRank` (tri), `compareGrades`.
  - `hold-colors.ts` — couleur de prise → code hexadécimal affiché (pastille vide si la
    couleur est inconnue).
  - `route-label.ts` — `routeLabel()` : libellé d'une voie sans nom (« Orange · dièdre »).
  - `route.service.ts` — `RouteService` : accès aux secteurs (`sectorsOf(discipline)`) et
    aux voies/blocs (`routesOfDiscipline`, ou ceux d'un secteur triés par cotation).
- `src/app/session/` — domaine « séance » :
  - `session.model.ts` — `SessionEntry` (une ligne de séance : une voie avec `attempts`
    essais, de 1 à 50, et `successes` réussites, de 0 à `attempts`), `Feeling` (ressenti
    1–5).
    La cotation et la hauteur sont **copiées** dans l'entrée au moment de l'ajout :
    la salle change ses voies, l'historique et les stats doivent rester justes.
  - `session-storage.ts` — `parseStoredEntries()` relit le `localStorage` sans lui
    faire confiance (JSON invalide, champs manquants, ressenti hors bornes).
    Tout nouveau champ de `SessionEntry` doit y être relu avec une valeur par défaut.
    `normalizeAttempts()` et `normalizeSuccesses()` bornent essais et réussites. Les anciennes
    montées (`count`, `topped`, `flash`) sont migrées à la lecture : `count` devient le nombre
    d'essais, tous réussis si `topped`, aucun sinon ; le flash est perdu.
    `toLocalDateKey()` donne le jour local (AAAA-MM-JJ) d'une séance.
  - `feeling-criteria.ts` — libellés des curseurs de ressenti. Ajouter un critère =
    l'ajouter ici, dans `Feeling` et dans `parseFeeling`.
  - `session.service.ts` — `SessionService` : lignes de séance (signal persisté), séance du
    jour, total d'essais et de réussites, mètres grimpés (hauteur × réussites : un essai raté
    ne compte pas), ajout/retrait/restauration.
- `src/app/shared/` — `plural()`, pluriel français partagé.
- `src/app/confirmation/` — `ConfirmationService` : message éphémère (toast) affiché par la
  page qui l'a demandé.
- `src/app/count-stepper/` — compteur à boutons − et + borné (`input` `label`, `value`, `min`,
  `max` ; `output` `changed`), utilisé pour les essais et les réussites.
- `src/app/discipline-switch/` — bascule Voie / Bloc (`input` `value`, `output` `changed`),
  partagée par les pages Plan et Liste.
- `src/app/gym-map-page/` — page « Plan » (route `/`) : bascule Voie / Bloc (changer de
  plan efface la sélection), plan (`<img>` du SVG de la discipline + un bouton numéroté par
  secteur, positionné en %), bouton de zoom (le plan défile dans sa carte), liste des
  voies ou blocs du secteur choisi, détail.
- `src/app/route-list-page/` — page « Liste » (route `/liste`) : toutes les voies ou tous les
  blocs (propriétés, relais/secteur, cotation, couleur), tri par relais/secteur ou par
  cotation (second clic = ordre inverse), clic sur une ligne = détail et ajout à la séance
  dépliés sous la ligne.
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

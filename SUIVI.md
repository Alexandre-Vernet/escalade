# Suivi du projet Escalade

Note de suivi tenue au fil du travail : avancement, remarques, points ouverts.
Dernière mise à jour : 25/12/2026.

## État actuel

- Plan interactif de la salle d'Albi : **fait** pour les voies (42 relais, 131 voies) et
  les blocs (10 secteurs, 59 blocs), avec une bascule Voie / Bloc.
- Détail d'une voie ou d'un bloc et ajout à la séance du jour : **fait**.
- Page « Séance » : **fonctionne**, mais les mètres grimpés valent 0 (hauteurs inconnues).
- Statistiques et évolution : **à faire**.
- Tests : 42 passent. Build de production : OK.
- Git : les captures (`bloc.jpg`, `voie.jpg`) et `carte.html` sont versionnées. **Non commité** :
  la correction des numéros de blocs, l'audit et la mise à jour de la doc.

## Journal d'avancement

### 25/12/2026 — règles de développement

- Règles TypeScript / Angular / projet ajoutées dans `CLAUDE.md`, fusionnées avec les
  règles existantes (pas de doublon).
- Adaptation de deux exemples au projet : `UNDO_DURATION_MS` et `SessionService`.
- Commit initial `a0a4444` avec tous les fichiers du projet.

### 25/12/2026 — carte interactive de la salle d'Albi

- Plan redessiné en SVG (`public/plan-albi.svg`) d'après `carte.jpg`.
- 131 voies extraites de `carte.html` vers `gym-data.ts` (relais 3 à 44, 1 à 4 voies).
- Un bouton numéroté par relais sur le plan, avec un bouton de zoom pour le mobile.
- Modèle `ClimbRoute` revu : plus de nom ni de types de prises ; ajout du style et du
  profil ; couleur, style, profil et hauteur optionnels.
- Cotations « 3 » et « 4 » (sans lettre) acceptées.
- Nouveau `routeLabel()` : une voie se reconnaît à « Orange · dièdre ».
- Rendu vérifié en lançant l'appli (capture headless comparée à `carte.jpg`).

### 25/12/2026 — Docker, nginx et GitHub Actions

Ces fichiers venaient d'un autre projet (« la-liste-a-mamie ») et n'étaient pas adaptés :

- `test.yml` : job `e2e` supprimé (aucun Playwright, dossier `e2e` ni script `npm run e2e`
  dans le projet). Il reste `npm ci`, `npm test -- --no-watch` et `npm run build`.
- `Dockerfile` : le chemin copié était `dist/la-liste-a-mamie/browser`, il est devenu
  `dist/escalade/browser`. Sans cela, l'image n'aurait pas pu se construire.
- `nginx.conf` : retrait de tout ce qui concernait un service worker, des icônes et de
  Google Fonts (absents ici). Les en-têtes de sécurité étaient sans effet, car nginx ne
  les hérite pas dans une `location` qui déclare son propre `add_header` : ils sont
  maintenant dans `security-headers.conf`, inclus partout.
- `docker-compose.yml` : suppression de `version: '3'` (obsolète).
- `.dockerignore` : retrait des entrées Playwright, ajout de `.github`, `carte.*` et `*.md`.
- Vérifié pour de vrai : build de l'image, conteneur lancé, en-têtes, cache, repli
  `/seance` vers `index.html`, affichage de l'appli sans erreur CSP, workflows validés par
  actionlint.

### 25/12/2026 — section « Bloc »

- Plan des blocs redessiné en SVG (`public/plan-albi-blocs.svg`) d'après `bloc.jpg` : le
  haut de la salle est identique au plan des voies, le bas est remplacé par la salle de
  blocs (située à un autre niveau que le bas du plan des voies).
- 59 blocs extraits de `carte.html` (secteurs S1–S7, S9, S12, S13) vers `gym-data.ts`.
- Bascule Voie / Bloc sur la page Plan ; changer de plan efface la sélection.
- Modèle : `Sector` gagne `discipline` et `number`, ids préfixés (`R3`, `S7`) pour éviter
  les collisions ; `RouteService.sectorsOf()` ; styles de blocs (classic, coordo, physic,
  technic, tricky) et couleur blanche ajoutés ; cotations « 3+ » et « 4+ » acceptées.
- Message de confirmation rendu neutre (« Ajouté à ta séance : … »), valable pour un bloc.
- Vérifié : tests, build, et superposition des points sur le SVG comparée à `bloc.jpg`.

## Remarques

### Plan des blocs : numéros

- **Corrigé** : ma première numérotation (sens horaire, deviné depuis `bloc.jpg`, 430 px de
  large) était fausse, sauf pour le S7. Les numéros viennent maintenant d'une capture nette
  fournie par l'utilisateur : S1 bas gauche, S2 bas centre, S3 bas droite, S4 haut droite,
  S5 / S6 / S7 sur l'îlot (gauche / droite / haut), S9 mur de gauche, S12 jonction avec
  le bloc gris.
- **S13** (grande salle, près du bloc gris) n'est pas sur cette capture : placé par
  élimination, puis **confirmé par l'utilisateur**.
- `gym-data.spec.ts` fige la disposition relative des secteurs.
- Il y a 10 points sur le plan pour 10 secteurs : les numéros 8, 10 et 11 n'existent pas
  dans la source.

### Audit des positions, couleurs et données (25/12/2026)

Méthode : superposition des SVG sur `carte.jpg` et `bloc.jpg`, puis contrôles sur les
données extraites de `carte.html`.

- **Positions** : les points tombent à 2–4 px des points d'origine sur les deux plans, et
  les murs se superposent bien. Les captures étant en basse résolution (surtout `bloc.jpg`),
  on ne peut pas faire mieux sans le plan d'origine.
- **Relais 25** : aucun point d'origine à cet endroit sur la capture ; position déduite,
  **confirmée par l'utilisateur**. Il n'a qu'une voie (7c vert, résistance, dévers).
- **Relais 40** : la couleur « mauve » apparaît deux fois (6a+ et 6b+), seul relais dans
  ce cas, et il a aussi deux 6a+ : probable erreur de la source. Relais 7 : une seule voie
  (4 vert).
- **Voies sans étiquette** : 6b+ du relais 35 sans couleur, 4 vert du relais 11 sans style
  ni profil.
- **Cohérence de la source** : la couleur du cercle de cotation suit toujours la même
  échelle (3 jaune, 4 jaune-orangé, 5 orange, 6 bleu, 7 rouge, 8 gris) : pas d'anomalie.
- **Libellés** : « continuité » et « résistance » sont devinés ; 30 voies portent le style
  « bloc », ambigu dans l'onglet Voie ; les styles des blocs sont affichés tels quels
  (classic, coordo, physic, technic, tricky).
- **Couleurs** : les codes hexadécimaux des prises sont les miens, sans référence dans la
  source ; le blanc (#f2f2f2) se distingue mal du fond clair.

### Déploiement

- **Non testé** : l'envoi sur Docker Hub, la connexion SSH et le redéploiement. Cela
  demande les secrets du dépôt (`DOCKERHUB_*`, `SERVER_*`) et l'environnement
  `production` côté GitHub.
- **`docker-compose.yml` du dépôt n'est pas déployé par le workflow** : le serveur utilise
  sa propre copie dans `/home/debian/apps/escalade/`. Toute modification du compose
  (port 3021, nom du conteneur…) est à reporter à la main sur le serveur.
- Le workflow de déploiement se lance à chaque push sur `main`, même pour un changement
  de documentation seul.
- La CSP garde `'unsafe-inline'` pour les scripts, car le build Angular inline un petit
  script dans `index.html`. On pourrait le retirer en désactivant l'inlining du CSS
  critique dans `angular.json`.

### Données manquantes ou incertaines

- **Hauteurs inconnues** : `carte.html` n'en contient pas. Une montée ajoutée compte 0 m,
  donc le résumé « m grimpés » et la future stat des mètres cumulés sont faussés tant
  qu'on n'a pas les hauteurs.
- **Voies incomplètes dans la source** : le 6b+ du relais 35 n'a pas de couleur, la voie 4
  du relais 11 n'a ni style ni profil.
- **Libellés devinés** : « conti » devient « continuité » et « rési » devient
  « résistance ». À confirmer.
- **Hauteur des blocs** : inconnue elle aussi. Faut-il compter des mètres pour un bloc ?
  Aujourd'hui, un bloc ajouté vaut 0 m.
- **Anciens relais** : les ids des secteurs ont changé (`3` devient `R3`) ; sans effet sur
  les montées enregistrées, qui ne retiennent que l'id de la voie.
- **Précision du plan** : le SVG est tracé à l'œil sur une capture, donc approximatif
  (quelques pixels). Les positions des relais sont relevées de la même façon.
- **Couleurs des prises** : les codes hexadécimaux sont choisis par moi, pas ceux de
  l'appli de la salle.

### Points d'attention techniques

- **Anciennes montées** : celles enregistrées dans le navigateur avant ce changement
  pointent vers des voies qui n'existent plus (ex. `dalle-1`). Elles apparaissent comme
  « Voie démontée » dans la page Séance. À vider (`localStorage`, clé `escalade.entries`)
  ou à laisser s'éteindre.
- **Zones tactiles** : les points du plan font 24 px (zone tactile élargie à environ 37 px).
  **Corrigé après audit** : sur un téléphone (plan de ~330 px), 28 paires de relais
  voisins ont leurs centres à moins de 24 px (jusqu'à 15 px pour 33/34 et 16 px pour 6/7
  et 17/18) : les pastilles se chevauchent sur tout le plan à 100 %. Le zoom ×2,2 est donc
  nécessaire, pas seulement pour 33 et 34.
- **Contraste des numéros** : texte blanc sur l'orange du thème, environ 3,5:1 pour du
  texte de 10 px (sous les 4,5:1 recommandés).
- **Mise en page mobile** : vérifiée seulement à 700 px de large (Edge headless ne descend
  pas sous ~500 px). À tester sur un vrai téléphone.
- **Thème sombre** : le plan reste clair (couleurs fixes dans le SVG).
- **Scripts de génération** : `gym-data.ts` et le SVG ont été produits par des scripts
  jetables, non conservés dans le dépôt. Si la salle change ses voies, il faudra
  les réécrire ou éditer `gym-data.ts` à la main.
- **Fins de ligne** : Git signale LF → CRLF sur tous les fichiers. Un `.gitattributes`
  réglerait le sujet.

## Confirmé par l'utilisateur

- Les positions du relais 25 et du secteur 13 sont correctes.
- La salle de blocs recouvre la boutique sur le plan parce qu'elle est à un autre niveau.
- Les numéros des secteurs de blocs (capture nette) : voir « Plan des blocs : numéros ».

## Questions ouvertes

À trancher plus tard (l'utilisateur a noté ces questions) :

1. **Hauteurs** : as-tu les hauteurs des voies (par mur, par relais ou voie par voie) ?
2. **Mètres des blocs** : les blocs doivent-ils compter dans les mètres grimpés ?
3. **Libellés** : « conti » = continuité et « rési » = résistance, exact ? Comment afficher le
   style « bloc » des 30 voies de l'onglet Voie ?
4. **Relais 40** : mauve en double (6a+ et 6b+) et deux 6a+ : erreur de la source ? À
   vérifier dans l'appli de la salle.
5. **Pastilles sur mobile** : elles se chevauchent à 100 % (28 paires). Les réduire, ouvrir le
   plan zoomé par défaut sur mobile, ou autre ?
6. **Contraste** : assombrir l'orange des numéros (3,5:1 aujourd'hui) ?
7. **Nommage** : renommer `Sector` en `PlanPoint` (« relais » pour les voies, « secteur »
   pour les blocs) pour lever la confusion dans le code ?

## Prochaines étapes possibles

- Renseigner les hauteurs pour que les mètres grimpés soient justes.
- Page de statistiques et d'évolution (mètres cumulés, cotations enchaînées, ressenti).
- Sur le plan, marquer les relais déjà grimpés aujourd'hui.
- Filtrer les voies par cotation, couleur ou profil.
- Tester sur téléphone et ajuster la taille des points.

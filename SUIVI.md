# Suivi du projet Escalade

Note de suivi tenue au fil du travail : avancement, remarques, points ouverts.
Dernière mise à jour : 25/12/2026.

## État actuel

- Plan interactif de la salle d'Albi : **fait** pour les voies (42 relais, 131 voies) et
  les blocs (10 secteurs, 59 blocs), avec une bascule Voie / Bloc.
- **Numéros des secteurs de blocs à vérifier** : seul le S7 est certain (voir Remarques).
- Détail d'une voie ou d'un bloc et ajout à la séance du jour : **fait**.
- Page « Séance » : **fonctionne**, mais les mètres grimpés valent 0 (hauteurs inconnues).
- Statistiques et évolution : **à faire**.
- Tests : 41 passent. Build de production : OK.
- Git : voies, CI et Docker commités (`a0a4444`, `5c867f3`, `4bf3070`). **Non commité** : le
  plan des blocs, `bloc.jpg` et `carte.html`.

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
  blocs.
- 59 blocs extraits de `carte.html` (secteurs S1–S7, S9, S12, S13) vers `gym-data.ts`.
- Bascule Voie / Bloc sur la page Plan ; changer de plan efface la sélection.
- Modèle : `Sector` gagne `discipline` et `number`, ids préfixés (`R3`, `S7`) pour éviter
  les collisions ; `RouteService.sectorsOf()` ; styles de blocs (classic, coordo, physic,
  technic, tricky) et couleur blanche ajoutés ; cotations « 3+ » et « 4+ » acceptées.
- Message de confirmation rendu neutre (« Ajouté à ta séance : … »), valable pour un bloc.
- Vérifié : tests, build, et superposition des points sur le SVG comparée à `bloc.jpg`.

## Remarques

### Plan des blocs : numéros à vérifier

- Sur `bloc.jpg` (430 px de large), les numéros des points sont illisibles. **Seul le
  secteur 7 est certain** : c'est le point bleu sélectionné, reconnu car ses 5 blocs
  (5a bleu, 5c jaune, 6b+ bleu, 6c mauve, 7b noir) correspondent à la liste de la capture.
- Les 9 autres numéros sont une **hypothèse** : sens horaire depuis le haut à gauche de la
  salle (S1 à S6 autour de la salle, S7 sur l'îlot central, puis S9 et S12 sur l'îlot,
  S13 près du bloc gris). Un secteur mal placé affiche les blocs d'un autre point.
- Pour corriger : le tableau `BLOC_DOTS_ON_ROOM` du script de génération donne la position
  de chaque point ; dans `gym-data.ts`, il suffit d'échanger les `x`/`y` des secteurs
  concernés.
- Il y a 10 points sur le plan pour 10 secteurs : les numéros 8, 10 et 11 n'existent pas
  dans la source.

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
- **Relais 25** : absent de la capture. Position déduite entre le 24 et le 26 : à vérifier.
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
  Sur téléphone, 33 et 34 sont à environ 15 px l'un de l'autre : le zoom est nécessaire
  pour les distinguer au doigt.
- **Mise en page mobile** : vérifiée seulement à 700 px de large (Edge headless ne descend
  pas sous ~500 px). À tester sur un vrai téléphone.
- **Thème sombre** : le plan reste clair (couleurs fixes dans le SVG).
- **Scripts de génération** : `gym-data.ts` et le SVG ont été produits par des scripts
  jetables, non conservés dans le dépôt. Si la salle change ses voies, il faudra
  les réécrire ou éditer `gym-data.ts` à la main.
- **Fins de ligne** : Git signale LF → CRLF sur tous les fichiers. Un `.gitattributes`
  réglerait le sujet.

## Questions ouvertes

1. As-tu les hauteurs des voies (par mur, par relais ou voie par voie) ?
2. « conti » = continuité et « rési » = résistance : exact ?
3. Les blocs doivent-ils compter dans les mètres grimpés ?

## Prochaines étapes possibles

- Renseigner les hauteurs pour que les mètres grimpés soient justes.
- Page de statistiques et d'évolution (mètres cumulés, cotations enchaînées, ressenti).
- Sur le plan, marquer les relais déjà grimpés aujourd'hui.
- Filtrer les voies par cotation, couleur ou profil.
- Tester sur téléphone et ajuster la taille des points.

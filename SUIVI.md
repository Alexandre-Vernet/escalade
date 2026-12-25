# Suivi du projet Escalade

Note de suivi tenue au fil du travail : avancement, remarques, points ouverts.
Dernière mise à jour : 25/12/2026.

## État actuel

- Plan interactif de la salle d'Albi : **fait** (plan SVG + 42 relais + 131 voies).
- Détail d'une voie et ajout à la séance du jour : **fait** (adapté aux vraies données).
- Page « Séance » : **fonctionne**, mais les mètres grimpés valent 0 (hauteurs inconnues).
- Statistiques et évolution : **à faire**.
- Tests : 33 passent. Build de production : OK.
- Git : tout est commité (`a0a4444`, `5c867f3` carte, `4bf3070` CI/Docker), sauf `carte.html`.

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

## Remarques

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
- **Blocs non repris** : `carte.html` liste 59 blocs (secteurs S1 à S13), mais on n'a pas leur
  plan.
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

### Dépôt

- `carte.html` (186 Ko, page de l'appli de la salle) n'est pas commité : décision à prendre.
  `carte.jpg` est ajouté à l'index mais pas commité.
- Fichiers Docker et GitHub Actions : vérifiés et corrigés (voir le journal plus haut).
  Nouveau fichier : `security-headers.conf`.

## Questions ouvertes

1. As-tu les hauteurs des voies (par mur, par relais ou voie par voie) ?
2. Où est le relais 25 sur le plan ?
3. « conti » = continuité et « rési » = résistance : exact ?
4. Veux-tu aussi les blocs (il faudrait leur plan) ?
5. Faut-il versionner `carte.html` et `carte.jpg` dans le dépôt ?

## Prochaines étapes possibles

- Renseigner les hauteurs pour que les mètres grimpés soient justes.
- Page de statistiques et d'évolution (mètres cumulés, cotations enchaînées, ressenti).
- Sur le plan, marquer les relais déjà grimpés aujourd'hui.
- Filtrer les voies par cotation, couleur ou profil.
- Tester sur téléphone et ajuster la taille des points.

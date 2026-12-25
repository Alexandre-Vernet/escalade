# Escalade 🧗

Application web (front uniquement pour l'instant) pour suivre ses séances en salle
d'escalade : un plan interactif de la salle, le détail de chaque voie, et un carnet
de séance où l'on note son ressenti.

## Fonctionnalités

### Disponible

- **Plan interactif de la salle** : chaque point du plan est un secteur qui regroupe
  2 ou 3 voies, avec un aperçu des couleurs de prises.
- **Détail d'une voie** : cotation, couleur des prises, style, profil.
- **Ajout à la séance du jour** :
  - nombre d'**essais** et de **réussites** (« j'ai essayé 5 fois, réussi 2 fois ») ;
  - curseurs de ressenti de 1 à 5 : *ça tire sur les bras*, *longueur / endurance*,
    *prises galères*.
- **Ma séance** : liste des voies du jour, nombre d'essais et de réussites et **mètres
  grimpés** (sur les réussites), retrait d'une voie avec possibilité d'annuler.
- Données enregistrées dans le navigateur (`localStorage`).

### À venir

- Le vrai plan de la salle (le plan actuel et les voies sont provisoires).
- Tableau de statistiques et évolution dans le temps (cotations, mètres cumulés,
  ressenti…).
- Historique des séances passées.

## Démarrer

```bash
npm install
npm start        # http://localhost:4200
npm test         # tests (Vitest)
npm run build    # build de production
```

## Stack

Angular 22 (composants standalone, signaux, sans Zone.js), SCSS, Vitest.

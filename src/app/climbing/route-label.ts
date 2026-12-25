import { plural } from '../shared/plural';
import { ClimbRoute } from './route.model';

const UNNAMED_ROUTE_LABEL = 'Voie';

/** Message affiché après l'ajout d'une voie ou d'un bloc à la séance. */
export function addedToSessionMessage(route: ClimbRoute, attempts = 1, successes = 1): string {
  const message = `Ajouté à ta séance : ${routeLabel(route)} (${route.grade})`;

  if (attempts === 1 && successes === 1) {
    return message;
  }

  return `${message} · ${plural(successes, 'réussite', 'réussites')} sur ${plural(attempts, 'essai', 'essais')}`;
}

/** Les voies n'ont pas de nom : on les reconnaît à leur couleur de prises et à leur profil. */
export function routeLabel(route: ClimbRoute): string {
  const parts = [route.color, route.profile].filter((part) => part !== undefined);

  if (parts.length === 0) {
    return UNNAMED_ROUTE_LABEL;
  }

  const label = parts.join(' · ');

  return label.charAt(0).toUpperCase() + label.slice(1);
}

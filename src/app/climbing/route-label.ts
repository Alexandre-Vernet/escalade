import { ClimbRoute } from './route.model';

const UNNAMED_ROUTE_LABEL = 'Voie';

/** Les voies n'ont pas de nom : on les reconnaît à leur couleur de prises et à leur profil. */
export function routeLabel(route: ClimbRoute): string {
  const parts = [route.color, route.profile].filter((part) => part !== undefined);

  if (parts.length === 0) {
    return UNNAMED_ROUTE_LABEL;
  }

  const label = parts.join(' · ');

  return label.charAt(0).toUpperCase() + label.slice(1);
}

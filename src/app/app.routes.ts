import { Routes } from '@angular/router';
import { GymMapPage } from './gym-map-page/gym-map-page';
import { RouteListPage } from './route-list-page/route-list-page';
import { SessionPage } from './session-page/session-page';

export const routes: Routes = [
  { path: '', component: GymMapPage, title: 'Escalade — Plan de la salle' },
  { path: 'liste', component: RouteListPage, title: 'Escalade — Liste des voies et blocs' },
  { path: 'seance', component: SessionPage, title: 'Escalade — Ma séance' },
  { path: '**', redirectTo: '' },
];

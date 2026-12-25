import { Routes } from '@angular/router';
import { GymMapPage } from './gym-map-page/gym-map-page';
import { SessionPage } from './session-page/session-page';

export const routes: Routes = [
  { path: '', component: GymMapPage, title: 'Escalade — Plan de la salle' },
  { path: 'seance', component: SessionPage, title: 'Escalade — Ma séance' },
  { path: '**', redirectTo: '' },
];

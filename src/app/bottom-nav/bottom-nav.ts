import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavLink {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.html',
  styleUrl: './bottom-nav.scss',
})
export class BottomNav {
  protected readonly links: NavLink[] = [
    { path: '/', label: 'Plan', icon: '🗺️' },
    { path: '/liste', label: 'Liste', icon: '📋' },
    { path: '/seance', label: 'Séance', icon: '🧗' },
  ];
}

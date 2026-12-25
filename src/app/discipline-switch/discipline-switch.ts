import { Component, computed, input, output } from '@angular/core';
import { Discipline } from '../climbing/route.model';

interface DisciplineOption {
  value: Discipline;
  label: string;
}

interface DisciplineTab extends DisciplineOption {
  selected: boolean;
}

const DISCIPLINE_OPTIONS: DisciplineOption[] = [
  { value: 'voie', label: 'Voie' },
  { value: 'bloc', label: 'Bloc' },
];

/** Bascule Voie / Bloc, partagée par la page Plan et la page Liste. */
@Component({
  selector: 'app-discipline-switch',
  templateUrl: './discipline-switch.html',
  styleUrl: './discipline-switch.scss',
})
export class DisciplineSwitch {
  readonly value = input.required<Discipline>();
  readonly changed = output<Discipline>();

  protected readonly tabs = computed<DisciplineTab[]>(() =>
    DISCIPLINE_OPTIONS.map((option) => ({ ...option, selected: option.value === this.value() })),
  );

  protected select(discipline: Discipline): void {
    this.changed.emit(discipline);
  }
}

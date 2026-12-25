import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { holdColorHex } from '../climbing/hold-colors';
import { routeLabel } from '../climbing/route-label';
import { ClimbRoute } from '../climbing/route.model';
import { CountStepper } from '../count-stepper/count-stepper';
import { FEELING_CRITERIA } from '../session/feeling-criteria';
import {
  DEFAULT_ATTEMPTS,
  DEFAULT_FEELING_VALUE,
  DEFAULT_SUCCESSES,
  MAX_ATTEMPTS,
  MAX_FEELING,
  MIN_ATTEMPTS,
  MIN_FEELING,
  MIN_SUCCESSES,
} from '../session/session-storage';
import { Feeling, FeelingKey, NewSessionEntry } from '../session/session.model';

const UNKNOWN_VALUE_LABEL = 'non renseigné';

function defaultFeeling(): Feeling {
  return {
    arms: DEFAULT_FEELING_VALUE,
    length: DEFAULT_FEELING_VALUE,
    holds: DEFAULT_FEELING_VALUE,
  };
}

@Component({
  selector: 'app-route-detail',
  imports: [CountStepper],
  templateUrl: './route-detail.html',
  styleUrl: './route-detail.scss',
})
export class RouteDetail {
  readonly route = input.required<ClimbRoute>();
  readonly added = output<NewSessionEntry>();

  protected readonly criteria = FEELING_CRITERIA;
  protected readonly minFeeling = MIN_FEELING;
  protected readonly maxFeeling = MAX_FEELING;
  protected readonly minAttempts = MIN_ATTEMPTS;
  protected readonly maxAttempts = MAX_ATTEMPTS;
  protected readonly minSuccesses = MIN_SUCCESSES;

  // Le formulaire repart à zéro quand on change de voie.
  protected readonly attempts = linkedSignal({
    source: this.route,
    computation: () => DEFAULT_ATTEMPTS,
  });
  protected readonly successes = linkedSignal({
    source: this.route,
    computation: () => DEFAULT_SUCCESSES,
  });
  protected readonly feeling = linkedSignal({ source: this.route, computation: defaultFeeling });

  protected readonly title = computed(() => routeLabel(this.route()));
  protected readonly colorHex = computed(() => holdColorHex(this.route().color));
  protected readonly holdsLabel = computed(
    () => `Prises ${this.route().color ?? UNKNOWN_VALUE_LABEL}`,
  );
  protected readonly style = computed(() => this.route().style ?? UNKNOWN_VALUE_LABEL);
  protected readonly profile = computed(() => this.route().profile ?? UNKNOWN_VALUE_LABEL);

  protected setAttempts(attempts: number): void {
    this.attempts.set(attempts);
    this.successes.update((successes) => Math.min(successes, attempts));
  }

  protected setFeeling(key: FeelingKey, value: string): void {
    this.feeling.update((feeling) => ({ ...feeling, [key]: Number(value) }));
  }

  protected submit(event: Event): void {
    event.preventDefault();

    this.added.emit({
      attempts: this.attempts(),
      successes: this.successes(),
      feeling: this.feeling(),
    });

    this.attempts.set(DEFAULT_ATTEMPTS);
    this.successes.set(DEFAULT_SUCCESSES);
    this.feeling.set(defaultFeeling());
  }
}

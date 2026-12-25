import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { gradeLevel } from '../climbing/grade';
import { holdColorHex } from '../climbing/hold-colors';
import { routeLabel } from '../climbing/route-label';
import { ClimbRoute } from '../climbing/route.model';
import { FEELING_CRITERIA } from '../session/feeling-criteria';
import { DEFAULT_FEELING_VALUE, MAX_FEELING, MIN_FEELING } from '../session/session-storage';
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
  templateUrl: './route-detail.html',
  styleUrl: './route-detail.scss',
})
export class RouteDetail {
  readonly route = input.required<ClimbRoute>();
  readonly added = output<NewSessionEntry>();

  protected readonly criteria = FEELING_CRITERIA;
  protected readonly minFeeling = MIN_FEELING;
  protected readonly maxFeeling = MAX_FEELING;

  // Le formulaire repart à zéro quand on change de voie.
  protected readonly topped = linkedSignal({ source: this.route, computation: () => true });
  protected readonly flash = linkedSignal({ source: this.route, computation: () => false });
  protected readonly feeling = linkedSignal({ source: this.route, computation: defaultFeeling });

  protected readonly title = computed(() => routeLabel(this.route()));
  protected readonly colorHex = computed(() => holdColorHex(this.route().color));
  protected readonly holdsLabel = computed(
    () => `Prises ${this.route().color ?? UNKNOWN_VALUE_LABEL}`,
  );
  protected readonly level = computed(() => gradeLevel(this.route().grade) ?? 'non coté');
  protected readonly height = computed(() => {
    const heightM = this.route().heightM;

    if (!heightM) {
      return UNKNOWN_VALUE_LABEL;
    }

    return `${heightM} m`;
  });
  protected readonly style = computed(() => this.route().style ?? UNKNOWN_VALUE_LABEL);
  protected readonly profile = computed(() => this.route().profile ?? UNKNOWN_VALUE_LABEL);
  protected readonly flashDisabled = computed(() => !this.topped());

  protected setTopped(checked: boolean): void {
    this.topped.set(checked);

    if (!checked) {
      this.flash.set(false);
    }
  }

  protected setFeeling(key: FeelingKey, value: string): void {
    this.feeling.update((feeling) => ({ ...feeling, [key]: Number(value) }));
  }

  protected submit(event: Event): void {
    event.preventDefault();

    this.added.emit({ topped: this.topped(), flash: this.flash(), feeling: this.feeling() });
    this.feeling.set(defaultFeeling());
  }
}

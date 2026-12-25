import { Component, computed, input, output } from '@angular/core';

/** Compteur à boutons − et +, borné entre `min` et `max`. */
@Component({
  selector: 'app-count-stepper',
  templateUrl: './count-stepper.html',
  styleUrl: './count-stepper.scss',
})
export class CountStepper {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly min = input.required<number>();
  readonly max = input.required<number>();
  readonly changed = output<number>();

  protected readonly canDecrease = computed(() => this.value() > this.min());
  protected readonly canIncrease = computed(() => this.value() < this.max());
  protected readonly decreaseLabel = computed(() => `${this.label()} : un de moins`);
  protected readonly increaseLabel = computed(() => `${this.label()} : un de plus`);

  protected decrease(): void {
    this.changed.emit(Math.max(this.min(), this.value() - 1));
  }

  protected increase(): void {
    this.changed.emit(Math.min(this.max(), this.value() + 1));
  }
}

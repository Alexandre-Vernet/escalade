import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CountStepper } from './count-stepper';

describe('CountStepper', () => {
  let fixture: ComponentFixture<CountStepper>;
  let element: HTMLElement;
  let emitted: number[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(CountStepper);
    fixture.componentRef.setInput('label', 'Essais');
    fixture.componentRef.setInput('value', 3);
    fixture.componentRef.setInput('min', 1);
    fixture.componentRef.setInput('max', 5);
    emitted = [];
    fixture.componentInstance.changed.subscribe((value) => emitted.push(value));
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  function button(label: string): HTMLButtonElement {
    return element.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  }

  function setValue(value: number): void {
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
  }

  it('affiche le libellé et la valeur', () => {
    expect(element.querySelector('.count span')?.textContent).toBe('Essais');
    expect(element.querySelector('output')?.textContent?.trim()).toBe('3');
  });

  it('propose la valeur suivante ou précédente au clic', () => {
    button('Essais : un de plus').click();
    button('Essais : un de moins').click();

    expect(emitted).toEqual([4, 2]);
  });

  it('désactive − au minimum et + au maximum', () => {
    setValue(1);
    expect(button('Essais : un de moins').disabled).toBe(true);
    expect(button('Essais : un de plus').disabled).toBe(false);

    setValue(5);
    expect(button('Essais : un de plus').disabled).toBe(true);
    expect(button('Essais : un de moins').disabled).toBe(false);
  });

  it('accepte un minimum à 0 (réussites)', () => {
    fixture.componentRef.setInput('min', 0);
    setValue(0);

    expect(button('Essais : un de moins').disabled).toBe(true);

    setValue(1);
    expect(button('Essais : un de moins').disabled).toBe(false);
  });
});

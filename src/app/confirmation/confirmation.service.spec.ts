import { TestBed } from '@angular/core/testing';
import { CONFIRMATION_DURATION_MS, ConfirmationService } from './confirmation.service';

describe('ConfirmationService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('affiche le message puis l’efface après la durée prévue', () => {
    const service = TestBed.inject(ConfirmationService);

    service.show('Ajouté');
    expect(service.message()).toBe('Ajouté');

    vi.advanceTimersByTime(CONFIRMATION_DURATION_MS - 1);
    expect(service.message()).toBe('Ajouté');

    vi.advanceTimersByTime(1);
    expect(service.message()).toBeNull();
  });

  it('repart de zéro quand un nouveau message arrive avant la fin', () => {
    const service = TestBed.inject(ConfirmationService);

    service.show('Premier');
    vi.advanceTimersByTime(CONFIRMATION_DURATION_MS - 100);
    service.show('Second');
    vi.advanceTimersByTime(200);

    expect(service.message()).toBe('Second');

    vi.advanceTimersByTime(CONFIRMATION_DURATION_MS);
    expect(service.message()).toBeNull();
  });
});

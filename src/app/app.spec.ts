import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  it('affiche le menu de navigation', async () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });

    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const nav = (fixture.nativeElement as HTMLElement).querySelector('nav');

    expect(nav?.textContent).toContain('Plan');
    expect(nav?.textContent).toContain('Liste');
    expect(nav?.textContent).toContain('Séance');
  });
});

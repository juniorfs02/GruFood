import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  UrlTree,
  type ActivatedRouteSnapshot,
  type RouterStateSnapshot,
} from '@angular/router';
import { authGuard, guestGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  function runGuard(user: unknown, guard = authGuard) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { currentUser: () => Promise.resolve(user) } },
      ],
    });
    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Promise<boolean | UrlTree>;
  }

  it('deixa entrar quem está logado', async () => {
    expect(await runGuard({ uid: '123' })).toBe(true);
  });

  it('manda para o login quem não está logado', async () => {
    const result = await runGuard(null);
    const router = TestBed.inject(Router);
    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });

  it('manda quem já está logado do login direto para o app', async () => {
    const result = await runGuard({ uid: '123' }, guestGuard);
    const router = TestBed.inject(Router);
    expect(router.serializeUrl(result as UrlTree)).toBe('/app');
  });

  it('deixa visitante ver o login', async () => {
    expect(await runGuard(null, guestGuard)).toBe(true);
  });
});

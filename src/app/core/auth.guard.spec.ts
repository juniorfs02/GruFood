import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  UrlTree,
  type ActivatedRouteSnapshot,
  type RouterStateSnapshot,
} from '@angular/router';
import { authGuard, demoGuard, guestGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { DemoService } from './demo.service';

describe('guards', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => sessionStorage.clear());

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

  it('/demo liga a demonstração e libera o app sem conta', async () => {
    const result = await runGuard(null, demoGuard);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/app');
    expect(TestBed.inject(DemoService).active()).toBe(true);
    const allowed = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(await allowed).toBe(true);
  });

  it('/demo não troca a conta de quem já está logado', async () => {
    await runGuard({ uid: '123' }, demoGuard);
    expect(TestBed.inject(DemoService).active()).toBe(false);
  });

  it('voltar para o login encerra a demonstração', async () => {
    sessionStorage.setItem('grufood-demo', '1');
    await runGuard(null, guestGuard);
    expect(TestBed.inject(DemoService).active()).toBe(false);
  });
});

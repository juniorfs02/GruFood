import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';
import { DemoService } from './demo.service';

/**
 * Só deixa entrar em rotas internas quem está logado ou na demonstração; os outros voltam para o login.
 * Isso é só a camada de interface: quem protege os dados de verdade são as
 * regras do Firestore (firestore.rules).
 */
export const authGuard: CanActivateFn = async () => {
  if (inject(DemoService).active()) {
    return true;
  }
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = await auth.currentUser();
  return user ? true : router.parseUrl('/');
};

/** Login e cadastro: encerra a demonstração; quem já está logado vai direto para o app. */
export const guestGuard: CanActivateFn = async () => {
  inject(DemoService).exit();
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = await auth.currentUser();
  return user ? router.parseUrl('/app') : true;
};

/** Rota /demo: liga a demonstração e abre o app. Quem tem conta logada vai para o app real. */
export const demoGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const demo = inject(DemoService);
  const router = inject(Router);
  if (!(await auth.currentUser())) {
    demo.enter();
  }
  return router.parseUrl('/app');
};

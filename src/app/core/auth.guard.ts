import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Só deixa entrar em rotas internas quem está logado; os outros voltam para o login.
 * Isso é só a camada de interface: quem protege os dados de verdade são as
 * regras do Firestore (firestore.rules).
 */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = await auth.currentUser();
  return user ? true : router.parseUrl('/');
};

/** Login e cadastro: quem já está logado vai direto para o app. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = await auth.currentUser();
  return user ? router.parseUrl('/app') : true;
};

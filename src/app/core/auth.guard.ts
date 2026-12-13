import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AngularFireAuth } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

/**
 * Só deixa entrar em rotas internas quem está logado; os outros voltam para o login.
 * Isso é só a camada de interface: quem protege os dados de verdade são as
 * regras do Firestore (firestore.rules).
 */
@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private auth: AngularFireAuth, private router: Router) {}

  canActivate(): Observable<boolean | UrlTree> {
    return this.auth.authState.pipe(
      take(1),
      map(user => (user ? true : this.router.parseUrl('/')))
    );
  }
}

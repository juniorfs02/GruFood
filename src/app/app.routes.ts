import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'signup',
    loadComponent: () => import('./pages/signup/signup.page').then((m) => m.SignupPage),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'store',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/store/store.page').then((m) => m.StorePage),
  },
  {
    path: 'edit-store/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/edit-store/edit-store.page').then((m) => m.EditStorePage),
  },
  {
    path: 'sobre',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/sobre/sobre.page').then((m) => m.SobrePage),
  },
  { path: '**', redirectTo: '' },
];

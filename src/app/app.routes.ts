import { Routes } from '@angular/router';
import { authGuard, demoGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'cadastro',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/signup/signup.page').then((m) => m.SignupPage),
  },
  // Entrada sem cadastro; o guard sempre redireciona para o app.
  { path: 'demo', canActivate: [demoGuard], children: [] },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'explorar',
        loadComponent: () => import('./pages/explore/explore.page').then((m) => m.ExplorePage),
      },
      {
        path: 'comunidade',
        loadComponent: () =>
          import('./pages/community/community.page').then((m) => m.CommunityPage),
      },
      {
        path: 'sobre',
        loadComponent: () => import('./pages/about/about.page').then((m) => m.AboutPage),
      },
      { path: '', redirectTo: 'explorar', pathMatch: 'full' },
    ],
  },
  // Formulário fora das abas: tela cheia, com botão de voltar.
  {
    path: 'app/comunidade/novo',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/community-form/community-form.page').then((m) => m.CommunityFormPage),
  },
  {
    path: 'app/comunidade/:id/editar',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/community-form/community-form.page').then((m) => m.CommunityFormPage),
  },
  { path: '**', redirectTo: '' },
];

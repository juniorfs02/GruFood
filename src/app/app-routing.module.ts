import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';

const routes: Routes = [
  {
    path: 'tabs',
    canActivate: [AuthGuard],
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: '',
    loadChildren: () => import('./login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'signup',
    loadChildren: () => import('./signup/signup.module').then( m => m.SignupPageModule)
  },
  {
    path: 'home',
    canActivate: [AuthGuard],
    loadChildren: () => import('./home/home.module').then( m => m.HomePageModule)
  },
  {
    path: 'store',
    canActivate: [AuthGuard],
    loadChildren: () => import('./store/store.module').then( m => m.StorePageModule)
  },
  {
    path: 'edit-store/:type',
    canActivate: [AuthGuard],
    loadChildren: () => import('./edit-store/edit-store.module').then( m => m.EditStorePageModule)
  },
  {
    path: 'view-store',
    canActivate: [AuthGuard],
    loadChildren: () => import('./view-store/view-store.module').then( m => m.ViewStorePageModule)
  },
  {
    path: 'sobre',
    canActivate: [AuthGuard],
    loadChildren: () => import('./sobre/sobre.module').then( m => m.SobrePageModule)
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}

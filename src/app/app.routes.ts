import { Routes } from '@angular/router';


export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./auth/auth-login/auth-login.component')
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard//dashboard.component'),    
  },
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];

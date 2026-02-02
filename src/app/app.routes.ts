import {Routes} from '@angular/router';
import {authGuard} from './shared/guards/auth-guard';
import {adminGuard} from './shared/guards/admin-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./landing/landing').then(m => m.LandingComponent)
  },
  {
    path: 'signup',
    loadComponent: () => import('./signup/signup').then(m => m.Signup)
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login').then(m => m.Login)
  },
  {
    path: 'api/auth/verify-email',
    loadComponent: () => import('./verify-email/verify-email').then(m => m.VerifyEmail)
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin').then(m => m.Admin),
    canActivate: [adminGuard]
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home').then(m => m.Home),
    canActivate: [authGuard]
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./forgot-password/forgot-password').then(m => m.ForgotPassword)
  },
];

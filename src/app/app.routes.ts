import { Routes } from '@angular/router';
import { captchaPageGuard, resultGuard } from './guards/captcha.guard';

/**
 * Application routes configuration
 * 
 * Route structure:
 * - / (home): Welcome screen with start button
 * - /captcha: Multi-stage captcha challenges (protected - requires active session)
 * - /result: Results page (protected - requires completed challenges)
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent),
    title: 'Angul-It - Home'
  },
  {
    path: 'captcha',
    loadComponent: () => import('./components/captcha/captcha.component').then(m => m.CaptchaComponent),
    canActivate: [captchaPageGuard], // Protect captcha route - requires active session
    title: 'Angul-It - Captcha Challenge'
  },
  {
    path: 'result',
    loadComponent: () => import('./components/result/result.component').then(m => m.ResultComponent),
    canActivate: [resultGuard], // Protect result route - requires completed challenges
    title: 'Angul-It - Results'
  },
  {
    path: '**',
    redirectTo: '' // Redirect unknown routes to home
  }
];

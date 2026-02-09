import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { CaptchaStateService } from '../services/captcha-state.service';

/**
 * Guard to protect the captcha route
 * Prevents direct access to captcha page without starting a session from home
 * Redirects to home page if no active session exists
 */
export const captchaPageGuard: CanActivateFn = (route, state) => {
  const captchaState = inject(CaptchaStateService);
  const router = inject(Router);
  
  // Get current progress
  const progress = captchaState.getCurrentProgress();
  
  // Check if there's an active session
  const hasActiveSession = progress.sessionId !== '' && progress.sessionId !== null;
  
  if (hasActiveSession) {
    // Allow access to captcha page
    return true;
  } else {
    // Redirect to home page
    console.warn('Access to captcha page denied: no active session');
    router.navigate(['/']);
    return false;
  }
};

/**
 * Guard to protect the result route
 * Prevents direct access to results page without completing all challenges
 * Redirects to captcha page if challenges are not completed
 */
export const resultGuard: CanActivateFn = (route, state) => {
  const captchaState = inject(CaptchaStateService);
  const router = inject(Router);
  
  // Get current progress
  const progress = captchaState.getCurrentProgress();
  
  // Define total number of challenges (can be made configurable)
  const TOTAL_CHALLENGES = 3;
  
  // Check if all challenges are completed
  const isCompleted = progress.completedStages.length >= TOTAL_CHALLENGES;
  
  if (isCompleted) {
    // Allow access to result page
    return true;
  } else {
    // Redirect to captcha page
    console.warn('Access to result page denied: challenges not completed');
    router.navigate(['/captcha']);
    return false;
  }
};

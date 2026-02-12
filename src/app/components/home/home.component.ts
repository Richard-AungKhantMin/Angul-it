import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CaptchaStateService } from '../../services/captcha-state.service';
import { CaptchaDataService } from '../../services/captcha-data.service';

/**
 * Home Component - Landing page for the captcha application
 * Provides start and reset functionality
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  constructor(
    private router: Router,
    private captchaState: CaptchaStateService,
    private captchaData: CaptchaDataService
  ) {
    // Reset progress in two cases:
    // 1. No results at all (empty localStorage or fresh start)
    // 2. User completed all challenges (coming from result page)
    const results = this.captchaState.getChallengeResults();
    
    if (results.length === 0 || results.length >= 3) {
      // Clear everything - same logic as "Start New Challenge" from result page
      this.captchaState.resetProgress();
    }
  }

  /**
   * Check if there's an existing session to continue
   */
  hasExistingSession(): boolean {
    const progress = this.captchaState.getCurrentProgress();
    return progress.sessionId !== '' && progress.sessionId !== null;
  }

  /**
   * Start a new captcha challenge session
   */
  startChallenge(): void {
    // Reset progress and initialize new session
    this.captchaState.resetProgress();
    this.captchaState.initializeSession();
    
    // Navigate to captcha page
    this.router.navigate(['/captcha']);
  }

  /**
   * Continue existing captcha challenge session
   */
  continueChallenge(): void {
    // Navigate to captcha page without resetting
    this.router.navigate(['/captcha']);
  }
}

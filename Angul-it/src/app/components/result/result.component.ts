import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CaptchaStateService } from '../../services/captcha-state.service';
import { SessionResults, ChallengeResult } from '../../models';

/**
 * Result Component - Displays challenge results and session summary
 * Protected by route guard - only accessible after completing all challenges
 */
@Component({
  selector: 'app-result',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './result.component.html',
  styleUrl: './result.component.scss'
})
export class ResultComponent implements OnInit {
  results: ChallengeResult[] = [];
  sessionResults?: SessionResults;
  
  constructor(
    private router: Router,
    private captchaState: CaptchaStateService
  ) {}

  ngOnInit(): void {
    this.loadResults();
  }

  /**
   * Load and calculate session results
   */
  private loadResults(): void {
    this.results = this.captchaState.getChallengeResults();
    
    if (this.results.length === 0) {
      // No results - redirect to home
      this.router.navigate(['/']);
      return;
    }

    // Calculate session results
    const totalScore = this.results.reduce((sum, r) => sum + r.score, 0);
    const correctAnswers = this.results.filter(r => r.isCorrect).length;
    
    this.sessionResults = {
      results: this.results,
      totalScore,
      averageScore: Math.round(totalScore / this.results.length),
      totalChallenges: this.results.length,
      correctAnswers,
      successRate: Math.round((correctAnswers / this.results.length) * 100),
      completedAt: Date.now()
    };
  }

  /**
   * Start a new challenge session
   */
  startNewChallenge(): void {
    this.captchaState.resetProgress();
    this.router.navigate(['/']);
  }

  /**
   * Get result status class for styling
   */
  getResultClass(result: ChallengeResult): string {
    return result.isCorrect ? 'correct' : 'incorrect';
  }

  /**
   * Get result icon
   */
  getResultIcon(result: ChallengeResult): string {
    return result.isCorrect ? '✓' : '✗';
  }

  /**
   * Get overall performance message
   */
  getPerformanceMessage(): string {
    if (!this.sessionResults) return '';
    
    const rate = this.sessionResults.successRate;
    
    if (rate === 100) return 'Congratulations! You are indeed a human! 🎉(Human celebration emoji)';
    if (rate >= 67) return 'Great job! You passed most challenges! 👏';
    if (rate >= 34) return 'Good effort! Keep practicing! 💪';
    return 'Try again! Practice makes perfect! 🔄';
  }

  /**
   * Get performance level class
   */
  getPerformanceClass(): string {
    if (!this.sessionResults) return '';
    
    const rate = this.sessionResults.successRate;
    
    if (rate === 100) return 'excellent';
    if (rate >= 67) return 'good';
    if (rate >= 34) return 'fair';
    return 'poor';
  }
}

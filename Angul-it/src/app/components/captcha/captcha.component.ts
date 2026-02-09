import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CaptchaStateService } from '../../services/captcha-state.service';
import { CaptchaDataService } from '../../services/captcha-data.service';
import { Challenge, ChallengeType, UserProgress, ChallengeResult } from '../../models';

/**
 * Captcha Component - Main challenge interface
 * Handles multi-stage captcha challenges with form validation
 */
@Component({
  selector: 'app-captcha',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './captcha.component.html',
  styleUrl: './captcha.component.scss'
})
export class CaptchaComponent implements OnInit, OnDestroy {
  // Expose enum to template
  ChallengeType = ChallengeType;
  
  challenges: Challenge[] = [];
  currentChallenge?: Challenge;
  currentStage = 0;
  totalStages = 3;
  
  challengeForm!: FormGroup;
  selectedImages: number[] = [];
  validationError = '';
  
  progress: UserProgress | null = null;
  private progressSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private captchaState: CaptchaStateService,
    private captchaData: CaptchaDataService
  ) {}

  ngOnInit(): void {
    // Subscribe to progress updates
    this.progressSubscription = this.captchaState.progress$.subscribe(progress => {
      this.progress = progress;
      this.currentStage = progress.currentStage;
    });

    // Initialize or load session
    this.initializeSession();
    
    // Load current challenge
    this.loadChallenge();
  }

  ngOnDestroy(): void {
    this.progressSubscription?.unsubscribe();
  }

  /**
   * Initialize session with challenges
   */
  private initializeSession(): void {
    const progress = this.captchaState.getCurrentProgress();
    
    if (!progress.sessionId || progress.completedStages.length === 0 && progress.currentStage === 0) {
      // Generate new challenges
      this.challenges = this.captchaData.generateChallenges(this.totalStages);
      this.captchaState.initializeSession();
    } else {
      // Restore session - regenerate same challenges (in real app, save challenges too)
      this.challenges = this.captchaData.generateChallenges(this.totalStages);
    }
  }

  /**
   * Load challenge for current stage
   */
  private loadChallenge(): void {
    if (this.currentStage < this.challenges.length) {
      this.currentChallenge = this.challenges[this.currentStage];
      this.initializeForm();
      this.selectedImages = [];
      this.validationError = '';
      
      // Restore previous answer if exists
      this.restorePreviousAnswer();
    }
  }

  /**
   * Restore previous answer for the current stage if it exists
   */
  private restorePreviousAnswer(): void {
    if (!this.currentChallenge) return;
    
    const progress = this.captchaState.getCurrentProgress();
    const previousAnswer = progress.answers[this.currentStage];
    
    if (previousAnswer !== undefined && previousAnswer !== null) {
      switch (this.currentChallenge.type) {
        case ChallengeType.IMAGE:
          // Restore selected images
          this.selectedImages = Array.isArray(previousAnswer) ? [...previousAnswer] : [];
          this.challengeForm.patchValue({ selectedImages: this.selectedImages });
          break;
        
        case ChallengeType.MATH:
        case ChallengeType.TEXT:
          // Restore text/number input
          this.challengeForm.patchValue({ answer: previousAnswer });
          break;
      }
    }
  }

  /**
   * Initialize form based on challenge type
   */
  private initializeForm(): void {
    if (!this.currentChallenge) return;

    switch (this.currentChallenge.type) {
      case ChallengeType.IMAGE:
        this.challengeForm = this.fb.group({
          selectedImages: [[], [Validators.required, Validators.minLength(1)]]
        });
        break;
      
      case ChallengeType.MATH:
      case ChallengeType.TEXT:
        this.challengeForm = this.fb.group({
          answer: ['', [Validators.required]]
        });
        break;
    }
  }

  /**
   * Toggle image selection
   */
  toggleImageSelection(index: number): void {
    const idx = this.selectedImages.indexOf(index);
    if (idx > -1) {
      this.selectedImages.splice(idx, 1);
    } else {
      this.selectedImages.push(index);
    }
    
    // Update form value
    this.challengeForm.patchValue({ selectedImages: this.selectedImages });
    this.validationError = '';
  }

  /**
   * Check if image is selected
   */
  isImageSelected(index: number): boolean {
    return this.selectedImages.includes(index);
  }

  /**
   * Submit current challenge
   */
  submitChallenge(): void {
    if (!this.challengeForm.valid) {
      this.validationError = 'Please complete the challenge before proceeding.';
      this.challengeForm.markAllAsTouched();
      return;
    }

    if (!this.currentChallenge) return;

    // Get user answer
    let userAnswer: any;
    if (this.currentChallenge.type === ChallengeType.IMAGE) {
      userAnswer = this.selectedImages.sort((a, b) => a - b);
    } else {
      userAnswer = this.challengeForm.value.answer;
    }

    // Validate answer
    const isCorrect = this.captchaData.validateAnswer(this.currentChallenge, userAnswer);
    const score = this.captchaData.calculateScore(isCorrect);

    // Create result
    const result: ChallengeResult = {
      stageNumber: this.currentStage,
      challenge: this.currentChallenge,
      userAnswer,
      isCorrect,
      score
    };

    // Save result
    this.captchaState.addChallengeResult(result);
    this.captchaState.completeStage(this.currentStage, userAnswer, score);

    // Move to next stage or results
    if (this.currentStage < this.totalStages - 1) {
      this.nextStage();
    } else {
      // All challenges completed
      this.goToResults();
    }
  }

  /**
   * Go to next stage
   */
  nextStage(): void {
    this.captchaState.nextStage();
    this.loadChallenge();
  }

  /**
   * Go to previous stage
   */
  previousStage(): void {
    if (this.canGoPrevious()) {
      this.captchaState.previousStage();
      this.loadChallenge();
    }
  }

  /**
   * Check if can go to previous stage
   */
  canGoPrevious(): boolean {
    return this.currentStage > 0;
  }

  /**
   * Navigate to results page
   */
  goToResults(): void {
    this.router.navigate(['/result']);
  }

  /**
   * Navigate to home page
   */
  goHome(): void {
    this.router.navigate(['/']);
  }

  /**
   * Get progress percentage
   */
  getProgressPercentage(): number {
    return Math.round(((this.currentStage + 1) / this.totalStages) * 100);
  }

  /**
   * Get form control for validation display
   */
  get answerControl() {
    return this.challengeForm.get('answer');
  }

  /**
   * Prevent invalid characters in number input
   * Blocks: e, E, +, -, . (scientific notation and decimal)
   */
  preventInvalidChars(event: KeyboardEvent): void {
    const invalidKeys = ['e', 'E'];
    if (invalidKeys.includes(event.key)) {
      event.preventDefault();
    }
  }
}

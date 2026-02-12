import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UserProgress, DEFAULT_USER_PROGRESS, ChallengeResult } from '../models';
import { StorageService } from './storage.service';

/**
 * Service for managing captcha state and user progress
 * Handles state management and persistence through localStorage
 */
@Injectable({
  providedIn: 'root'
})
export class CaptchaStateService {
  // Private BehaviorSubject to hold the current progress state
  private progressSubject = new BehaviorSubject<UserProgress>(DEFAULT_USER_PROGRESS);
  
  // Public Observable for components to subscribe to
  public progress$: Observable<UserProgress> = this.progressSubject.asObservable();

  // Store for challenge results
  private challengeResults: ChallengeResult[] = [];

  constructor(private storageService: StorageService) {
    this.loadProgress();
    this.loadResults();
  }

  /**
   * Get the current progress value synchronously
   * @returns Current user progress
   */
  getCurrentProgress(): UserProgress {
    return this.progressSubject.getValue();
  }

  /**
   * Update user progress and persist to localStorage
   * @param progress - The updated progress data
   */
  updateProgress(progress: UserProgress): void {
    this.progressSubject.next(progress);
    this.storageService.saveProgress(progress);
  }

  /**
   * Move to the next stage
   */
  nextStage(): void {
    const current = this.getCurrentProgress();
    const updated: UserProgress = {
      ...current,
      currentStage: current.currentStage + 1
    };
    this.updateProgress(updated);
  }

  /**
   * Move to the previous stage
   */
  previousStage(): void {
    const current = this.getCurrentProgress();
    if (current.currentStage > 0) {
      const updated: UserProgress = {
        ...current,
        currentStage: current.currentStage - 1
      };
      this.updateProgress(updated);
    }
  }

  /**
   * Mark a stage as completed with score
   * @param stageNumber - The stage number to mark as completed
   * @param answer - The user's answer
   * @param score - The score achieved
   */
  completeStage(stageNumber: number, answer: any, score: number): void {
    const current = this.getCurrentProgress();
    const updated: UserProgress = {
      ...current,
      completedStages: [...current.completedStages, stageNumber],
      answers: { ...current.answers, [stageNumber]: answer },
      scores: [...current.scores, score]
    };
    this.updateProgress(updated);
  }

  /**
   * Check if a specific stage is completed
   * @param stageNumber - The stage number to check
   * @returns true if completed, false otherwise
   */
  isStageCompleted(stageNumber: number): boolean {
    return this.getCurrentProgress().completedStages.includes(stageNumber);
  }

  /**
   * Check if all challenges are completed
   * @param totalStages - Total number of stages
   * @returns true if all completed, false otherwise
   */
  isAllCompleted(totalStages: number): boolean {
    const progress = this.getCurrentProgress();
    return progress.completedStages.length >= totalStages;
  }

  /**
   * Initialize a new session with a unique ID
   */
  initializeSession(): void {
    const sessionId = this.generateSessionId();
    const progress: UserProgress = {
      ...DEFAULT_USER_PROGRESS,
      sessionId,
      timestamp: Date.now()
    };
    this.updateProgress(progress);
    this.storageService.saveSessionId(sessionId);
    this.challengeResults = [];
    this.storageService.saveResults([]);
  }

  /**
   * Reset progress to initial state
   */
  resetProgress(): void {
    this.storageService.clearAll();
    this.progressSubject.next({ ...DEFAULT_USER_PROGRESS });
    this.challengeResults = [];
  }

  /**
   * Load progress from localStorage on service initialization
   */
  private loadProgress(): void {
    const savedProgress = this.storageService.getProgress();
    if (savedProgress) {
      this.progressSubject.next(savedProgress);
    }
  }

  /**
   * Load challenge results from localStorage
   */
  private loadResults(): void {
    const savedResults = this.storageService.getResults();
    if (savedResults && savedResults.length > 0) {
      this.challengeResults = savedResults;
    }
  }

  /**
   * Generate a unique session ID
   * @returns A unique session identifier
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Add a challenge result
   * @param result - The challenge result to add
   */
  addChallengeResult(result: ChallengeResult): void {
    // Check if a result for this stage already exists
    const existingIndex = this.challengeResults.findIndex(
      r => r.stageNumber === result.stageNumber
    );
    
    if (existingIndex !== -1) {
      // Update existing result
      this.challengeResults[existingIndex] = result;
    } else {
      // Add new result
      this.challengeResults.push(result);
    }
    
    this.storageService.saveResults(this.challengeResults);
  }

  /**
   * Get all challenge results
   * @returns Array of challenge results
   */
  getChallengeResults(): ChallengeResult[] {
    return [...this.challengeResults];
  }

  /**
   * Calculate total score from all results
   * @returns Total score
   */
  getTotalScore(): number {
    return this.challengeResults.reduce((total, result) => total + result.score, 0);
  }

  /**
   * Calculate success rate
   * @returns Success rate as percentage (0-100)
   */
  getSuccessRate(): number {
    if (this.challengeResults.length === 0) return 0;
    const correctCount = this.challengeResults.filter(r => r.isCorrect).length;
    return Math.round((correctCount / this.challengeResults.length) * 100);
  }
}

import { Injectable } from '@angular/core';
import { UserProgress, DEFAULT_USER_PROGRESS, ChallengeResult } from '../models';

/**
 * Service for handling localStorage operations
 * Manages persistence of user progress and session data
 */
@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly PROGRESS_KEY = 'captcha_progress';
  private readonly SESSION_KEY = 'captcha_session';
  private readonly RESULTS_KEY = 'captcha_results';

  /**
   * Save user progress to localStorage
   * @param progress - The user progress data to save
   */
  saveProgress(progress: UserProgress): void {
    try {
      const json = JSON.stringify(progress);
      localStorage.setItem(this.PROGRESS_KEY, json);
    } catch (error) {
      console.error('Failed to save progress to localStorage:', error);
    }
  }

  /**
   * Load user progress from localStorage
   * @returns The saved user progress or null if not found
   */
  getProgress(): UserProgress | null {
    try {
      const json = localStorage.getItem(this.PROGRESS_KEY);
      if (json) {
        return JSON.parse(json);
      }
      return null;
    } catch (error) {
      console.error('Failed to load progress from localStorage:', error);
      return null;
    }
  }

  /**
   * Clear user progress from localStorage
   */
  clearProgress(): void {
    try {
      localStorage.removeItem(this.PROGRESS_KEY);
    } catch (error) {
      console.error('Failed to clear progress from localStorage:', error);
    }
  }

  /**
   * Check if progress data exists in localStorage
   * @returns true if progress exists, false otherwise
   */
  hasProgress(): boolean {
    return localStorage.getItem(this.PROGRESS_KEY) !== null;
  }

  /**
   * Save session ID to localStorage
   * @param sessionId - The session ID to save
   */
  saveSessionId(sessionId: string): void {
    try {
      localStorage.setItem(this.SESSION_KEY, sessionId);
    } catch (error) {
      console.error('Failed to save session ID:', error);
    }
  }

  /**
   * Get session ID from localStorage
   * @returns The session ID or null if not found
   */
  getSessionId(): string | null {
    return localStorage.getItem(this.SESSION_KEY);
  }

  /**
   * Clear session ID from localStorage
   */
  clearSessionId(): void {
    localStorage.removeItem(this.SESSION_KEY);
  }

  /**
   * Save challenge results to localStorage
   * @param results - The challenge results to save
   */
  saveResults(results: ChallengeResult[]): void {
    try {
      const json = JSON.stringify(results);
      localStorage.setItem(this.RESULTS_KEY, json);
    } catch (error) {
      console.error('Failed to save results to localStorage:', error);
    }
  }

  /**
   * Load challenge results from localStorage
   * @returns The saved challenge results or empty array if not found
   */
  getResults(): ChallengeResult[] {
    try {
      const json = localStorage.getItem(this.RESULTS_KEY);
      if (json) {
        return JSON.parse(json);
      }
      return [];
    } catch (error) {
      console.error('Failed to load results from localStorage:', error);
      return [];
    }
  }

  /**
   * Clear challenge results from localStorage
   */
  clearResults(): void {
    try {
      localStorage.removeItem(this.RESULTS_KEY);
    } catch (error) {
      console.error('Failed to clear results from localStorage:', error);
    }
  }

  /**
   * Clear all captcha-related data from localStorage
   */
  clearAll(): void {
    this.clearProgress();
    this.clearSessionId();
    this.clearResults();
  }
}

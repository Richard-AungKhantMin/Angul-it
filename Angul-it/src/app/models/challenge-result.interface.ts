import { Challenge } from './challenge.interface';

/**
 * Interface representing the result of a completed challenge
 */
export interface ChallengeResult {
  /** The stage number (0-indexed) */
  stageNumber: number;
  
  /** The challenge that was presented */
  challenge: Challenge;
  
  /** The user's answer */
  userAnswer: any;
  
  /** Whether the answer was correct */
  isCorrect: boolean;
  
  /** Score achieved (0-100) */
  score: number;
  
  /** Optional: Time taken to complete in seconds */
  timeTaken?: number;
}

/**
 * Interface for the complete session results
 */
export interface SessionResults {
  /** Array of individual challenge results */
  results: ChallengeResult[];
  
  /** Total score across all challenges */
  totalScore: number;
  
  /** Average score */
  averageScore: number;
  
  /** Number of challenges completed */
  totalChallenges: number;
  
  /** Number of correct answers */
  correctAnswers: number;
  
  /** Success rate as a percentage (0-100) */
  successRate: number;
  
  /** Session completion timestamp */
  completedAt: number;
}

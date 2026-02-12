/**
 * Interface representing the user's progress through the captcha challenges
 */
export interface UserProgress {
  /** Unique session identifier */
  sessionId: string;
  
  /** Current stage the user is on (0-indexed) */
  currentStage: number;
  
  /** Array of completed stage numbers */
  completedStages: number[];
  
  /** Map of stage number to user's answer */
  answers: { [stageNumber: number]: any };
  
  /** Array of scores for each completed stage */
  scores: number[];
  
  /** Timestamp when the session was created */
  timestamp: number;
  
  /** Whether all challenges have been completed */
  isCompleted?: boolean;
}

/**
 * Initial/default user progress state
 */
export const DEFAULT_USER_PROGRESS: UserProgress = {
  sessionId: '',
  currentStage: 0,
  completedStages: [],
  answers: {},
  scores: [],
  timestamp: Date.now(),
  isCompleted: false
};

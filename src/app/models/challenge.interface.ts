/**
 * Enum defining the types of challenges available in the captcha system
 */
export enum ChallengeType {
  IMAGE = 'image',
  MATH = 'math',
  TEXT = 'text'
}

/**
 * Interface representing a single challenge in the captcha system
 */
export interface Challenge {
  /** Unique identifier for the challenge */
  id: string;
  
  /** Type of challenge (image selection, math problem, text input) */
  type: ChallengeType;
  
  /** The question or instruction to display to the user */
  question: string;
  
  /** Challenge-specific data (e.g., image URLs, math equation, etc.) */
  data: any;
  
  /** The correct answer(s) for validation */
  correctAnswer: any;
  
  /** Optional: Additional options for the challenge */
  options?: string[];
}

/**
 * Interface for image challenge data
 */
export interface ImageChallengeData {
  /** Array of image URLs to display in the grid */
  images: string[];
  
  /** Description of what to select (e.g., "traffic lights") */
  targetDescription: string;
}

/**
 * Interface for math challenge data
 */
export interface MathChallengeData {
  /** The math equation as a string */
  equation: string;
  
  /** Optional hint for the user */
  hint?: string;
}

/**
 * Interface for text challenge data
 */
export interface TextChallengeData {
  /** The text pattern or expected input */
  pattern: string;
  
  /** Placeholder text for the input */
  placeholder?: string;
  
  /** Whether the input is case-sensitive */
  caseSensitive?: boolean;
  
  /** Optional: Image URL for image-based text captcha */
  imageUrl?: string;
}

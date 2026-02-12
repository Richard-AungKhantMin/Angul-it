import { Injectable } from '@angular/core';
import { 
  Challenge, 
  ChallengeType, 
  ImageChallengeData,
  MathChallengeData,
  TextChallengeData 
} from '../models';

/**
 * Service for generating and managing different types of captcha challenges
 */
@Injectable({
  providedIn: 'root'
})
export class CaptchaDataService {
  // Sample image URLs for image challenges
  // r{n}.jpg = right/correct images, w{n}.jpg = wrong images
  private readonly sampleImages = [
    'assets/images/r1.jpg',
    'assets/images/r2.jpg',
    'assets/images/r3.jpg',
    'assets/images/r4.jpg',
    'assets/images/r5.jpg',
    'assets/images/r6.jpg',
    'assets/images/w1.jpg',
    'assets/images/w2.jpg',
    'assets/images/w3.png',
    'assets/images/w4.jpg',
    'assets/images/w5.jpg',
    'assets/images/w6.jpg',
    'assets/images/w7.jpg',
    'assets/images/w8.jpg',
  ];

  // Text captcha images - filename without extension is the correct answer
  private readonly textCaptchaImages = [
    { path: 'assets/textImages/226md.png', answer: '226md' },
    { path: 'assets/textImages/33ng4.png', answer: '33ng4' },
    { path: 'assets/textImages/44xe8.png', answer: '44xe8' },
    { path: 'assets/textImages/5ep3n.png', answer: '5ep3n' },
    { path: 'assets/textImages/7d44m.png', answer: '7d44m' },
  ];

  /**
   * Generate a random set of challenges for a session
   * Fixed order: 1. Image, 2. Text, 3. Math
   * @param count - Number of challenges to generate
   * @param types - Optional array of specific challenge types to use
   * @returns Array of challenges
   */
  generateChallenges(count: number = 3, types?: ChallengeType[]): Challenge[] {
    const challenges: Challenge[] = [];
    
    // Fixed order: Image -> Text -> Math
    const fixedOrder = [ChallengeType.IMAGE, ChallengeType.TEXT, ChallengeType.MATH];
    
    for (let i = 0; i < count; i++) {
      const challengeType = fixedOrder[i] || fixedOrder[0]; // Fallback to IMAGE if more than 3
      
      switch (challengeType) {
        case ChallengeType.IMAGE:
          challenges.push(this.generateImageChallenge(i));
          break;
        case ChallengeType.MATH:
          challenges.push(this.generateMathChallenge(i));
          break;
        case ChallengeType.TEXT:
          challenges.push(this.generateTextChallenge(i));
          break;
      }
    }

    return challenges;
  }

  /**
   * Generate an image selection challenge
   * @param id - Unique identifier
   * @returns Image challenge
   */
  private generateImageChallenge(id: number): Challenge {
    const target = 'Gritlab';
    
    // Shuffle images and select 9 random ones
    const shuffled = [...this.sampleImages].sort(() => Math.random() - 0.5);
    const selectedImages = shuffled.slice(0, 9);
    
    // Find indices of correct images (images starting with 'r' for right)
    const correctIndices: number[] = [];
    selectedImages.forEach((imagePath, index) => {
      // Check if the image filename starts with 'r' (right/correct)
      if (imagePath.includes('/r') && imagePath.split('/').pop()?.startsWith('r')) {
        correctIndices.push(index);
      }
    });

    const data: ImageChallengeData = {
      images: selectedImages,
      targetDescription: target
    };

    return {
      id: `image_${id}`,
      type: ChallengeType.IMAGE,
      question: `Select all images that are in ${target}`,
      data,
      correctAnswer: correctIndices.sort((a, b) => a - b)
    };
  }

  /**
   * Generate a math problem challenge
   * @param id - Unique identifier
   * @returns Math challenge
   */
  private generateMathChallenge(id: number): Challenge {
    // Generate random math problems
    const operations = ['+', '-', '*'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    let num1: number, num2: number, answer: number;
    
    switch (operation) {
      case '+':
        num1 = Math.floor(Math.random() * 50) + 1;
        num2 = Math.floor(Math.random() * 50) + 1;
        answer = num1 + num2;
        break;
      case '-':
        num1 = Math.floor(Math.random() * 50) + 20;
        num2 = Math.floor(Math.random() * (num1 - 1)) + 1;
        answer = num1 - num2;
        break;
      case '*':
        num1 = Math.floor(Math.random() * 12) + 1;
        num2 = Math.floor(Math.random() * 12) + 1;
        answer = num1 * num2;
        break;
      default:
        num1 = 1;
        num2 = 1;
        answer = 2;
    }

    const equation = `${num1} ${operation} ${num2}`;
    
    const data: MathChallengeData = {
      equation,
      hint: 'Enter the numeric answer'
    };

    return {
      id: `math_${id}`,
      type: ChallengeType.MATH,
      question: `What is ${equation}?`,
      data,
      correctAnswer: answer
    };
  }

  /**
   * Generate a text input challenge
   * @param id - Unique identifier
   * @returns Text challenge
   */
  private generateTextChallenge(id: number): Challenge {
    // Randomly select a captcha image
    const selected = this.textCaptchaImages[Math.floor(Math.random() * this.textCaptchaImages.length)];
    
    const data: TextChallengeData = {
      pattern: selected.answer,
      placeholder: 'Enter the text you see',
      caseSensitive: true,
      imageUrl: selected.path
    };

    return {
      id: `text_${id}`,
      type: ChallengeType.TEXT,
      question: 'Type the text shown in the image',
      data,
      correctAnswer: selected.answer
    };
  }

  /**
   * Validate user answer against correct answer
   * @param challenge - The challenge
   * @param userAnswer - User's answer
   * @returns true if correct, false otherwise
   */
  validateAnswer(challenge: Challenge, userAnswer: any): boolean {
    switch (challenge.type) {
      case ChallengeType.IMAGE:
        return this.validateImageAnswer(challenge.correctAnswer, userAnswer);
      case ChallengeType.MATH:
        return this.validateMathAnswer(challenge.correctAnswer, userAnswer);
      case ChallengeType.TEXT:
        return this.validateTextAnswer(challenge, userAnswer);
      default:
        return false;
    }
  }

  /**
   * Validate image selection answer
   */
  private validateImageAnswer(correct: number[], answer: number[]): boolean {
    if (!Array.isArray(answer) || answer.length !== correct.length) {
      return false;
    }
    const sortedAnswer = [...answer].sort((a, b) => a - b);
    const sortedCorrect = [...correct].sort((a, b) => a - b);
    return JSON.stringify(sortedAnswer) === JSON.stringify(sortedCorrect);
  }

  /**
   * Validate math answer
   */
  private validateMathAnswer(correct: number, answer: any): boolean {
    const numAnswer = Number(answer);
    return !isNaN(numAnswer) && numAnswer === correct;
  }

  /**
   * Validate text answer
   */
  private validateTextAnswer(challenge: Challenge, answer: string): boolean {
    const data = challenge.data as TextChallengeData;
    const correctAnswer = challenge.correctAnswer as string;
    
    if (data.caseSensitive) {
      return answer === correctAnswer;
    } else {
      return answer.toLowerCase() === correctAnswer.toLowerCase();
    }
  }

  /**
   * Calculate score based on correctness
   * @param isCorrect - Whether the answer was correct
   * @returns Score (0-100)
   */
  calculateScore(isCorrect: boolean): number {
    return isCorrect ? 100 : 0;
  }
}

/**
 * QuizManager - Manages quiz flow with deduplication, dynamic difficulty, and hints
 */

const quizBank = require('./quiz-bank.js');

class QuizManager {
  constructor() {
    this.usedIndices = new Set();
    this.currentDifficulty = 1;
    this.correctStreak = 0;
    this.questions = this.shuffleBank();
    this.currentIndex = 0;
  }

  /**
   * Shuffle the quiz bank and sort by difficulty
   * @returns {array} shuffled questions
   */
  shuffleBank() {
    const bank = quizBank.slice();
    // Shuffle within difficulty groups
    const easy = bank.filter(q => q.difficulty === 1);
    const medium = bank.filter(q => q.difficulty === 2);
    const hard = bank.filter(q => q.difficulty === 3);

    return [
      ...this.shuffle(easy),
      ...this.shuffle(medium),
      ...this.shuffle(hard)
    ];
  }

  /**
   * Get next question based on current difficulty
   * @returns {object|null} question object or null if no more questions
   */
  getNextQuestion() {
    if (this.currentIndex >= this.questions.length) {
      return null;
    }

    // Find a question matching current difficulty (or closest)
    let question = null;
    let searchIndex = this.currentIndex;

    // Try to find question at current difficulty
    for (let i = searchIndex; i < this.questions.length; i++) {
      if (!this.usedIndices.has(i)) {
        const q = this.questions[i];
        if (q.difficulty <= this.currentDifficulty) {
          question = q;
          this.usedIndices.add(i);
          this.currentIndex = i + 1;
          break;
        }
      }
    }

    // If no matching difficulty found, just get next available
    if (!question) {
      for (let i = 0; i < this.questions.length; i++) {
        if (!this.usedIndices.has(i)) {
          question = this.questions[i];
          this.usedIndices.add(i);
          this.currentIndex = i + 1;
          break;
        }
      }
    }

    if (!question) return null;

    // Shuffle options for this question
    const shuffledOptions = this.shuffle(question.options.slice());

    return {
      emoji: question.emoji,
      answer: question.answer,
      options: shuffledOptions,
      explanation: question.explanation,
      difficulty: question.difficulty
    };
  }

  /**
   * Record a correct answer and adjust difficulty
   */
  recordCorrect() {
    this.correctStreak++;
    if (this.correctStreak >= 5 && this.currentDifficulty < 3) {
      this.currentDifficulty++;
      this.correctStreak = 0;
    }
  }

  /**
   * Record a wrong answer and reset streak
   */
  recordWrong() {
    this.correctStreak = 0;
    if (this.currentDifficulty > 1) {
      this.currentDifficulty--;
    }
  }

  /**
   * Get how many questions are left
   * @returns {number}
   */
  getRemainingCount() {
    return this.questions.length - this.usedIndices.size;
  }

  /**
   * Get total number of questions available
   * @returns {number}
   */
  getTotalCount() {
    return this.questions.length;
  }

  /**
   * Get current difficulty level
   * @returns {number}
   */
  getDifficulty() {
    return this.currentDifficulty;
  }

  /**
   * Shuffle array (Fisher-Yates)
   * @param {array} arr
   * @returns {array}
   */
  shuffle(arr) {
    const result = arr.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /**
   * Reset the manager for a new game
   */
  reset() {
    this.usedIndices = new Set();
    this.currentDifficulty = 1;
    this.correctStreak = 0;
    this.questions = this.shuffleBank();
    this.currentIndex = 0;
  }
}

module.exports = QuizManager;

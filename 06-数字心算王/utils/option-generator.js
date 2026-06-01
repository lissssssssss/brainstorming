/**
 * OptionGenerator - Generates plausible wrong answers for math questions
 */

const OptionGenerator = {
  /**
   * Generate 4 options including the correct answer
   * @param {number} correctAnswer - the correct answer
   * @param {number} difficulty - difficulty level 1-4
   * @returns {number[]} array of 4 options (shuffled)
   */
  generate(correctAnswer, difficulty) {
    const options = [correctAnswer];
    const range = this.getRange(correctAnswer, difficulty);

    while (options.length < 4) {
      const wrong = this.generateWrongAnswer(correctAnswer, range, options);
      if (wrong !== null && !options.includes(wrong)) {
        options.push(wrong);
      }
    }

    // Shuffle options
    return this.shuffle(options);
  },

  /**
   * Get the range for wrong answer generation based on difficulty
   */
  getRange(answer, difficulty) {
    const absAnswer = Math.abs(answer);
    switch (difficulty) {
      case 1:
        return Math.max(3, Math.floor(absAnswer * 0.5));
      case 2:
        return Math.max(5, Math.floor(absAnswer * 0.3));
      case 3:
        return Math.max(10, Math.floor(absAnswer * 0.25));
      case 4:
        return Math.max(15, Math.floor(absAnswer * 0.2));
      default:
        return Math.max(5, Math.floor(absAnswer * 0.3));
    }
  },

  /**
   * Generate a single plausible wrong answer
   */
  generateWrongAnswer(correct, range, existing) {
    const strategies = [
      // Off by small amount
      () => correct + this.randInt(1, Math.max(2, Math.floor(range * 0.3))),
      () => correct - this.randInt(1, Math.max(2, Math.floor(range * 0.3))),
      // Off by larger amount
      () => correct + this.randInt(Math.floor(range * 0.3), range),
      () => correct - this.randInt(Math.floor(range * 0.3), range),
      // Digit swap (for numbers > 10)
      () => {
        if (correct > 10) {
          const str = correct.toString();
          if (str.length >= 2) {
            const lastTwo = str.slice(-2);
            return parseInt(str.slice(0, -2) + lastTwo[1] + lastTwo[0]);
          }
        }
        return correct + this.randInt(1, range);
      },
      // Common mistake: off by 10
      () => correct + 10,
      () => correct - 10
    ];

    // Try multiple strategies
    for (let attempts = 0; attempts < 20; attempts++) {
      const strategy = strategies[Math.floor(Math.random() * strategies.length)];
      const wrong = strategy();

      if (wrong !== correct && wrong > 0 && !existing.includes(wrong) && Number.isInteger(wrong)) {
        return wrong;
      }
    }

    // Fallback: just offset
    for (let i = 1; i <= 20; i++) {
      const candidate = correct + i;
      if (!existing.includes(candidate)) return candidate;
      const candidate2 = correct - i;
      if (candidate2 > 0 && !existing.includes(candidate2)) return candidate2;
    }

    return correct + existing.length + 1;
  },

  /**
   * Shuffle an array (Fisher-Yates)
   */
  shuffle(arr) {
    const result = arr.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  },

  /**
   * Random integer between min and max (inclusive)
   */
  randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
};

module.exports = OptionGenerator;

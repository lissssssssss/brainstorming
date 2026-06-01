/**
 * QuestionGenerator - Generates math questions with dynamic difficulty
 */

const QuestionGenerator = {
  /**
   * Generate a math question based on difficulty level
   * @param {number} difficulty - 1-4 difficulty level
   * @returns {object} { text: string, answer: number }
   */
  generate(difficulty) {
    switch (difficulty) {
      case 1:
        return this.generateEasy();
      case 2:
        return this.generateNormal();
      case 3:
        return this.generateHard();
      case 4:
        return this.generateHell();
      default:
        return this.generateNormal();
    }
  },

  /**
   * Easy: single digit addition and subtraction
   */
  generateEasy() {
    const ops = ['+', '-'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer;

    if (op === '+') {
      a = this.randInt(1, 9);
      b = this.randInt(1, 9);
      answer = a + b;
    } else {
      a = this.randInt(2, 10);
      b = this.randInt(1, a - 1);
      answer = a - b;
    }

    return { text: `${a} ${op} ${b} = ?`, answer };
  },

  /**
   * Normal: two-digit add/subtract/multiply
   */
  generateNormal() {
    const ops = ['+', '-', '*'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer;

    if (op === '+') {
      a = this.randInt(10, 50);
      b = this.randInt(10, 50);
      answer = a + b;
    } else if (op === '-') {
      a = this.randInt(20, 99);
      b = this.randInt(10, a - 1);
      answer = a - b;
    } else {
      a = this.randInt(2, 12);
      b = this.randInt(2, 9);
      answer = a * b;
    }

    const opDisplay = op === '*' ? '×' : op;
    return { text: `${a} ${opDisplay} ${b} = ?`, answer };
  },

  /**
   * Hard: includes division and larger numbers
   */
  generateHard() {
    const ops = ['+', '-', '*', '/'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer;

    if (op === '+') {
      a = this.randInt(50, 200);
      b = this.randInt(50, 200);
      answer = a + b;
    } else if (op === '-') {
      a = this.randInt(100, 300);
      b = this.randInt(50, a - 1);
      answer = a - b;
    } else if (op === '*') {
      a = this.randInt(10, 25);
      b = this.randInt(3, 12);
      answer = a * b;
    } else {
      b = this.randInt(2, 12);
      answer = this.randInt(3, 20);
      a = b * answer;
    }

    let opDisplay = op;
    if (op === '*') opDisplay = '×';
    if (op === '/') opDisplay = '÷';

    return { text: `${a} ${opDisplay} ${b} = ?`, answer };
  },

  /**
   * Hell: three-digit mixed operations
   */
  generateHell() {
    const type = Math.floor(Math.random() * 4);
    let text, answer;

    if (type === 0) {
      // Three number addition
      const a = this.randInt(100, 500);
      const b = this.randInt(100, 500);
      const c = this.randInt(10, 99);
      answer = a + b + c;
      text = `${a} + ${b} + ${c} = ?`;
    } else if (type === 1) {
      // Large multiplication
      const a = this.randInt(20, 50);
      const b = this.randInt(10, 30);
      answer = a * b;
      text = `${a} × ${b} = ?`;
    } else if (type === 2) {
      // Mixed add and multiply
      const a = this.randInt(10, 30);
      const b = this.randInt(2, 9);
      const c = this.randInt(10, 50);
      answer = a * b + c;
      text = `${a} × ${b} + ${c} = ?`;
    } else {
      // Large subtraction
      const a = this.randInt(500, 999);
      const b = this.randInt(100, a - 1);
      answer = a - b;
      text = `${a} - ${b} = ?`;
    }

    return { text, answer };
  },

  /**
   * Generate random integer between min and max (inclusive)
   */
  randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
};

module.exports = QuestionGenerator;

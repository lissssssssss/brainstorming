/**
 * SequenceManager - Manages the Simon game color sequence
 */
const COLORS = ['red', 'green', 'blue', 'yellow'];

class SequenceManager {
  constructor() {
    this.sequence = [];
  }

  /**
   * Add a random color to the sequence
   */
  addStep() {
    const randomIndex = Math.floor(Math.random() * COLORS.length);
    this.sequence.push(COLORS[randomIndex]);
  }

  /**
   * Get the current sequence
   */
  getSequence() {
    return this.sequence.slice();
  }

  /**
   * Get current sequence length
   */
  getLength() {
    return this.sequence.length;
  }

  /**
   * Check if the input at a given index is correct
   */
  checkInput(index, color) {
    if (index < 0 || index >= this.sequence.length) {
      return false;
    }
    return this.sequence[index] === color;
  }

  /**
   * Check if the full input sequence is correct
   */
  checkFullSequence(inputSequence) {
    if (inputSequence.length !== this.sequence.length) {
      return false;
    }
    return inputSequence.every((color, index) => color === this.sequence[index]);
  }

  /**
   * Reset the sequence
   */
  reset() {
    this.sequence = [];
  }

  /**
   * Get display interval based on level (ms)
   */
  getDisplayInterval() {
    const level = this.sequence.length;
    if (level <= 4) return 800;
    if (level <= 7) return 650;
    if (level <= 10) return 500;
    if (level <= 14) return 400;
    return 300;
  }

  /**
   * Get the available colors
   */
  static getColors() {
    return COLORS.slice();
  }
}

module.exports = SequenceManager;

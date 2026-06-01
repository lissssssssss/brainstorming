/**
 * Animation utilities for the Simon game
 */

const Animation = {
  /**
   * Create a flash animation configuration
   * @param {number} duration - animation duration in ms
   * @returns {object} animation config
   */
  createFlash(duration = 300) {
    return {
      duration: duration,
      timingFunction: 'ease-in-out'
    };
  },

  /**
   * Calculate delay between sequence items based on level
   * @param {number} level - current game level
   * @returns {number} delay in ms
   */
  getSequenceDelay(level) {
    if (level <= 4) return 800;
    if (level <= 7) return 650;
    if (level <= 10) return 500;
    if (level <= 14) return 400;
    return 300;
  },

  /**
   * Get the gap between flashes
   * @param {number} level - current game level
   * @returns {number} gap in ms
   */
  getFlashGap(level) {
    return 200;
  },

  /**
   * Calculate total show time for a sequence
   * @param {number} level - current level (sequence length)
   * @returns {number} total time in ms
   */
  getTotalShowTime(level) {
    const delay = this.getSequenceDelay(level);
    const gap = this.getFlashGap(level);
    return level * (delay + gap);
  },

  /**
   * Get feedback animation duration for correct/wrong input
   * @param {boolean} correct - whether the input was correct
   * @returns {number} duration in ms
   */
  getFeedbackDuration(correct) {
    return correct ? 200 : 500;
  },

  /**
   * Create scale animation params
   * @param {number} scale - target scale
   * @param {number} duration - duration in ms
   * @returns {object}
   */
  createScale(scale, duration = 200) {
    return {
      scale: scale,
      duration: duration,
      timingFunction: 'ease-out'
    };
  }
};

module.exports = Animation;

/**
 * PrecisionTimer - High-precision timer using Date.now() for mini-program environment
 * (performance.now() is not available in Douyin mini-programs, so we use Date.now())
 */

class PrecisionTimer {
  constructor() {
    this.startTime = 0;
    this.endTime = 0;
    this.running = false;
  }

  /**
   * Start the timer
   */
  start() {
    this.startTime = Date.now();
    this.endTime = 0;
    this.running = true;
  }

  /**
   * Stop the timer and return elapsed time in seconds
   * @returns {number} elapsed time in seconds (with millisecond precision)
   */
  stop() {
    if (!this.running) return 0;
    this.endTime = Date.now();
    this.running = false;
    return this.getElapsed();
  }

  /**
   * Get elapsed time in seconds
   * @returns {number} elapsed seconds
   */
  getElapsed() {
    const end = this.endTime || Date.now();
    return (end - this.startTime) / 1000;
  }

  /**
   * Check if timer is currently running
   * @returns {boolean}
   */
  isRunning() {
    return this.running;
  }

  /**
   * Reset the timer
   */
  reset() {
    this.startTime = 0;
    this.endTime = 0;
    this.running = false;
  }

  /**
   * Calculate error between estimated and target time
   * @param {number} estimated - estimated time in seconds
   * @param {number} target - target time in seconds
   * @returns {number} absolute error in seconds
   */
  static calculateError(estimated, target) {
    return Math.abs(estimated - target);
  }

  /**
   * Calculate percentage error
   * @param {number} estimated - estimated time in seconds
   * @param {number} target - target time in seconds
   * @returns {number} percentage error
   */
  static calculatePercentError(estimated, target) {
    if (target === 0) return 0;
    return (Math.abs(estimated - target) / target) * 100;
  }
}

module.exports = PrecisionTimer;

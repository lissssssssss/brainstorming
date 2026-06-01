/**
 * Game Engine for Speed Tap Challenge
 * Handles timer, counter, and anti-cheat detection
 */

class GameEngine {
  constructor() {
    this.tapTimestamps = [];
    this.validTaps = 0;
    this.startTime = 0;
    this.endTime = 0;
    this.isRunning = false;
    this.cheatingDetected = false;
    this.MIN_TAP_INTERVAL = 20; // minimum ms between taps
    this.PATTERN_WINDOW = 10; // number of taps to check for patterns
    this.PATTERN_VARIANCE_THRESHOLD = 5; // ms variance threshold for robotic detection
  }

  start() {
    this.tapTimestamps = [];
    this.validTaps = 0;
    this.startTime = Date.now();
    this.endTime = this.startTime + 10000;
    this.isRunning = true;
    this.cheatingDetected = false;
  }

  stop() {
    this.isRunning = false;
  }

  getElapsed() {
    if (!this.isRunning) return 10000;
    return Date.now() - this.startTime;
  }

  recordTap() {
    if (!this.isRunning) {
      return { valid: false, count: this.validTaps, reason: 'game_not_running' };
    }

    const now = Date.now();

    if (now > this.endTime) {
      this.isRunning = false;
      return { valid: false, count: this.validTaps, reason: 'time_expired' };
    }

    // Anti-cheat: Check minimum interval
    if (this.tapTimestamps.length > 0) {
      const lastTap = this.tapTimestamps[this.tapTimestamps.length - 1];
      const interval = now - lastTap;

      if (interval < this.MIN_TAP_INTERVAL) {
        return { valid: false, count: this.validTaps, reason: 'too_fast' };
      }
    }

    // Record the tap
    this.tapTimestamps.push(now);
    this.validTaps++;

    // Anti-cheat: Check for robotic patterns
    if (this.tapTimestamps.length >= this.PATTERN_WINDOW) {
      if (this.detectRoboticPattern()) {
        this.cheatingDetected = true;
        // Don't reject immediately but flag it
      }
    }

    return { valid: true, count: this.validTaps, reason: 'ok' };
  }

  detectRoboticPattern() {
    const recent = this.tapTimestamps.slice(-this.PATTERN_WINDOW);
    const intervals = [];

    for (let i = 1; i < recent.length; i++) {
      intervals.push(recent[i] - recent[i - 1]);
    }

    // Calculate variance of intervals
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);

    // If standard deviation is extremely low, it's likely a bot
    // Human tapping naturally has variation > 5ms
    return stdDev < this.PATTERN_VARIANCE_THRESHOLD;
  }

  getValidCount() {
    // If cheating was detected, reduce score by 30%
    if (this.cheatingDetected) {
      return Math.floor(this.validTaps * 0.7);
    }
    return this.validTaps;
  }

  getStats() {
    return {
      totalTaps: this.tapTimestamps.length,
      validTaps: this.validTaps,
      cheatingDetected: this.cheatingDetected,
      duration: this.isRunning ? Date.now() - this.startTime : this.endTime - this.startTime,
      avgInterval: this.tapTimestamps.length > 1
        ? (this.tapTimestamps[this.tapTimestamps.length - 1] - this.tapTimestamps[0]) / (this.tapTimestamps.length - 1)
        : 0
    };
  }
}

module.exports = GameEngine;

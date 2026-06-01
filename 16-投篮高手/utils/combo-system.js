/**
 * Combo system for basketball game
 * Tracks consecutive hits and applies multipliers
 *
 * Combo multiplier thresholds:
 * - 4 consecutive: 2x
 * - 7 consecutive: 3x
 * - 10 consecutive: 5x
 */

class ComboSystem {
  constructor() {
    this.combo = 0;
    this.maxCombo = 0;
    this.totalHits = 0;
    this.totalMisses = 0;
    this.swishCount = 0;
  }

  /**
   * Called when player scores
   * Returns { combo, multiplier }
   */
  hit(isSwish) {
    this.combo++;
    this.totalHits++;
    if (isSwish) this.swishCount++;
    if (this.combo > this.maxCombo) {
      this.maxCombo = this.combo;
    }

    return {
      combo: this.combo,
      multiplier: this.getMultiplier()
    };
  }

  /**
   * Called when player misses
   */
  miss() {
    this.combo = 0;
    this.totalMisses++;
  }

  /**
   * Get current multiplier based on combo count
   */
  getMultiplier() {
    if (this.combo >= 10) return 5;
    if (this.combo >= 7) return 3;
    if (this.combo >= 4) return 2;
    return 1;
  }

  /**
   * Get stats summary
   */
  getStats() {
    return {
      totalHits: this.totalHits,
      totalMisses: this.totalMisses,
      maxCombo: this.maxCombo,
      swishCount: this.swishCount,
      accuracy: this.totalHits + this.totalMisses > 0
        ? Math.round((this.totalHits / (this.totalHits + this.totalMisses)) * 100)
        : 0
    };
  }
}

module.exports = { ComboSystem };

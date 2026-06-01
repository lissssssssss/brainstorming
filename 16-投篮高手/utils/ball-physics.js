/**
 * Basketball physics
 * Handles gravity, launch angle, and parabolic path
 */

class Basketball {
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = 0;
    this.vy = 0;
    this.gravity = 0.5;
    this.active = false;
    this.scored = false;
    this.prevY = y;
  }

  update() {
    if (!this.active) return;

    this.prevY = this.y;

    // Apply gravity
    this.vy += this.gravity;

    // Update position
    this.x += this.vx;
    this.y += this.vy;
  }

  /**
   * Check if ball is moving downward
   */
  isMovingDown() {
    return this.vy > 0;
  }

  /**
   * Get ball's speed magnitude
   */
  getSpeed() {
    return Math.sqrt(this.vx * this.vx + this.vy * this.vy);
  }

  /**
   * Launch ball with given angle and power
   */
  launch(angle, power) {
    this.vx = Math.cos(angle) * power;
    this.vy = Math.sin(angle) * power;
    this.active = true;
    this.scored = false;
  }
}

module.exports = { Basketball };

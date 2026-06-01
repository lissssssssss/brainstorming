/**
 * Ball physics class
 * Manages ball position, velocity, and speed
 */

class Ball {
  constructor(x, y, radius, speed) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.speed = speed;
    this.vx = 0;
    this.vy = 0;
  }

  /**
   * Normalize velocity to maintain constant speed
   */
  normalizeSpeed() {
    const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (currentSpeed > 0 && Math.abs(currentSpeed - this.speed) > 0.01) {
      const ratio = this.speed / currentSpeed;
      this.vx *= ratio;
      this.vy *= ratio;
    }
  }

  /**
   * Ensure ball doesn't move too horizontally (prevent boring bouncing)
   */
  ensureMinVerticalSpeed() {
    const minVy = this.speed * 0.2;
    if (Math.abs(this.vy) < minVy) {
      this.vy = this.vy >= 0 ? minVy : -minVy;
      this.normalizeSpeed();
    }
  }
}

/**
 * Brick class with HP and scoring
 */
class Brick {
  constructor(x, y, width, height, hp) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.hp = hp;
    this.maxHp = hp;
    this.destroyed = false;
    this.points = hp * 10;
  }
}

module.exports = { Ball, Brick };

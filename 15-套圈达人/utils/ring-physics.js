/**
 * Ring physics for the ring toss game
 * Handles gravity, friction, bounce, and settle detection
 */

class Ring {
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = 0;
    this.vy = 0;
    this.gravity = 0.4;
    this.friction = 0.98;
    this.bounce = 0.4;
    this.thrown = false;
    this.settled = false;
    this.bounceCount = 0;
  }

  update() {
    if (this.settled) return;

    // Apply gravity
    this.vy += this.gravity;

    // Apply velocity
    this.x += this.vx;
    this.y += this.vy;

    // Apply air friction
    this.vx *= this.friction;
  }

  /**
   * Check if ring has settled (stopped moving)
   */
  checkSettled() {
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    return speed < 0.5 && this.bounceCount > 0;
  }
}

module.exports = { Ring };

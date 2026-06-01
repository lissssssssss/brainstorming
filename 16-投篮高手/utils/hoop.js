/**
 * Hoop class and scoring detection
 * Ball must cross the Y-line of the hoop from above while within hoop width
 * "Swish" = center of ball very close to center of hoop
 */

class Hoop {
  constructor(x, y, width) {
    this.x = x;
    this.y = y;
    this.width = width;
  }
}

/**
 * Check if ball scores through the hoop
 * Scoring conditions:
 * 1. Ball must be moving downward (vy > 0)
 * 2. Ball must cross the hoop's Y-line (prevY < hoopY, currentY >= hoopY)
 * 3. Ball's x-center must be within the hoop width
 *
 * Returns { scored: boolean, isSwish: boolean }
 */
function checkScore(ball, hoop) {
  // Must be moving down
  if (ball.vy <= 0) return { scored: false, isSwish: false };

  // Check if ball crosses hoop Y-line this frame
  const crossedY = ball.prevY <= hoop.y && ball.y >= hoop.y;
  if (!crossedY) return { scored: false, isSwish: false };

  // Check if ball x is within hoop width
  const hoopLeft = hoop.x - hoop.width / 2;
  const hoopRight = hoop.x + hoop.width / 2;

  if (ball.x >= hoopLeft + ball.radius && ball.x <= hoopRight - ball.radius) {
    // Swish detection: ball center very close to hoop center
    const distFromCenter = Math.abs(ball.x - hoop.x);
    const isSwish = distFromCenter < hoop.width * 0.15;

    return { scored: true, isSwish };
  }

  return { scored: false, isSwish: false };
}

module.exports = { Hoop, checkScore };

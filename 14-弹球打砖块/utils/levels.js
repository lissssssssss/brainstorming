/**
 * Level configurations for Brick Breaker
 * Each level defines brick layout, ball speed, and difficulty
 */

const { Brick } = require('./physics');

function getLevelConfig(level, canvasWidth, canvasHeight) {
  const configs = {
    1: { rows: 3, cols: 6, maxHp: 1, ballSpeed: 4, gap: 4 },
    2: { rows: 4, cols: 7, maxHp: 2, ballSpeed: 4.5, gap: 3 },
    3: { rows: 5, cols: 7, maxHp: 2, ballSpeed: 5, gap: 3 },
    4: { rows: 5, cols: 8, maxHp: 3, ballSpeed: 5.5, gap: 3 },
    5: { rows: 6, cols: 8, maxHp: 3, ballSpeed: 6, gap: 2 }
  };

  const config = configs[level] || configs[1];
  const { rows, cols, maxHp, ballSpeed, gap } = config;

  const topOffset = 30;
  const brickWidth = (canvasWidth - gap * (cols + 1)) / cols;
  const brickHeight = 20;

  const bricks = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // HP based on row (top rows have more HP)
      let hp = 1;
      if (maxHp >= 2 && r < rows / 3) hp = maxHp;
      else if (maxHp >= 2 && r < (rows * 2) / 3) hp = Math.min(2, maxHp);

      // Create special patterns for higher levels
      if (level >= 3) {
        // Checkerboard reinforcement
        if ((r + c) % 3 === 0) hp = maxHp;
      }

      if (level >= 4) {
        // Diamond pattern gaps
        const centerR = rows / 2;
        const centerC = cols / 2;
        if (Math.abs(r - centerR) + Math.abs(c - centerC) < 2) continue;
      }

      const x = gap + c * (brickWidth + gap);
      const y = topOffset + r * (brickHeight + gap);

      bricks.push(new Brick(x, y, brickWidth, brickHeight, hp));
    }
  }

  return {
    bricks,
    ballSpeed
  };
}

module.exports = { getLevelConfig };

/**
 * Collision detection utilities
 * Circle-rectangle AABB collision with bounce direction detection
 */

/**
 * Check ball vs brick collision using AABB + circle overlap
 * Returns collision side: 'top', 'bottom', 'left', 'right', or null
 */
function checkBallBrickCollision(ball, brick) {
  if (brick.destroyed) return null;

  // Find closest point on brick to ball center
  const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
  const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));

  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq > ball.radius * ball.radius) return null;

  // Determine collision side based on ball position relative to brick center
  const brickCX = brick.x + brick.width / 2;
  const brickCY = brick.y + brick.height / 2;
  const relX = ball.x - brickCX;
  const relY = ball.y - brickCY;

  // Use aspect ratio to determine axis
  const xOverlap = (brick.width / 2 + ball.radius) - Math.abs(relX);
  const yOverlap = (brick.height / 2 + ball.radius) - Math.abs(relY);

  if (xOverlap < yOverlap) {
    return relX > 0 ? 'right' : 'left';
  } else {
    return relY > 0 ? 'bottom' : 'top';
  }
}

/**
 * Check ball vs paddle collision
 * Returns true if collision detected
 */
function checkBallPaddleCollision(ball, paddle) {
  // Only check when ball is moving down
  if (ball.vy < 0) return false;

  const closestX = Math.max(paddle.x, Math.min(ball.x, paddle.x + paddle.width));
  const closestY = Math.max(paddle.y, Math.min(ball.y, paddle.y + paddle.height));

  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const distSq = dx * dx + dy * dy;

  return distSq <= ball.radius * ball.radius;
}

module.exports = { checkBallBrickCollision, checkBallPaddleCollision };

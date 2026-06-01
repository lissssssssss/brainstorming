/**
 * Gesture Recognition for swipe directions
 */

const SWIPE_THRESHOLD = 30; // minimum px to count as swipe
const SWIPE_TIMEOUT = 1000; // max time for a swipe gesture

/**
 * Determine swipe direction from start and end points
 * @param {number} startX
 * @param {number} startY
 * @param {number} endX
 * @param {number} endY
 * @returns {string|null} 'up', 'down', 'left', 'right' or null
 */
function getSwipeDirection(startX, startY, endX, endY) {
  const dx = endX - startX;
  const dy = endY - startY;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  // Must exceed threshold
  if (absDx < SWIPE_THRESHOLD && absDy < SWIPE_THRESHOLD) {
    return null;
  }

  // Determine primary direction
  if (absDx > absDy) {
    return dx > 0 ? 'right' : 'left';
  } else {
    return dy > 0 ? 'down' : 'up';
  }
}

/**
 * Create a touch tracker for a specific side (left/right)
 */
function createTouchTracker() {
  return {
    startX: 0,
    startY: 0,
    startTime: 0,
    active: false,

    start(x, y) {
      this.startX = x;
      this.startY = y;
      this.startTime = Date.now();
      this.active = true;
    },

    end(x, y) {
      if (!this.active) return null;
      this.active = false;

      const elapsed = Date.now() - this.startTime;
      if (elapsed > SWIPE_TIMEOUT) return null;

      return getSwipeDirection(this.startX, this.startY, x, y);
    },

    reset() {
      this.active = false;
      this.startX = 0;
      this.startY = 0;
      this.startTime = 0;
    }
  };
}

/**
 * Determine which side of the screen a touch event belongs to
 * @param {number} x - touch x coordinate
 * @param {number} screenWidth - total screen width
 * @returns {string} 'left' or 'right'
 */
function getTouchSide(x, screenWidth) {
  return x < screenWidth / 2 ? 'left' : 'right';
}

module.exports = {
  getSwipeDirection,
  createTouchTracker,
  getTouchSide,
  SWIPE_THRESHOLD,
  SWIPE_TIMEOUT
};

/**
 * Hit Detection - determines if a tap is on or near the difference
 */

const TOUCH_TOLERANCE = 20; // pixels

/**
 * Check if a tap position hits the target difference area
 * @param {number} tapX - tap x coordinate
 * @param {number} tapY - tap y coordinate
 * @param {object} diffPosition - {x, y} of the difference
 * @param {number} shapeSize - size of the different shape
 * @returns {boolean}
 */
function checkHit(tapX, tapY, diffPosition, shapeSize) {
  const dx = tapX - diffPosition.x;
  const dy = tapY - diffPosition.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const hitRadius = (shapeSize / 2) + TOUCH_TOLERANCE;

  return distance <= hitRadius;
}

/**
 * Convert touch event coordinates to canvas coordinates
 * @param {object} touch - touch event object with clientX, clientY
 * @param {object} canvasRect - canvas bounding rect {left, top, width, height}
 * @param {number} canvasWidth - actual canvas pixel width
 * @param {number} canvasHeight - actual canvas pixel height
 * @returns {object} {x, y} in canvas coordinates
 */
function touchToCanvasCoords(touch, canvasRect, canvasWidth, canvasHeight) {
  const scaleX = canvasWidth / canvasRect.width;
  const scaleY = canvasHeight / canvasRect.height;

  return {
    x: (touch.x - canvasRect.left) * scaleX,
    y: (touch.y - canvasRect.top) * scaleY
  };
}

/**
 * Check if a point is within any shape (for general hit testing)
 * @param {number} x
 * @param {number} y
 * @param {Array} shapes
 * @returns {number} index of hit shape, or -1
 */
function hitTestShapes(x, y, shapes) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    const shape = shapes[i];
    const dx = x - shape.x;
    const dy = y - shape.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= shape.size / 2 + TOUCH_TOLERANCE) {
      return i;
    }
  }
  return -1;
}

module.exports = {
  checkHit,
  touchToCanvasCoords,
  hitTestShapes,
  TOUCH_TOLERANCE
};

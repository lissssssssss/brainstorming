/**
 * Shape Renderer - renders shapes to Canvas
 */

/**
 * Render all shapes to a canvas context
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array} shapes - array of shape objects
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 */
function renderShapes(ctx, shapes, canvasWidth, canvasHeight) {
  // Clear canvas
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Draw background
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Draw each shape
  shapes.forEach(shape => {
    drawShape(ctx, shape);
  });
}

/**
 * Draw a single shape
 */
function drawShape(ctx, shape) {
  ctx.save();
  ctx.translate(shape.x, shape.y);
  ctx.rotate((shape.rotation * Math.PI) / 180);
  ctx.fillStyle = shape.color;

  switch (shape.type) {
    case 'circle':
      drawCircle(ctx, shape.size);
      break;
    case 'rect':
      drawRect(ctx, shape.size);
      break;
    case 'triangle':
      drawTriangle(ctx, shape.size);
      break;
  }

  ctx.restore();
}

function drawCircle(ctx, size) {
  ctx.beginPath();
  ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawRect(ctx, size) {
  ctx.fillRect(-size / 2, -size / 2, size, size * 0.75);
}

function drawTriangle(ctx, size) {
  const h = (size * Math.sqrt(3)) / 2;
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.lineTo(-size / 2, h / 2);
  ctx.lineTo(size / 2, h / 2);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw a highlight circle around the difference
 */
function drawHighlight(ctx, x, y, radius) {
  ctx.save();
  ctx.strokeStyle = '#ff4757';
  ctx.lineWidth = 3;
  try {
    if (ctx.setLineDash) {
      ctx.setLineDash([5, 5]);
    }
  } catch (e) {
    // setLineDash not supported in older mini-program Canvas API
  }
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw wrong tap indicator
 */
function drawWrongMark(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = '#ff4757';
  ctx.lineWidth = 3;
  const size = 12;
  ctx.beginPath();
  ctx.moveTo(x - size, y - size);
  ctx.lineTo(x + size, y + size);
  ctx.moveTo(x + size, y - size);
  ctx.lineTo(x - size, y + size);
  ctx.stroke();
  ctx.restore();
}

module.exports = {
  renderShapes,
  drawShape,
  drawHighlight,
  drawWrongMark
};

// Paint engine - handles painting logic, interpolation, and coverage

var maskGenerator = require('./mask-generator');

function PaintEngine(canvas, ctx, shape, canvasWidth, canvasHeight) {
  this.canvas = canvas;
  this.ctx = ctx;
  this.shape = shape;
  this.canvasWidth = canvasWidth;
  this.canvasHeight = canvasHeight;
  this.brushRadius = 15;
  this.brushColor = '#4CAF50';
  this.outOfBoundsCount = 0;
  this.maxOutOfBounds = 3;
  this.lastPoint = null;
  this.shapeMask = null;
  this.paintMask = null;
  this.isGameOver = false;

  this.onOutOfBounds = null;
  this.onGameOver = null;
  this.strokeOutTriggered = false;
}

PaintEngine.prototype.init = function() {
  // Generate shape mask using a temporary canvas context approach
  // First draw the shape to get the mask
  this.ctx.save();
  this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
  this.ctx.fillStyle = '#000000';

  var cx = this.canvasWidth / 2;
  var cy = this.canvasHeight / 2;
  var size = Math.min(this.canvasWidth, this.canvasHeight);
  this.shape.draw(this.ctx, cx, cy, size);
  this.ctx.fill('evenodd');

  // Get mask from pixel data
  var imageData = this.ctx.getImageData(0, 0, this.canvasWidth, this.canvasHeight);
  var pixels = imageData.data;
  this.shapeMask = new Uint8Array(this.canvasWidth * this.canvasHeight);
  for (var i = 0; i < this.canvasWidth * this.canvasHeight; i++) {
    this.shapeMask[i] = pixels[i * 4 + 3] > 128 ? 1 : 0;
  }

  this.ctx.restore();

  // Initialize paint mask
  this.paintMask = new Uint8Array(this.canvasWidth * this.canvasHeight);

  // Clear and draw the shape outline
  this.drawShapeOutline();
};

PaintEngine.prototype.drawShapeOutline = function() {
  this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

  // Draw light fill to show the target area
  var cx = this.canvasWidth / 2;
  var cy = this.canvasHeight / 2;
  var size = Math.min(this.canvasWidth, this.canvasHeight);

  this.ctx.fillStyle = 'rgba(200, 230, 200, 0.3)';
  this.shape.draw(this.ctx, cx, cy, size);
  this.ctx.fill('evenodd');

  // Draw outline
  this.ctx.strokeStyle = '#333333';
  this.ctx.lineWidth = 2;
  this.shape.draw(this.ctx, cx, cy, size);
  this.ctx.stroke();
};

PaintEngine.prototype.startStroke = function(x, y) {
  if (this.isGameOver) return;
  this.strokeOutTriggered = false;
  this.lastPoint = { x: x, y: y };
  this.paintPoint(x, y);
};

PaintEngine.prototype.continueStroke = function(x, y) {
  if (this.isGameOver) return;
  if (!this.lastPoint) {
    this.lastPoint = { x: x, y: y };
    return;
  }

  // Interpolate between last point and current point
  var dx = x - this.lastPoint.x;
  var dy = y - this.lastPoint.y;
  var dist = Math.sqrt(dx * dx + dy * dy);
  var steps = Math.max(1, Math.ceil(dist / (this.brushRadius * 0.5)));

  for (var i = 0; i <= steps; i++) {
    var t = i / steps;
    var px = this.lastPoint.x + dx * t;
    var py = this.lastPoint.y + dy * t;
    this.paintPoint(px, py);
  }

  this.lastPoint = { x: x, y: y };
};

PaintEngine.prototype.endStroke = function() {
  this.lastPoint = null;
};

PaintEngine.prototype.paintPoint = function(x, y) {
  // Check if brush is in bounds
  var inBounds = maskGenerator.checkBrushInBounds(
    this.shapeMask, x, y, this.brushRadius,
    this.canvasWidth, this.canvasHeight
  );

  if (!inBounds) {
    if (!this.strokeOutTriggered) {
      this.strokeOutTriggered = true;
      this.outOfBoundsCount++;
      if (this.onOutOfBounds) {
        this.onOutOfBounds(this.outOfBoundsCount);
      }
      if (this.outOfBoundsCount >= this.maxOutOfBounds) {
        this.isGameOver = true;
        if (this.onGameOver) {
          this.onGameOver();
        }
      }
    }
    // Draw red indicator for out of bounds
    this.ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
    this.ctx.beginPath();
    this.ctx.arc(x, y, this.brushRadius, 0, Math.PI * 2);
    this.ctx.fill();
    return;
  }

  // Paint the point
  this.ctx.fillStyle = this.brushColor;
  this.ctx.beginPath();
  this.ctx.arc(x, y, this.brushRadius, 0, Math.PI * 2);
  this.ctx.fill();

  // Update paint mask
  var r = this.brushRadius;
  for (var py = Math.max(0, Math.floor(y - r)); py < Math.min(this.canvasHeight, Math.ceil(y + r)); py++) {
    for (var px = Math.max(0, Math.floor(x - r)); px < Math.min(this.canvasWidth, Math.ceil(x + r)); px++) {
      var dx = px - x;
      var dy = py - y;
      if (dx * dx + dy * dy <= r * r) {
        this.paintMask[py * this.canvasWidth + px] = 1;
      }
    }
  }
};

PaintEngine.prototype.getCoverage = function() {
  return maskGenerator.calculateCoverage(
    this.paintMask, this.shapeMask,
    this.canvasWidth, this.canvasHeight
  );
};

PaintEngine.prototype.setBrushColor = function(color) {
  this.brushColor = color;
};

PaintEngine.prototype.setBrushRadius = function(radius) {
  this.brushRadius = radius;
};

module.exports = {
  PaintEngine: PaintEngine
};

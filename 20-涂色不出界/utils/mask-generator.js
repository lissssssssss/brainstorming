// Mask generator - creates pixel mask from shape path for boundary detection

// Generate a boolean mask from a shape's path
// Returns a 2D array where true = inside shape, false = outside
function generateMask(canvas, ctx, shape, canvasWidth, canvasHeight) {
  // Clear and draw filled shape
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = '#000000';

  var cx = canvasWidth / 2;
  var cy = canvasHeight / 2;
  var size = Math.min(canvasWidth, canvasHeight);

  shape.draw(ctx, cx, cy, size);
  ctx.fill('evenodd');

  // Get pixel data
  var imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
  var pixels = imageData.data;

  // Create mask - check alpha channel
  var mask = new Uint8Array(canvasWidth * canvasHeight);
  for (var i = 0; i < canvasWidth * canvasHeight; i++) {
    // Check if pixel has any content (alpha > 0)
    mask[i] = pixels[i * 4 + 3] > 128 ? 1 : 0;
  }

  return mask;
}

// Check if a brush stroke at (x, y) with given radius is within mask
// Sample points around the edge of the brush circle
// Use 0.7x radius for more forgiving boundary detection
function checkBrushInBounds(mask, x, y, brushRadius, canvasWidth, canvasHeight) {
  var checkRadius = brushRadius * 0.7;
  var samples = 12; // Number of edge samples
  var outsideCount = 0;
  var threshold = 3; // Require at least 3 points outside to trigger out-of-bounds

  for (var i = 0; i < samples; i++) {
    var angle = (Math.PI * 2 / samples) * i;
    var sx = Math.round(x + checkRadius * Math.cos(angle));
    var sy = Math.round(y + checkRadius * Math.sin(angle));

    // Check bounds
    if (sx < 0 || sx >= canvasWidth || sy < 0 || sy >= canvasHeight) {
      outsideCount++;
      if (outsideCount >= threshold) return false;
      continue;
    }

    // Check mask
    var idx = sy * canvasWidth + sx;
    if (mask[idx] !== 1) {
      outsideCount++;
      if (outsideCount >= threshold) return false;
    }
  }

  // Also check center
  var cx = Math.round(x);
  var cy = Math.round(y);
  if (cx < 0 || cx >= canvasWidth || cy < 0 || cy >= canvasHeight) {
    return false;
  }
  if (mask[cy * canvasWidth + cx] !== 1) {
    outsideCount++;
    if (outsideCount >= threshold) return false;
  }

  return true;
}

// Calculate coverage percentage
function calculateCoverage(paintMask, shapeMask, canvasWidth, canvasHeight) {
  var shapePixels = 0;
  var paintedInShape = 0;

  for (var i = 0; i < canvasWidth * canvasHeight; i++) {
    if (shapeMask[i] === 1) {
      shapePixels++;
      if (paintMask[i] === 1) {
        paintedInShape++;
      }
    }
  }

  if (shapePixels === 0) return 0;
  return Math.round((paintedInShape / shapePixels) * 100);
}

module.exports = {
  generateMask: generateMask,
  checkBrushInBounds: checkBrushInBounds,
  calculateCoverage: calculateCoverage
};

/**
 * Puzzle Generator - generates random shapes with a subtle difference
 */

const SHAPE_TYPES = ['circle', 'rect', 'triangle'];

const COLORS = [
  '#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3',
  '#54a0ff', '#5f27cd', '#01a3a4', '#ee5a24',
  '#2ed573', '#ffa502', '#3742fa', '#a55eea'
];

/**
 * Generate random shapes for a puzzle
 * @param {number} level - current level (affects difficulty)
 * @returns {object} puzzle data with shapes and difference info
 */
function generatePuzzle(level) {
  const shapeCount = Math.min(6 + Math.floor(level / 2), 15);
  const shapes = [];

  for (let i = 0; i < shapeCount; i++) {
    shapes.push(generateRandomShape(i));
  }

  // Choose a random shape to apply difference to
  const diffIndex = Math.floor(Math.random() * shapes.length);
  const diffType = chooseDiffType();
  const diffAmount = calculateDiffAmount(level, diffType);

  // Create the modified shape for the "different" canvas
  const modifiedShapes = shapes.map((shape, idx) => {
    if (idx === diffIndex) {
      return applyDifference(shape, diffType, diffAmount);
    }
    return { ...shape };
  });

  return {
    originalShapes: shapes,
    modifiedShapes: modifiedShapes,
    diffIndex: diffIndex,
    diffShape: shapes[diffIndex],
    diffType: diffType,
    diffAmount: diffAmount,
    diffPosition: {
      x: shapes[diffIndex].x,
      y: shapes[diffIndex].y
    }
  };
}

const CANVAS_WIDTH = 300;
const CANVAS_HEIGHT = 150;

function generateRandomShape(id) {
  const type = SHAPE_TYPES[Math.floor(Math.random() * SHAPE_TYPES.length)];
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const size = 20 + Math.random() * 40;
  const x = 20 + Math.random() * (CANVAS_WIDTH - 40);
  const y = 20 + Math.random() * (CANVAS_HEIGHT - 40);
  const rotation = Math.random() * 360;

  return { id, type, color, size, x, y, rotation };
}

function chooseDiffType() {
  const types = ['color_shift', 'position_offset', 'size_change', 'rotation'];
  return types[Math.floor(Math.random() * types.length)];
}

/**
 * Calculate difference amount based on level
 * Higher levels = smaller differences
 */
function calculateDiffAmount(level, diffType) {
  switch (diffType) {
    case 'color_shift':
      // Color change amount (in hex value shift)
      return Math.max(15, 60 - level * 4);
    case 'position_offset':
      // Pixel offset
      return Math.max(3, 15 - level);
    case 'size_change':
      // Size change in pixels
      return Math.max(3, 12 - level);
    case 'rotation':
      // Rotation in degrees
      return Math.max(5, 25 - level * 2);
    default:
      return 10;
  }
}

/**
 * Apply a difference to a shape
 */
function applyDifference(shape, diffType, amount) {
  const modified = { ...shape };

  switch (diffType) {
    case 'color_shift':
      modified.color = shiftColor(shape.color, amount);
      break;
    case 'position_offset':
      const angle = Math.random() * Math.PI * 2;
      modified.x = shape.x + Math.cos(angle) * amount;
      modified.y = shape.y + Math.sin(angle) * amount;
      break;
    case 'size_change':
      modified.size = shape.size + (Math.random() > 0.5 ? amount : -amount);
      break;
    case 'rotation':
      modified.rotation = shape.rotation + amount;
      break;
  }

  return modified;
}

/**
 * Shift a hex color by an amount
 */
function shiftColor(hex, amount) {
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);

  // Randomly shift one channel
  const channel = Math.floor(Math.random() * 3);
  if (channel === 0) r = Math.min(255, Math.max(0, r + amount));
  else if (channel === 1) g = Math.min(255, Math.max(0, g + amount));
  else b = Math.min(255, Math.max(0, b + amount));

  return '#' + r.toString(16).padStart(2, '0') +
    g.toString(16).padStart(2, '0') +
    b.toString(16).padStart(2, '0');
}

module.exports = {
  generatePuzzle,
  SHAPE_TYPES,
  COLORS
};

/**
 * Color Engine for Color Vision Test
 * Uses HSL color space for perceptually uniform color differences
 */

/**
 * Calculate color difference for a given level
 * Starts at 50, decreases by ~1.5 per level, minimum 2
 * @param {number} level - Current level (1-based)
 * @returns {number} Color difference value
 */
function getColorDifference(level) {
  const baseDiff = 50;
  const decreaseRate = 1.5;
  const minDiff = 2;

  const diff = baseDiff - (level - 1) * decreaseRate;
  return Math.max(minDiff, diff);
}

/**
 * Generate a color pair (base color + different color) for a given level
 * Uses HSL color space for perceptually uniform differences
 * @param {number} level - Current level (1-based)
 * @returns {object} { baseColor, differentColor } as hex strings
 */
function generateColorPair(level) {
  const diff = getColorDifference(level);

  // Generate random base hue (0-360)
  const hue = Math.floor(Math.random() * 360);

  // Use moderate saturation and lightness for best visibility
  const saturation = 50 + Math.floor(Math.random() * 30); // 50-80%
  const lightness = 40 + Math.floor(Math.random() * 25); // 40-65%

  // Determine which HSL component to shift
  // Randomly choose hue, saturation, or lightness shift
  const shiftType = Math.random();

  let diffHue = hue;
  let diffSat = saturation;
  let diffLight = lightness;

  if (shiftType < 0.5) {
    // Shift hue (most natural color difference)
    const hueShift = diff * 0.8;
    diffHue = (hue + hueShift) % 360;
  } else if (shiftType < 0.8) {
    // Shift lightness
    const lightShift = diff * 0.4;
    diffLight = Math.min(85, Math.max(15, lightness + lightShift));
  } else {
    // Shift saturation
    const satShift = diff * 0.5;
    diffSat = Math.min(90, Math.max(20, saturation + satShift));
  }

  const baseColor = hslToHex(hue, saturation, lightness);
  const differentColor = hslToHex(diffHue, diffSat, diffLight);

  return { baseColor, differentColor };
}

/**
 * Convert HSL to hex color string
 * @param {number} h - Hue (0-360)
 * @param {number} s - Saturation (0-100)
 * @param {number} l - Lightness (0-100)
 * @returns {string} Hex color string (e.g., "#FF5733")
 */
function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;

  let r = 0, g = 0, b = 0;

  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  const toHex = (val) => {
    const hex = Math.round((val + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Generate a specific HSL color
 * @param {number} h - Hue (0-360)
 * @param {number} s - Saturation (0-100)
 * @param {number} l - Lightness (0-100)
 * @returns {string} HSL CSS color string
 */
function hslColor(h, s, l) {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

module.exports = {
  generateColorPair,
  getColorDifference,
  hslToHex,
  hslColor
};

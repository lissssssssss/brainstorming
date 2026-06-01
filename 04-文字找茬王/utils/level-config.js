/**
 * Level configuration for Chinese Character Spot the Difference game
 * Determines grid size and time limit for each level
 */

/**
 * Get configuration for a specific level
 * @param {number} level - Current level (1-based)
 * @returns {object} { gridSize, timeLimit }
 */
function getLevelConfig(level) {
  return {
    gridSize: getGridSize(level),
    timeLimit: getTimeLimit(level)
  };
}

/**
 * Calculate grid size for a level
 * Starts at 3x3, increases to 7x7
 * @param {number} level - Current level
 * @returns {number} Grid dimension (e.g., 3 means 3x3)
 */
function getGridSize(level) {
  if (level <= 3) return 3;
  if (level <= 7) return 4;
  if (level <= 12) return 5;
  if (level <= 18) return 6;
  return 7;
}

/**
 * Calculate time limit for a level (in seconds)
 * Starts at 10s, decreases to minimum 3s
 * @param {number} level - Current level
 * @returns {number} Time limit in seconds
 */
function getTimeLimit(level) {
  const baseTime = 10;
  const minTime = 3;
  const decreaseRate = 0.25;

  const timeLimit = baseTime - (level - 1) * decreaseRate;
  return Math.max(minTime, Math.round(timeLimit * 10) / 10);
}

/**
 * Get difficulty label for display
 * @param {number} level - Current level
 * @returns {string} Difficulty label
 */
function getDifficultyLabel(level) {
  if (level <= 3) return '简单';
  if (level <= 7) return '普通';
  if (level <= 13) return '困难';
  if (level <= 20) return '极难';
  return '地狱';
}

/**
 * Get all level configurations for display
 * @param {number} maxLevel - Maximum level
 * @returns {Array} Array of level configs
 */
function getAllLevelConfigs(maxLevel = 35) {
  const configs = [];
  for (let i = 1; i <= maxLevel; i++) {
    configs.push({
      level: i,
      difficulty: getDifficultyLabel(i),
      ...getLevelConfig(i)
    });
  }
  return configs;
}

module.exports = {
  getLevelConfig,
  getGridSize,
  getTimeLimit,
  getDifficultyLabel,
  getAllLevelConfigs
};

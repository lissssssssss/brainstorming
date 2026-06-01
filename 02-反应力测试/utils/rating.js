/**
 * Rating system for reaction time test
 */

const RATINGS = [
  { max: 150, name: '闪电侠', class: 'flash', description: '超人般的反应速度！' },
  { max: 200, name: '猎豹', class: 'cheetah', description: '非常快的反应速度！' },
  { max: 250, name: '普通人', class: 'normal', description: '正常水平的反应速度。' },
  { max: 350, name: '慢半拍', class: 'slow', description: '反应速度有待提高。' },
  { max: Infinity, name: '树懒', class: 'sloth', description: '需要多加练习哦！' }
];

/**
 * Get rating based on reaction time (in ms)
 * @param {number} time - Reaction time in milliseconds
 * @returns {object} Rating object with name, class, and description
 */
function getRating(time) {
  for (let i = 0; i < RATINGS.length; i++) {
    if (time < RATINGS[i].max) {
      return RATINGS[i];
    }
  }
  return RATINGS[RATINGS.length - 1];
}

/**
 * Calculate average reaction time
 * Removes the highest and lowest values, then averages the remaining 3
 * @param {number[]} times - Array of 5 reaction times
 * @returns {number} Average reaction time (rounded to integer)
 */
function calculateAverage(times) {
  if (times.length < 3) {
    return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  }

  // Sort to find min and max
  const sorted = [...times].sort((a, b) => a - b);

  // Remove highest and lowest
  const trimmed = sorted.slice(1, -1);

  // Calculate average of remaining
  const sum = trimmed.reduce((a, b) => a + b, 0);
  return Math.round(sum / trimmed.length);
}

/**
 * Get all rating thresholds for display
 * @returns {Array} Array of rating objects
 */
function getAllRatings() {
  return RATINGS;
}

/**
 * Get a comparison message based on the time
 * @param {number} time - Reaction time in ms
 * @returns {string} Comparison message
 */
function getComparison(time) {
  if (time < 150) return '你的反应速度超过了99%的人！';
  if (time < 200) return '你的反应速度超过了85%的人！';
  if (time < 250) return '你的反应速度属于平均水平。';
  if (time < 350) return '你的反应速度慢于大多数人。';
  return '多加练习，你可以更快！';
}

module.exports = {
  getRating,
  calculateAverage,
  getAllRatings,
  getComparison
};

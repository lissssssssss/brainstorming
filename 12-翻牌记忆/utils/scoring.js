/**
 * Scoring system - star rating based on step efficiency
 */

/**
 * Calculate star rating based on steps taken vs minimum possible
 * @param {number} steps - actual steps taken (each flip of 2 cards = 1 step)
 * @param {number} pairCount - total number of pairs
 * @returns {object} { stars, rating, efficiency }
 */
function calculateStars(steps, pairCount) {
  // Minimum possible steps = pairCount (perfect memory)
  const minSteps = pairCount;
  const efficiency = minSteps / steps;

  let stars, rating;

  if (efficiency >= 0.9) {
    stars = 3;
    rating = '完美记忆！';
  } else if (efficiency >= 0.6) {
    stars = 2;
    rating = '记忆不错！';
  } else if (efficiency >= 0.35) {
    stars = 1;
    rating = '还需练习';
  } else {
    stars = 0;
    rating = '继续加油';
  }

  return {
    stars,
    rating,
    efficiency: Math.floor(efficiency * 100),
    minSteps,
    actualSteps: steps
  };
}

/**
 * Calculate final score
 * @param {number} steps
 * @param {number} timeSeconds
 * @param {number} pairCount
 * @param {string} diffId
 * @returns {number} score
 */
function calculateScore(steps, timeSeconds, pairCount, diffId) {
  const diffMultiplier = getDifficultyMultiplier(diffId);
  const efficiency = pairCount / steps;
  const timeBonus = Math.max(0, 100 - timeSeconds);
  const baseScore = pairCount * 100 * efficiency;

  return Math.floor((baseScore + timeBonus) * diffMultiplier);
}

function getDifficultyMultiplier(diffId) {
  switch (diffId) {
    case '3x4': return 1.0;
    case '4x4': return 1.5;
    case '4x5': return 2.0;
    case '5x6': return 3.0;
    default: return 1.0;
  }
}

/**
 * Format time in seconds to mm:ss display
 * @param {number} seconds
 * @returns {string}
 */
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

module.exports = {
  calculateStars,
  calculateScore,
  formatTime,
  getDifficultyMultiplier
};

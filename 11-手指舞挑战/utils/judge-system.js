/**
 * Judge System - Perfect/Great/Good/Miss judgment
 */

const JUDGMENTS = {
  PERFECT: { name: 'Perfect', window: 50, score: 300, color: '#ffd700' },
  GREAT: { name: 'Great', window: 100, score: 200, color: '#2ed573' },
  GOOD: { name: 'Good', window: 200, score: 100, color: '#48dbfb' },
  MISS: { name: 'Miss', window: Infinity, score: 0, color: '#ff4757' }
};

const GRADES = [
  { grade: 'S', minPercent: 95, color: '#ffd700' },
  { grade: 'A', minPercent: 85, color: '#2ed573' },
  { grade: 'B', minPercent: 70, color: '#48dbfb' },
  { grade: 'C', minPercent: 50, color: '#ffa502' },
  { grade: 'D', minPercent: 0, color: '#ff4757' }
];

/**
 * Judge a tap based on timing difference
 * @param {number} timeDiff - absolute time difference in ms
 * @returns {object} judgment result
 */
function judge(timeDiff) {
  const diff = Math.abs(timeDiff);

  if (diff <= JUDGMENTS.PERFECT.window) {
    return { ...JUDGMENTS.PERFECT };
  } else if (diff <= JUDGMENTS.GREAT.window) {
    return { ...JUDGMENTS.GREAT };
  } else if (diff <= JUDGMENTS.GOOD.window) {
    return { ...JUDGMENTS.GOOD };
  } else {
    return { ...JUDGMENTS.MISS };
  }
}

/**
 * Calculate score with combo multiplier
 * @param {object} judgment - judgment result
 * @param {number} combo - current combo count
 * @returns {number} final score for this note
 */
function calculateScore(judgment, combo) {
  const comboMultiplier = 1 + Math.floor(combo / 10) * 0.1;
  return Math.floor(judgment.score * comboMultiplier);
}

/**
 * Determine final grade based on score and max possible
 * @param {number} score - total score achieved
 * @param {number} totalNotes - total number of notes
 * @returns {object} grade info
 */
function getGrade(score, totalNotes) {
  const maxPossible = totalNotes * JUDGMENTS.PERFECT.score;
  const percent = maxPossible > 0 ? (score / maxPossible) * 100 : 0;

  for (const g of GRADES) {
    if (percent >= g.minPercent) {
      return { ...g, percent: Math.floor(percent) };
    }
  }
  return { ...GRADES[GRADES.length - 1], percent: 0 };
}

/**
 * Calculate detailed stats
 * @param {object} judgmentCounts - {perfect, great, good, miss}
 * @param {number} maxCombo
 * @param {number} totalNotes
 * @returns {object} stats
 */
function calculateStats(judgmentCounts, maxCombo, totalNotes) {
  const accuracy = totalNotes > 0 ?
    ((judgmentCounts.perfect * 100 + judgmentCounts.great * 75 +
      judgmentCounts.good * 50) / (totalNotes * 100)) * 100 : 0;

  return {
    accuracy: Math.floor(accuracy),
    maxCombo,
    perfectCount: judgmentCounts.perfect,
    greatCount: judgmentCounts.great,
    goodCount: judgmentCounts.good,
    missCount: judgmentCounts.miss,
    totalNotes
  };
}

module.exports = {
  judge,
  calculateScore,
  getGrade,
  calculateStats,
  JUDGMENTS,
  GRADES
};

/**
 * Rank system and percentile calculation
 * Uses normal distribution for percentile (mean=55, stdDev=18)
 */

const RANKS = [
  { min: 0, max: 30, name: '青铜', class: 'bronze' },
  { min: 31, max: 50, name: '白银', class: 'silver' },
  { min: 51, max: 70, name: '黄金', class: 'gold' },
  { min: 71, max: 90, name: '钻石', class: 'diamond' },
  { min: 91, max: 110, name: '王者', class: 'king' },
  { min: 111, max: Infinity, name: '神', class: 'god' }
];

/**
 * Get rank information based on score
 */
function getRank(score) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (score >= RANKS[i].min) {
      return RANKS[i];
    }
  }
  return RANKS[0];
}

/**
 * Calculate percentile using normal distribution approximation
 * mean = 55 taps, stdDev = 18 taps
 */
function getPercentile(score) {
  const mean = 55;
  const stdDev = 18;

  // Standard normal CDF approximation (Abramowitz and Stegun)
  const z = (score - mean) / stdDev;
  const percentile = normalCDF(z) * 100;

  return Math.min(99.9, Math.max(0.1, Math.round(percentile * 10) / 10));
}

/**
 * Standard normal cumulative distribution function approximation
 */
function normalCDF(x) {
  // Approximation using error function
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * absX);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);

  return 0.5 * (1.0 + sign * y);
}

/**
 * Get all rank thresholds for display
 */
function getAllRanks() {
  return RANKS;
}

module.exports = {
  getRank,
  getPercentile,
  getAllRanks
};

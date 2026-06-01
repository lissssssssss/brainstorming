/**
 * Card data - emoji icons for memory cards
 */

const CARD_EMOJIS = [
  '🍎', '🍊', '🍋', '🍇', '🍓', '🍑',
  '🌟', '🌙', '☀️', '🌈', '⚡', '🔥',
  '🎵', '🎯', '🎲', '🎮', '🏆', '💎',
  '🦊', '🐼', '🦁', '🐸', '🦋', '🐙',
  '🚀', '✈️', '🚗', '⛵', '🎪', '🏰'
];

/**
 * Get a subset of emojis for the given pair count
 * @param {number} pairCount - number of pairs needed
 * @returns {Array} array of emoji strings
 */
function getCardEmojis(pairCount) {
  const shuffled = [...CARD_EMOJIS];
  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, pairCount);
}

module.exports = {
  CARD_EMOJIS,
  getCardEmojis
};

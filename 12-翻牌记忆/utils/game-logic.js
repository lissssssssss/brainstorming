/**
 * Game Logic - card generation, shuffle, flip, match
 */

const cardData = require('./card-data');

/**
 * Generate a shuffled deck of card pairs
 * @param {number} rows
 * @param {number} cols
 * @returns {Array} array of card objects
 */
function generateCards(rows, cols) {
  const totalCards = rows * cols;
  const pairCount = totalCards / 2;
  const emojis = cardData.getCardEmojis(pairCount);

  // Create pairs
  let cards = [];
  for (let i = 0; i < pairCount; i++) {
    cards.push({
      id: i * 2,
      pairId: i,
      emoji: emojis[i],
      flipped: false,
      matched: false
    });
    cards.push({
      id: i * 2 + 1,
      pairId: i,
      emoji: emojis[i],
      flipped: false,
      matched: false
    });
  }

  // Shuffle
  cards = shuffle(cards);

  // Assign positions
  cards.forEach((card, index) => {
    card.row = Math.floor(index / cols);
    card.col = index % cols;
    card.index = index;
  });

  return cards;
}

/**
 * Fisher-Yates shuffle
 */
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Check if two cards match
 * @param {object} card1
 * @param {object} card2
 * @returns {boolean}
 */
function checkMatch(card1, card2) {
  return card1.pairId === card2.pairId && card1.id !== card2.id;
}

/**
 * Check if all cards are matched
 * @param {Array} cards
 * @returns {boolean}
 */
function isGameComplete(cards) {
  return cards.every(card => card.matched);
}

/**
 * Get preview duration based on difficulty
 * @param {string} diffId - difficulty id like '3x4', '4x4', etc
 * @returns {number} preview time in ms
 */
function getPreviewDuration(diffId) {
  switch (diffId) {
    case '3x4': return 3000;
    case '4x4': return 2000;
    case '4x5': return 1000;
    case '5x6': return 0;
    default: return 2000;
  }
}

module.exports = {
  generateCards,
  shuffle,
  checkMatch,
  isGameComplete,
  getPreviewDuration
};

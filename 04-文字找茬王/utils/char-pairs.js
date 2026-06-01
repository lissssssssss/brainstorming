/**
 * Chinese character pairs database with difficulty levels
 * Each pair contains a base character and a similar-looking different character
 * Difficulty: 1 (easy) to 5 (very hard)
 */

const CHAR_PAIRS = [
  // Difficulty 1 - Obviously different
  { base: '大', different: '犬', difficulty: 1, hint: '多了一点' },
  { base: '日', different: '目', difficulty: 1, hint: '多了一横' },
  { base: '人', different: '入', difficulty: 1, hint: '撇捺长短不同' },
  { base: '王', different: '玉', difficulty: 1, hint: '多了一点' },
  { base: '万', different: '方', difficulty: 1, hint: '有无点' },
  { base: '木', different: '本', difficulty: 1, hint: '多了一横' },
  { base: '刀', different: '力', difficulty: 1, hint: '弯钩方向' },
  { base: '九', different: '丸', difficulty: 1, hint: '多了一点' },

  // Difficulty 2 - Moderate difference
  { base: '己', different: '已', difficulty: 2, hint: '开口大小不同' },
  { base: '未', different: '末', difficulty: 2, hint: '横的长短不同' },
  { base: '土', different: '士', difficulty: 2, hint: '横的长短不同' },
  { base: '午', different: '牛', difficulty: 2, hint: '竖出头不同' },
  { base: '由', different: '甲', difficulty: 2, hint: '竖出头方向不同' },
  { base: '田', different: '由', difficulty: 2, hint: '竖是否出头' },
  { base: '天', different: '夫', difficulty: 2, hint: '横的位置不同' },
  { base: '太', different: '犬', difficulty: 2, hint: '点的位置不同' },
  { base: '白', different: '自', difficulty: 2, hint: '多了一横' },
  { base: '瓜', different: '爪', difficulty: 2, hint: '有无撇' },

  // Difficulty 3 - Subtle difference
  { base: '日', different: '曰', difficulty: 3, hint: '扁与方' },
  { base: '干', different: '千', difficulty: 3, hint: '撇的有无' },
  { base: '贝', different: '见', difficulty: 3, hint: '下部不同' },
  { base: '壮', different: '状', difficulty: 3, hint: '左部不同' },
  { base: '折', different: '拆', difficulty: 3, hint: '右上不同' },
  { base: '拔', different: '拨', difficulty: 3, hint: '右部微小差异' },
  { base: '治', different: '冶', difficulty: 3, hint: '左部不同' },
  { base: '汇', different: '汉', difficulty: 3, hint: '右部不同' },
  { base: '戊', different: '戌', difficulty: 3, hint: '内部有无横' },
  { base: '戌', different: '戍', difficulty: 3, hint: '点的位置不同' },

  // Difficulty 4 - Very subtle
  { base: '己', different: '巳', difficulty: 4, hint: '封口程度不同' },
  { base: '赢', different: '嬴', difficulty: 4, hint: '下部不同' },
  { base: '候', different: '侯', difficulty: 4, hint: '有无竖' },
  { base: '辨', different: '辩', difficulty: 4, hint: '中间不同' },
  { base: '壶', different: '壸', difficulty: 4, hint: '内部不同' },
  { base: '酒', different: '洒', difficulty: 4, hint: '左部不同' },
  { base: '睛', different: '晴', difficulty: 4, hint: '左部不同' },
  { base: '哀', different: '衷', difficulty: 4, hint: '内部不同' },
  { base: '崇', different: '祟', difficulty: 4, hint: '上部不同' },
  { base: '鸟', different: '乌', difficulty: 4, hint: '有无点' },

  // Difficulty 5 - Extremely subtle
  { base: '微', different: '徽', difficulty: 5, hint: '下部微差' },
  { base: '薄', different: '簿', difficulty: 5, hint: '上部不同' },
  { base: '瞻', different: '赡', difficulty: 5, hint: '左部不同' },
  { base: '幂', different: '冪', difficulty: 5, hint: '上部不同' },
  { base: '裁', different: '栽', difficulty: 5, hint: '内部不同' },
  { base: '载', different: '截', difficulty: 5, hint: '内部不同' },
  { base: '蜡', different: '腊', difficulty: 5, hint: '左部不同' },
  { base: '棘', different: '辣', difficulty: 5, hint: '结构不同' },
  { base: '鉴', different: '签', difficulty: 5, hint: '上部不同' },
  { base: '戴', different: '截', difficulty: 5, hint: '下部不同' }
];

/**
 * Get a random character pair for a given difficulty level
 * @param {number} difficulty - Difficulty level (1-5)
 * @returns {object} Character pair object
 */
function getCharPair(difficulty) {
  const pairs = CHAR_PAIRS.filter(p => p.difficulty === difficulty);
  if (pairs.length === 0) {
    return CHAR_PAIRS[Math.floor(Math.random() * CHAR_PAIRS.length)];
  }
  return pairs[Math.floor(Math.random() * pairs.length)];
}

/**
 * Get a character pair based on game level
 * Maps game level to appropriate difficulty
 * @param {number} level - Current game level
 * @returns {object} Character pair object
 */
function getPairByDifficulty(level) {
  let difficulty;
  if (level <= 3) difficulty = 1;
  else if (level <= 7) difficulty = 2;
  else if (level <= 13) difficulty = 3;
  else if (level <= 20) difficulty = 4;
  else difficulty = 5;

  return getCharPair(difficulty);
}

/**
 * Get all character pairs
 * @returns {Array} All character pairs
 */
function getAllPairs() {
  return CHAR_PAIRS;
}

/**
 * Get pairs count by difficulty
 * @returns {object} Count by difficulty level
 */
function getPairsCountByDifficulty() {
  const counts = {};
  CHAR_PAIRS.forEach(pair => {
    counts[pair.difficulty] = (counts[pair.difficulty] || 0) + 1;
  });
  return counts;
}

module.exports = {
  getCharPair,
  getPairByDifficulty,
  getAllPairs,
  getPairsCountByDifficulty,
  CHAR_PAIRS
};

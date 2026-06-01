/**
 * Task Generator for Left-Right Brain Battle
 * Generates different task types for left and right sides
 */

const COLORS = [
  { name: '红', value: '#ff4757', en: 'red' },
  { name: '蓝', value: '#3742fa', en: 'blue' },
  { name: '绿', value: '#2ed573', en: 'green' },
  { name: '黄', value: '#ffa502', en: 'yellow' },
  { name: '紫', value: '#a855f7', en: 'purple' }
];

const DIRECTIONS = [
  { name: '上', value: 'up', arrow: '↑' },
  { name: '下', value: 'down', arrow: '↓' },
  { name: '左', value: 'left', arrow: '←' },
  { name: '右', value: 'right', arrow: '→' }
];

const TASK_TYPES = ['color_tap', 'direction_swipe', 'stroop'];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomItemExclude(arr, exclude) {
  const filtered = arr.filter(item => item !== exclude);
  return filtered[Math.floor(Math.random() * filtered.length)];
}

/**
 * Generate a color tap task
 * Player must tap the area showing the correct color
 */
function generateColorTapTask() {
  const targetColor = randomItem(COLORS);
  const options = [targetColor];
  while (options.length < 3) {
    const c = randomItem(COLORS);
    if (!options.find(o => o.name === c.name)) {
      options.push(c);
    }
  }
  // Shuffle options
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  return {
    type: 'color_tap',
    instruction: `点击 ${targetColor.name}色`,
    targetColor: targetColor,
    options: options,
    correctIndex: options.findIndex(o => o.name === targetColor.name)
  };
}

/**
 * Generate a direction swipe task
 * Player must swipe in the specified direction
 */
function generateDirectionSwipeTask() {
  const targetDir = randomItem(DIRECTIONS);
  return {
    type: 'direction_swipe',
    instruction: `滑向 ${targetDir.arrow}`,
    targetDirection: targetDir,
    displayArrow: targetDir.arrow
  };
}

/**
 * Generate a Stroop effect task
 * Word says one color name but is displayed in a different color
 * Player must tap the color the word IS DISPLAYED IN (not what it says)
 */
function generateStroopTask() {
  const wordColor = randomItem(COLORS);
  let displayColor = randomItemExclude(COLORS, wordColor);

  const options = [displayColor];
  while (options.length < 3) {
    const c = randomItem(COLORS);
    if (!options.find(o => o.name === c.name)) {
      options.push(c);
    }
  }
  // Shuffle
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  return {
    type: 'stroop',
    instruction: '点击文字颜色',
    word: wordColor.name,
    wordDisplayColor: displayColor.value,
    targetColor: displayColor,
    options: options,
    correctIndex: options.findIndex(o => o.name === displayColor.name)
  };
}

/**
 * Generate a pair of tasks (left and right)
 * Ensures different task types for left and right
 */
function generateTaskPair(round) {
  let availableTypes = [...TASK_TYPES];

  // As rounds progress, weight towards harder tasks
  if (round > 5) {
    availableTypes.push('stroop', 'stroop');
  }

  const leftType = randomItem(availableTypes);
  let rightType = randomItem(availableTypes);
  // Try to make them different for more challenge
  if (rightType === leftType && Math.random() > 0.3) {
    rightType = randomItemExclude(TASK_TYPES, leftType) || rightType;
  }

  const leftTask = generateTask(leftType);
  const rightTask = generateTask(rightType);

  return { left: leftTask, right: rightTask };
}

function generateTask(type) {
  switch (type) {
    case 'color_tap':
      return generateColorTapTask();
    case 'direction_swipe':
      return generateDirectionSwipeTask();
    case 'stroop':
      return generateStroopTask();
    default:
      return generateColorTapTask();
  }
}

/**
 * Calculate time limit based on round
 * Starts at 5 seconds, decreases to minimum 2 seconds
 */
function getTimeLimit(round) {
  const base = 5000;
  const decrease = Math.min(round * 200, 3000);
  return Math.max(base - decrease, 2000);
}

/**
 * Calculate score for completing a round
 */
function calculateRoundScore(round, timeRemaining, timeLimit) {
  const baseScore = 100;
  const roundBonus = round * 20;
  const timeBonus = Math.floor((timeRemaining / timeLimit) * 50);
  return baseScore + roundBonus + timeBonus;
}

module.exports = {
  generateTaskPair,
  generateTask,
  getTimeLimit,
  calculateRoundScore,
  COLORS,
  DIRECTIONS,
  TASK_TYPES
};

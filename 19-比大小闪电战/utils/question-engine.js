// Question engine - generates comparison questions of various types
// Modes: numbers, dots, expressions, fractions, negatives, chinese

var chineseNumerals = {
  0: '零', 1: '一', 2: '二', 3: '三', 4: '四',
  5: '五', 6: '六', 7: '七', 8: '八', 9: '九',
  10: '十', 11: '十一', 12: '十二', 13: '十三', 14: '十四',
  15: '十五', 16: '十六', 17: '十七', 18: '十八', 19: '十九',
  20: '二十', 21: '二十一', 22: '二十二', 23: '二十三', 24: '二十四',
  25: '二十五', 26: '二十六', 27: '二十七', 28: '二十八', 29: '二十九',
  30: '三十', 31: '三十一', 32: '三十二', 33: '三十三', 34: '三十四',
  35: '三十五', 36: '三十六', 37: '三十七', 38: '三十八', 39: '三十九',
  40: '四十', 41: '四十一', 42: '四十二', 43: '四十三', 44: '四十四',
  45: '四十五', 46: '四十六', 47: '四十七', 48: '四十八', 49: '四十九',
  50: '五十'
};

function toChineseNumeral(n) {
  if (chineseNumerals[n] !== undefined) return chineseNumerals[n];
  if (n < 0) return '负' + toChineseNumeral(-n);
  if (n <= 99) {
    var tens = Math.floor(n / 10);
    var ones = n % 10;
    var str = chineseNumerals[tens] + '十';
    if (ones > 0) str += chineseNumerals[ones];
    return str;
  }
  return String(n);
}

// Generate dots display string
function generateDots(count) {
  var dots = '';
  for (var i = 0; i < count; i++) {
    dots += '●';
  }
  return dots;
}

// Generate question based on mode
function generateQuestion(mode, round) {
  var left, right, leftDisplay, rightDisplay, leftValue, rightValue;

  switch (mode) {
    case 'numbers':
      leftValue = randomInt(1, 20 + round * 5);
      rightValue = randomInt(1, 20 + round * 5);
      while (leftValue === rightValue) {
        rightValue = randomInt(1, 20 + round * 5);
      }
      leftDisplay = String(leftValue);
      rightDisplay = String(rightValue);
      break;

    case 'dots':
      leftValue = randomInt(3, 9);
      rightValue = randomInt(3, 9);
      while (leftValue === rightValue) {
        rightValue = randomInt(3, 9);
      }
      leftDisplay = generateDots(leftValue);
      rightDisplay = generateDots(rightValue);
      break;

    case 'expressions':
      var ops = ['+', '-', '*'];
      var op1 = ops[randomInt(0, 2)];
      var op2 = ops[randomInt(0, 2)];
      var a = randomInt(1, 15);
      var b = randomInt(1, 15);
      var c = randomInt(1, 15);
      var d = randomInt(1, 15);
      leftValue = evaluate(a, op1, b);
      rightValue = evaluate(c, op2, d);
      while (leftValue === rightValue) {
        d = randomInt(1, 15);
        rightValue = evaluate(c, op2, d);
      }
      leftDisplay = a + ' ' + op1 + ' ' + b;
      rightDisplay = c + ' ' + op2 + ' ' + d;
      break;

    case 'fractions':
      var num1 = randomInt(1, 9);
      var den1 = randomInt(2, 9);
      var num2 = randomInt(1, 9);
      var den2 = randomInt(2, 9);
      leftValue = num1 / den1;
      rightValue = num2 / den2;
      while (Math.abs(leftValue - rightValue) < 0.01) {
        num2 = randomInt(1, 9);
        den2 = randomInt(2, 9);
        rightValue = num2 / den2;
      }
      leftDisplay = num1 + '/' + den1;
      rightDisplay = num2 + '/' + den2;
      break;

    case 'negatives':
      leftValue = randomInt(-20, 20);
      rightValue = randomInt(-20, 20);
      while (leftValue === rightValue) {
        rightValue = randomInt(-20, 20);
      }
      leftDisplay = String(leftValue);
      rightDisplay = String(rightValue);
      break;

    case 'chinese':
      leftValue = randomInt(1, 50);
      rightValue = randomInt(1, 50);
      while (leftValue === rightValue) {
        rightValue = randomInt(1, 50);
      }
      leftDisplay = toChineseNumeral(leftValue);
      rightDisplay = toChineseNumeral(rightValue);
      break;

    default:
      leftValue = randomInt(1, 100);
      rightValue = randomInt(1, 100);
      while (leftValue === rightValue) {
        rightValue = randomInt(1, 100);
      }
      leftDisplay = String(leftValue);
      rightDisplay = String(rightValue);
  }

  return {
    leftDisplay: leftDisplay,
    rightDisplay: rightDisplay,
    leftValue: leftValue,
    rightValue: rightValue,
    answer: leftValue > rightValue ? 'left' : 'right',
    mode: mode
  };
}

function evaluate(a, op, b) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    default: return a + b;
  }
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Determine mode based on round
function getModeForRound(round) {
  if (round <= 3) return 'numbers';
  if (round <= 5) return 'dots';
  if (round <= 8) return 'expressions';
  if (round <= 11) return 'fractions';
  if (round <= 14) return 'negatives';
  return 'chinese';
}

// Get mode display name
function getModeName(mode) {
  var names = {
    numbers: '数字',
    dots: '数点',
    expressions: '算式',
    fractions: '分数',
    negatives: '负数',
    chinese: '中文数字'
  };
  return names[mode] || mode;
}

// Calculate time limit for round
function getTimeLimit(round) {
  var limit = 3000 - round * 100;
  return Math.max(800, limit);
}

module.exports = {
  generateQuestion: generateQuestion,
  getModeForRound: getModeForRound,
  getModeName: getModeName,
  getTimeLimit: getTimeLimit,
  randomInt: randomInt
};

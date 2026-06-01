// Visual tricks to increase difficulty
// Applied after round 5 to confuse the player

// Trick types:
// 1. fontSizeSwap - smaller number shown in larger font
// 2. colorFade - larger number shown in faded color
// 3. blink - smaller number blinks to attract attention
// 4. none - no trick

function shouldApplyTrick(round) {
  if (round < 5) return false;
  // Increasing probability
  var chance = Math.min(0.8, (round - 4) * 0.15);
  return Math.random() < chance;
}

function getRandomTrick() {
  var tricks = ['fontSizeSwap', 'colorFade', 'blink'];
  return tricks[Math.floor(Math.random() * tricks.length)];
}

function applyVisualTrick(question, round) {
  var trick = { type: 'none', leftStyle: '', rightStyle: '', leftClass: '', rightClass: '' };

  if (!shouldApplyTrick(round)) {
    return trick;
  }

  var trickType = getRandomTrick();
  var biggerSide = question.answer; // 'left' or 'right'
  var smallerSide = biggerSide === 'left' ? 'right' : 'left';

  switch (trickType) {
    case 'fontSizeSwap':
      // Smaller number in LARGER font to trick player
      trick.type = 'fontSizeSwap';
      if (smallerSide === 'left') {
        trick.leftStyle = 'font-size: 72rpx;';
        trick.rightStyle = 'font-size: 40rpx;';
      } else {
        trick.leftStyle = 'font-size: 40rpx;';
        trick.rightStyle = 'font-size: 72rpx;';
      }
      break;

    case 'colorFade':
      // Larger number in faded color
      trick.type = 'colorFade';
      if (biggerSide === 'left') {
        trick.leftStyle = 'opacity: 0.4;';
        trick.rightStyle = 'opacity: 1;';
      } else {
        trick.leftStyle = 'opacity: 1;';
        trick.rightStyle = 'opacity: 0.4;';
      }
      break;

    case 'blink':
      // Smaller number blinks to attract attention
      trick.type = 'blink';
      if (smallerSide === 'left') {
        trick.leftClass = 'blink';
        trick.rightClass = '';
      } else {
        trick.leftClass = '';
        trick.rightClass = 'blink';
      }
      break;
  }

  return trick;
}

module.exports = {
  shouldApplyTrick: shouldApplyTrick,
  applyVisualTrick: applyVisualTrick,
  getRandomTrick: getRandomTrick
};

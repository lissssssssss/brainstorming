/**
 * Share card generation utility
 */

const { getRank, getPercentile } = require('./rank.js');

/**
 * Generate share message content
 */
function generateShareContent(score) {
  const rank = getRank(score);
  const percentile = getPercentile(score);

  return {
    title: `我在手速大挑战中达到了【${rank.name}】段位！`,
    desc: `${score}次/10秒，击败了${percentile}%的玩家，你能超过我吗？`,
    path: '/pages/index/index',
    imageUrl: '' // Could be a generated canvas image
  };
}

/**
 * Generate share card using canvas (for advanced usage)
 */
function generateShareCard(ctx, score, canvasWidth, canvasHeight) {
  const rank = getRank(score);
  const percentile = getPercentile(score);

  // Background gradient
  ctx.setFillStyle('#FF4757');
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Title
  ctx.setFillStyle('#ffffff');
  ctx.setFontSize(24);
  ctx.setTextAlign('center');
  ctx.fillText('手速大挑战', canvasWidth / 2, 50);

  // Score
  ctx.setFontSize(60);
  ctx.setTextBaseline('middle');
  ctx.fillText(score.toString(), canvasWidth / 2, canvasHeight / 2 - 20);

  // Unit
  ctx.setFontSize(16);
  ctx.fillText('次/10秒', canvasWidth / 2, canvasHeight / 2 + 30);

  // Rank
  ctx.setFontSize(20);
  ctx.fillText(`段位：${rank.name}`, canvasWidth / 2, canvasHeight / 2 + 70);

  // Percentile
  ctx.setFontSize(14);
  ctx.fillText(`击败了${percentile}%的玩家`, canvasWidth / 2, canvasHeight - 40);

  ctx.draw();
}

module.exports = {
  generateShareContent,
  generateShareCard
};

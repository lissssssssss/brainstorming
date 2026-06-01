const { getRank, getPercentile } = require('../../utils/rank.js');

Page({
  data: {
    score: 0,
    rank: '',
    rankClass: '',
    percentile: 0,
    avgSpeed: '0.0',
    bestScore: 0
  },

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const rankInfo = getRank(score);
    const percentile = getPercentile(score);
    const avgSpeed = (score / 10).toFixed(1);
    const bestScore = tt.getStorageSync('bestScore') || 0;

    this.setData({
      score,
      rank: rankInfo.name,
      rankClass: rankInfo.class,
      percentile,
      avgSpeed,
      bestScore
    });
  },

  retry() {
    tt.redirectTo({
      url: '/pages/game/game'
    });
  },

  goHome() {
    tt.navigateBack({
      delta: 2
    });
  },

  onShareAppMessage() {
    const { score, rank, percentile } = this.data;
    return {
      title: `我在手速大挑战中获得${rank}段位，${score}次/10秒，击败了${percentile}%的玩家！`,
      path: '/pages/index/index'
    };
  }
});

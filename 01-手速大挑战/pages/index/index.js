const { getRank } = require('../../utils/rank.js');

Page({
  data: {
    bestScore: 0,
    bestRank: '未知'
  },

  onLoad() {
    this.loadBestScore();
  },

  onShow() {
    this.loadBestScore();
  },

  loadBestScore() {
    const bestScore = tt.getStorageSync('bestScore') || 0;
    const bestRank = bestScore > 0 ? getRank(bestScore).name : '未知';
    this.setData({ bestScore, bestRank });
  },

  startGame() {
    tt.navigateTo({
      url: '/pages/game/game'
    });
  },

  shareResult() {
    tt.showShareMenu({
      withShareTicket: true
    });
  },

  onShareAppMessage() {
    const { bestScore, bestRank } = this.data;
    return {
      title: `我在手速大挑战中达到了${bestRank}段位，${bestScore}次/10秒！你能超过我吗？`,
      path: '/pages/index/index'
    };
  }
});

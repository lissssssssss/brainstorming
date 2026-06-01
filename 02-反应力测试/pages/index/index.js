const { getRating } = require('../../utils/rating.js');

Page({
  data: {
    bestTime: 0,
    bestRating: ''
  },

  onLoad() {
    this.loadBestTime();
  },

  onShow() {
    this.loadBestTime();
  },

  loadBestTime() {
    const bestTime = tt.getStorageSync('bestReactionTime') || 0;
    const bestRating = bestTime > 0 ? getRating(bestTime).name : '';
    this.setData({ bestTime, bestRating });
  },

  startTest() {
    tt.navigateTo({
      url: '/pages/test/test'
    });
  },

  onShareAppMessage() {
    const { bestTime, bestRating } = this.data;
    return {
      title: bestTime > 0
        ? `我的反应速度是${bestTime}ms（${bestRating}），你比我快吗？`
        : '来测试你的反应速度有多快！',
      path: '/pages/index/index'
    };
  }
});

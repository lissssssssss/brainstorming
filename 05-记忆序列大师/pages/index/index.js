const app = getApp();

Page({
  data: {
    bestLevel: 0
  },

  onLoad() {
    this.loadBestScore();
  },

  onShow() {
    this.loadBestScore();
  },

  loadBestScore() {
    const bestLevel = tt.getStorageSync('bestLevel') || 0;
    this.setData({ bestLevel });
  },

  startGame() {
    tt.navigateTo({
      url: '/pages/game/game'
    });
  }
});

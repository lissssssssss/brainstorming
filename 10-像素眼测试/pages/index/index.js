const app = getApp();

Page({
  data: {
    highScore: 0,
    bestLevel: 0
  },

  onShow() {
    this.setData({
      highScore: app.globalData.highScore || 0,
      bestLevel: app.globalData.bestLevel || 0
    });
  },

  startGame() {
    tt.navigateTo({
      url: '/pages/game/game'
    });
  }
});

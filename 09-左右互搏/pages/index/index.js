const app = getApp();

Page({
  data: {
    highScore: 0,
    bestRound: 0
  },

  onShow() {
    this.setData({
      highScore: app.globalData.highScore || 0,
      bestRound: app.globalData.bestRound || 0
    });
  },

  startGame() {
    tt.navigateTo({
      url: '/pages/game/game'
    });
  },

  goTutorial() {
    tt.navigateTo({
      url: '/pages/tutorial/tutorial'
    });
  }
});

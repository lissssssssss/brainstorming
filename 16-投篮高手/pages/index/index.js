Page({
  data: {
    highScore: 0
  },

  onShow() {
    const highScore = tt.getStorageSync('basketball_highScore') || 0;
    this.setData({ highScore });
  },

  startGame() {
    tt.navigateTo({
      url: '/pages/game/game'
    });
  }
});

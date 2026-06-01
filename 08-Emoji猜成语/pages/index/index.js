Page({
  data: {
    highScore: 0
  },

  onLoad() {
    this.loadHighScore();
  },

  onShow() {
    this.loadHighScore();
  },

  loadHighScore() {
    const highScore = tt.getStorageSync('emojiHighScore') || 0;
    this.setData({ highScore });
  },

  startGame() {
    tt.navigateTo({
      url: '/pages/game/game'
    });
  }
});

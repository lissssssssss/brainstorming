Page({
  data: {
    selectedDifficulty: 2,
    highScore: 0
  },

  onLoad() {
    this.loadHighScore();
  },

  onShow() {
    this.loadHighScore();
  },

  loadHighScore() {
    const highScore = tt.getStorageSync('mathHighScore') || 0;
    this.setData({ highScore });
  },

  selectDifficulty(e) {
    const level = parseInt(e.currentTarget.dataset.level);
    this.setData({ selectedDifficulty: level });
  },

  startGame() {
    tt.navigateTo({
      url: `/pages/game/game?difficulty=${this.data.selectedDifficulty}`
    });
  }
});

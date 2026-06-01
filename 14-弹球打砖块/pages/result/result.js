Page({
  data: {
    won: false,
    score: 0,
    level: 1,
    isHighScore: false
  },

  onLoad(options) {
    const won = options.won === 'true';
    const score = parseInt(options.score) || 0;
    const level = parseInt(options.level) || 1;
    const highScore = tt.getStorageSync('brickBreaker_highScore') || 0;

    this.setData({
      won,
      score,
      level,
      isHighScore: score >= highScore && score > 0
    });
  },

  nextLevel() {
    const nextLevel = this.data.level + 1;
    tt.redirectTo({
      url: `/pages/game/game?level=${nextLevel > 5 ? 1 : nextLevel}`
    });
  },

  retry() {
    tt.redirectTo({
      url: `/pages/game/game?level=${this.data.level}`
    });
  },

  backHome() {
    tt.reLaunch({ url: '/pages/index/index' });
  }
});

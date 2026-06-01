Page({
  data: {
    score: 0,
    shots: 0,
    scored: 0,
    swish: 0,
    maxCombo: 0,
    accuracy: 0,
    isHighScore: false
  },

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const shots = parseInt(options.shots) || 0;
    const scored = parseInt(options.scored) || 0;
    const swish = parseInt(options.swish) || 0;
    const maxCombo = parseInt(options.maxCombo) || 0;
    const accuracy = shots > 0 ? Math.round((scored / shots) * 100) : 0;
    const highScore = tt.getStorageSync('basketball_highScore') || 0;

    this.setData({
      score,
      shots,
      scored,
      swish,
      maxCombo,
      accuracy,
      isHighScore: score >= highScore && score > 0
    });
  },

  retry() {
    tt.redirectTo({ url: '/pages/game/game' });
  },

  backHome() {
    tt.reLaunch({ url: '/pages/index/index' });
  }
});

Page({
  data: {
    score: 0,
    caught: 0,
    total: 0,
    rating: '',
    isHighScore: false,
    hitRate: 0
  },

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const caught = parseInt(options.caught) || 0;
    const total = parseInt(options.total) || 8;
    const highScore = tt.getStorageSync('ringToss_highScore') || 0;

    let rating = '';
    const ratio = caught / total;
    if (ratio >= 0.8) rating = '套圈大师';
    else if (ratio >= 0.5) rating = '技术精湛';
    else if (ratio >= 0.3) rating = '初露锋芒';
    else rating = '继续练习';

    const hitRate = caught > 0 ? Math.round(caught / 10 * 100) : 0;

    this.setData({
      score,
      caught,
      total,
      rating,
      isHighScore: score >= highScore && score > 0,
      hitRate
    });
  },

  retry() {
    tt.redirectTo({ url: '/pages/game/game' });
  },

  backHome() {
    tt.reLaunch({ url: '/pages/index/index' });
  }
});

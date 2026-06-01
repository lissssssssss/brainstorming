const Rating = require('../../utils/rating.js');

Page({
  data: {
    ratingIcon: '',
    ratingTitle: '',
    ratingDesc: '',
    avgError: '0.000',
    bestRound: '0.000',
    worstRound: '0.000',
    totalRounds: 5,
    modeName: '',
    results: []
  },

  mode: '5',

  onLoad() {
    const resultsJson = tt.getStorageSync('timerResults') || '[]';
    const mode = tt.getStorageSync('timerMode') || '5';
    this.mode = mode;

    const results = JSON.parse(resultsJson);
    if (results.length === 0) {
      tt.redirectTo({ url: '/pages/index/index' });
      return;
    }

    // Calculate stats
    const errors = results.map(r => r.rawError);
    const avgError = (errors.reduce((a, b) => a + b, 0) / errors.length).toFixed(3);
    const bestRound = Math.min(...errors).toFixed(3);
    const worstRound = Math.max(...errors).toFixed(3);

    const modeNames = { '3': '3秒', '5': '5秒', '10': '10秒', 'random': '随机' };
    const modeName = modeNames[mode] || mode + '秒';

    // Get rating
    const rating = Rating.getRate(parseFloat(avgError));

    // Save best
    const storedBest = tt.getStorageSync('bestAvgError') || 999;
    if (parseFloat(avgError) < storedBest) {
      tt.setStorageSync('bestAvgError', parseFloat(avgError));
    }

    this.setData({
      results: results,
      avgError: avgError,
      bestRound: bestRound,
      worstRound: worstRound,
      totalRounds: results.length,
      modeName: modeName,
      ratingIcon: rating.icon,
      ratingTitle: rating.title,
      ratingDesc: rating.desc
    });
  },

  retry() {
    tt.redirectTo({
      url: `/pages/timer/timer?mode=${this.mode}`
    });
  },

  goHome() {
    tt.reLaunch({
      url: '/pages/index/index'
    });
  },

  shareResult() {
    tt.showShareMenu({
      withShareTicket: true
    });
  },

  onShareAppMessage() {
    return {
      title: `我在节奏估时器中平均误差${this.data.avgError}秒!评级:${this.data.ratingTitle}`,
      path: '/pages/index/index'
    };
  }
});

Page({
  data: {
    score: 0,
    reason: '',
    highScore: 0,
    isNewRecord: false,
    reasonText: ''
  },

  onLoad: function(options) {
    var score = parseInt(options.score) || 0;
    var reason = options.reason || 'wrong';
    var highScore = tt.getStorageSync('highScore') || 0;
    var isNewRecord = score >= highScore && score > 0;

    var reasonText = '';
    if (reason === 'wrong') {
      reasonText = '选错了！';
    } else if (reason === 'timeout') {
      reasonText = '超时了！';
    }

    this.setData({
      score: score,
      reason: reason,
      highScore: highScore,
      isNewRecord: isNewRecord,
      reasonText: reasonText
    });
  },

  onRetry: function() {
    tt.redirectTo({ url: '/pages/game/game' });
  },

  onBackHome: function() {
    tt.reLaunch({ url: '/pages/index/index' });
  },

  onShareAppMessage: function() {
    return {
      title: '我在比大小闪电战中撑过了' + this.data.score + '轮！你能超过我吗？',
      path: '/pages/index/index'
    };
  }
});

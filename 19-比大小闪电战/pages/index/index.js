Page({
  data: {
    highScore: 0
  },

  onLoad: function() {
    var highScore = tt.getStorageSync('highScore') || 0;
    this.setData({ highScore: highScore });
  },

  onShow: function() {
    var highScore = tt.getStorageSync('highScore') || 0;
    this.setData({ highScore: highScore });
  },

  onStartGame: function() {
    tt.navigateTo({ url: '/pages/game/game' });
  }
});

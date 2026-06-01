Page({
  data: {
    modes: [
      { id: 'easy', name: '轻松模式', desc: '温和的问题，适合刚认识', icon: '😊', color: '#06D6A0' },
      { id: 'normal', name: '普通模式', desc: '有点刺激，朋友间玩', icon: '😏', color: '#4361EE' },
      { id: 'hard', name: '劲爆模式', desc: '很刺激！老友才敢玩', icon: '🔥', color: '#E63946' },
      { id: 'couple', name: '情侣模式', desc: '甜蜜互动，增进感情', icon: '💕', color: '#FF85A1' }
    ],
    selectedMode: ''
  },

  onLoad: function() {
    // Reset skips
    getApp().globalData.skipsRemaining = 3;
  },

  onSelectMode: function(e) {
    var mode = e.currentTarget.dataset.mode;
    this.setData({ selectedMode: mode });
    getApp().globalData.mode = mode;

    tt.navigateTo({
      url: '/pages/wheel/wheel?mode=' + mode
    });
  }
});

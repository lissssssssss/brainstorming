const app = getApp();

Page({
  data: {
    bpmOptions: [
      { value: 60, label: '慢速' },
      { value: 90, label: '中速' },
      { value: 120, label: '快速' },
      { value: 150, label: '极速' },
      { value: 180, label: '疯狂' }
    ],
    selectedBPM: 120,
    highScore: 0,
    bestCombo: 0
  },

  onShow() {
    this.setData({
      highScore: app.globalData.highScore || 0,
      bestCombo: app.globalData.bestCombo || 0
    });
  },

  selectBPM(e) {
    const bpm = e.currentTarget.dataset.bpm;
    this.setData({ selectedBPM: bpm });
  },

  startGame() {
    tt.navigateTo({
      url: `/pages/game/game?bpm=${this.data.selectedBPM}`
    });
  }
});

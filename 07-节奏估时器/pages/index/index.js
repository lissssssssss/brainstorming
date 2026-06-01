Page({
  data: {
    selectedMode: '5'
  },

  onLoad() {},

  selectMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ selectedMode: mode });
  },

  startGame() {
    tt.navigateTo({
      url: `/pages/timer/timer?mode=${this.data.selectedMode}`
    });
  }
});

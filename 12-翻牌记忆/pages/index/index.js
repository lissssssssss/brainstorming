const app = getApp();

Page({
  data: {
    difficulties: [
      { id: '3x4', rows: 3, cols: 4, label: '3×4', desc: '简单' },
      { id: '4x4', rows: 4, cols: 4, label: '4×4', desc: '普通' },
      { id: '4x5', rows: 4, cols: 5, label: '4×5', desc: '困难' },
      { id: '5x6', rows: 5, cols: 6, label: '5×6', desc: '地狱' }
    ],
    selectedDiff: '4x4',
    currentRecord: null
  },

  onShow() {
    this.updateRecord();
  },

  selectDifficulty(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ selectedDiff: id });
    this.updateRecord();
  },

  updateRecord() {
    const records = app.globalData.records || {};
    const record = records[this.data.selectedDiff] || null;
    this.setData({ currentRecord: record });
  },

  startGame() {
    const diff = this.data.difficulties.find(d => d.id === this.data.selectedDiff);
    tt.navigateTo({
      url: `/pages/game/game?rows=${diff.rows}&cols=${diff.cols}&id=${diff.id}`
    });
  }
});

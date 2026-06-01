Page({
  data: {
    highestLevel: 0
  },

  onLoad() {
    this.loadHighestLevel();
  },

  onShow() {
    this.loadHighestLevel();
  },

  loadHighestLevel() {
    const highestLevel = tt.getStorageSync('charHighestLevel') || 0;
    this.setData({ highestLevel });
  },

  startGame() {
    tt.navigateTo({
      url: '/pages/game/game'
    });
  },

  onShareAppMessage() {
    const { highestLevel } = this.data;
    return {
      title: highestLevel > 0
        ? `我在文字找茬王中闯到了第${highestLevel}关！你能超过我吗？`
        : '来试试你的火眼金睛！找出不同的汉字。',
      path: '/pages/index/index'
    };
  }
});

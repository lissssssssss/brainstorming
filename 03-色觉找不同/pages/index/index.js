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
    const highestLevel = tt.getStorageSync('colorHighestLevel') || 0;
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
        ? `我在色觉找不同中闯到了第${highestLevel}关！你的眼力如何？`
        : '来测试你的色觉敏感度！找出颜色不同的方块。',
      path: '/pages/index/index'
    };
  }
});

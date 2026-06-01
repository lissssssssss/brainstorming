Page({
  data: {
    highScore: 0,
    levels: [
      { id: 1, name: '第一关', desc: '入门' },
      { id: 2, name: '第二关', desc: '进阶' },
      { id: 3, name: '第三关', desc: '困难' },
      { id: 4, name: '第四关', desc: '挑战' },
      { id: 5, name: '第五关', desc: '大师' }
    ]
  },

  onShow() {
    const highScore = tt.getStorageSync('brickBreaker_highScore') || 0;
    this.setData({ highScore });
  },

  startGame(e) {
    const level = e.currentTarget.dataset.level || 1;
    tt.navigateTo({
      url: `/pages/game/game?level=${level}`
    });
  }
});

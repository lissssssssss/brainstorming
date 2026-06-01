Page({
  data: {
    sizes: [
      { value: 5, label: '5×5', difficulty: '简单', timeLimit: 60 },
      { value: 7, label: '7×7', difficulty: '普通', timeLimit: 90 },
      { value: 9, label: '9×9', difficulty: '困难', timeLimit: 120 },
      { value: 11, label: '11×11', difficulty: '挑战', timeLimit: 150 },
      { value: 13, label: '13×13', difficulty: '大师', timeLimit: 200 },
      { value: 16, label: '16×16', difficulty: '地狱', timeLimit: 300 }
    ],
    selectedSize: 5
  },

  onLoad() {
    this.setData({ selectedSize: 5 });
  },

  selectSize(e) {
    const size = e.currentTarget.dataset.size;
    this.setData({ selectedSize: size });
  },

  startGame() {
    const sizeObj = this.data.sizes.find(s => s.value === this.data.selectedSize);
    tt.navigateTo({
      url: `/pages/game/game?size=${this.data.selectedSize}&timeLimit=${sizeObj.timeLimit}`
    });
  }
});

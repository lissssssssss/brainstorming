App({
  onLaunch() {
    console.log('翻牌记忆 App launched');
  },
  globalData: {
    records: {} // { '3x4': { bestSteps: x, bestTime: y }, ... }
  }
});

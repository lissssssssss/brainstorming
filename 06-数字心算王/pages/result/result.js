Page({
  data: {
    score: 0,
    correct: 0,
    wrong: 0,
    total: 0,
    accuracy: 0,
    avgTime: '0.0',
    penaltyTime: 0,
    difficulty: 2,
    difficultyName: '',
    isNewRecord: false
  },

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const correct = parseInt(options.correct) || 0;
    const wrong = parseInt(options.wrong) || 0;
    const difficulty = parseInt(options.difficulty) || 2;
    const total = correct + wrong;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const penaltyTime = wrong * 3;
    const effectiveTime = 60 - penaltyTime;
    const avgTime = total > 0 ? (effectiveTime / total).toFixed(1) : '0.0';

    const diffNames = { 1: '入门', 2: '普通', 3: '困难', 4: '地狱' };
    const difficultyName = diffNames[difficulty] || '普通';

    const highScore = tt.getStorageSync('mathHighScore') || 0;
    const isNewRecord = score >= highScore;

    this.setData({
      score,
      correct,
      wrong,
      total,
      accuracy,
      avgTime,
      penaltyTime,
      difficulty,
      difficultyName,
      isNewRecord
    });
  },

  retry() {
    tt.redirectTo({
      url: '/pages/game/game?difficulty=' + (this.data.difficulty || 2)
    });
  },

  goHome() {
    tt.reLaunch({
      url: '/pages/index/index'
    });
  },

  shareResult() {
    tt.showShareMenu({
      withShareTicket: true
    });
  },

  onShareAppMessage() {
    return {
      title: `我在数字心算王中得了${this.data.score}分!正确率${this.data.accuracy}%`,
      path: '/pages/index/index'
    };
  }
});

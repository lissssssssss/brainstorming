const app = getApp();

const GRADE_COLORS = {
  'S': '#ffd700',
  'A': '#2ed573',
  'B': '#48dbfb',
  'C': '#ffa502',
  'D': '#ff4757'
};

Page({
  data: {
    score: 0,
    maxCombo: 0,
    grade: 'D',
    gradeColor: '#ff4757',
    accuracy: 0,
    perfect: 0,
    great: 0,
    good: 0,
    miss: 0,
    bpm: 120
  },

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const maxCombo = parseInt(options.maxCombo) || 0;
    const grade = options.grade || 'D';
    const accuracy = parseInt(options.accuracy) || 0;
    const perfect = parseInt(options.perfect) || 0;
    const great = parseInt(options.great) || 0;
    const good = parseInt(options.good) || 0;
    const miss = parseInt(options.miss) || 0;
    const bpm = parseInt(options.bpm) || 120;

    this.setData({
      score,
      maxCombo,
      grade,
      gradeColor: GRADE_COLORS[grade] || '#ff4757',
      accuracy,
      perfect,
      great,
      good,
      miss,
      bpm
    });
  },

  playAgain() {
    tt.redirectTo({
      url: `/pages/game/game?bpm=${this.data.bpm}`
    });
  },

  goHome() {
    tt.reLaunch({
      url: '/pages/index/index'
    });
  }
});

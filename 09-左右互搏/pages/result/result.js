const app = getApp();

Page({
  data: {
    score: 0,
    round: 0,
    grade: 'C',
    gradePercent: 0,
    isNewRecord: false
  },

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const round = parseInt(options.round) || 0;

    const grade = this.calculateGrade(score, round);
    const gradePercent = this.calculateGradePercent(score);
    const isNewRecord = score >= app.globalData.highScore && score > 0;

    this.setData({
      score,
      round,
      grade,
      gradePercent,
      isNewRecord
    });
  },

  calculateGrade(score, round) {
    if (score >= 2000 || round >= 15) return 'S';
    if (score >= 1500 || round >= 12) return 'A';
    if (score >= 1000 || round >= 8) return 'B';
    if (score >= 500 || round >= 5) return 'C';
    return 'D';
  },

  calculateGradePercent(score) {
    return Math.min(100, Math.floor((score / 2000) * 100));
  },

  playAgain() {
    tt.redirectTo({
      url: '/pages/game/game'
    });
  },

  goHome() {
    tt.reLaunch({
      url: '/pages/index/index'
    });
  }
});

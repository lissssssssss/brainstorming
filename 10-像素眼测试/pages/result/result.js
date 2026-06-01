const app = getApp();

Page({
  data: {
    score: 0,
    level: 0,
    accuracy: 0,
    gradeEmoji: '',
    gradeLabel: ''
  },

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const level = parseInt(options.level) || 1;
    const accuracy = Math.min(100, Math.floor((level / (level + 2)) * 100));

    const { emoji, label } = this.getGrade(level, score);

    this.setData({
      score,
      level: level - 1, // levels completed (not current)
      accuracy,
      gradeEmoji: emoji,
      gradeLabel: label
    });
  },

  getGrade(level, score) {
    if (level >= 15 || score >= 3000) return { emoji: '🦅', label: '鹰眼级别' };
    if (level >= 10 || score >= 2000) return { emoji: '🔬', label: '显微镜级别' };
    if (level >= 7 || score >= 1200) return { emoji: '👁️', label: '火眼金睛' };
    if (level >= 4 || score >= 600) return { emoji: '👓', label: '眼光不错' };
    return { emoji: '🙈', label: '还需练习' };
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

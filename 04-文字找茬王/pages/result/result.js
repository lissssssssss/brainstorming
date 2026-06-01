const { getLevelConfig } = require('../../utils/level-config.js');

Page({
  data: {
    level: 0,
    score: 0,
    highestLevel: 0,
    evaluation: '',
    maxGrid: ''
  },

  onLoad(options) {
    const level = parseInt(options.level) || 0;
    const score = parseInt(options.score) || 0;
    const highestLevel = tt.getStorageSync('charHighestLevel') || 0;

    const config = getLevelConfig(level);
    const maxGrid = `${config.gridSize}x${config.gridSize}`;
    const evaluation = this.getEvaluation(level);

    this.setData({
      level,
      score,
      highestLevel,
      evaluation,
      maxGrid
    });
  },

  getEvaluation(level) {
    if (level >= 30) return '火眼金睛！你是汉字识别大师！';
    if (level >= 20) return '非常厉害！你的观察力远超常人！';
    if (level >= 15) return '观察力优秀，对汉字细节很敏感！';
    if (level >= 10) return '表现不错，你有不错的文字辨别力。';
    if (level >= 5) return '继续加油，多观察汉字的细微差别！';
    return '刚刚起步，多练习会越来越好的！';
  },

  retry() {
    tt.redirectTo({
      url: '/pages/game/game'
    });
  },

  goHome() {
    tt.reLaunch({
      url: '/pages/index/index'
    });
  },

  onShareAppMessage() {
    const { level, score } = this.data;
    return {
      title: `我在文字找茬王中闯到了第${level}关，得分${score}！你能超过我吗？`,
      path: '/pages/index/index'
    };
  }
});

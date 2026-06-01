const { getColorDifference } = require('../../utils/color-engine.js');

Page({
  data: {
    level: 0,
    score: 0,
    highestLevel: 0,
    evaluation: '',
    minDiff: ''
  },

  onLoad(options) {
    const level = parseInt(options.level) || 0;
    const score = parseInt(options.score) || 0;
    const highestLevel = tt.getStorageSync('colorHighestLevel') || 0;

    const colorDiff = getColorDifference(level);
    const minDiff = Math.round(colorDiff);
    const evaluation = this.getEvaluation(level);

    this.setData({
      level,
      score,
      highestLevel,
      evaluation,
      minDiff: `${minDiff}级`
    });
  },

  getEvaluation(level) {
    if (level >= 30) return '你拥有超凡的色觉能力！堪称人体光谱仪！';
    if (level >= 20) return '你的色觉非常敏锐，远超普通人！';
    if (level >= 15) return '你的色觉能力优秀，属于上等水平。';
    if (level >= 10) return '你的色觉正常，属于中上水平。';
    if (level >= 5) return '你的色觉属于正常水平。';
    return '继续练习，你的色觉会越来越敏锐！';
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
      title: `我在色觉找不同中闯到了第${level}关，得分${score}！你的眼力如何？`,
      path: '/pages/index/index'
    };
  }
});

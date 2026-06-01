Page({
  data: {
    level: 0,
    bestLevel: 0,
    isNewRecord: false,
    rankIcon: '',
    rankTitle: '',
    rankDesc: ''
  },

  onLoad(options) {
    const level = parseInt(options.level) || 0;
    const bestLevel = tt.getStorageSync('bestLevel') || 0;
    const isNewRecord = level > bestLevel;

    const rankInfo = this.getRankInfo(level);

    this.setData({
      level,
      bestLevel,
      isNewRecord,
      rankIcon: rankInfo.icon,
      rankTitle: rankInfo.title,
      rankDesc: rankInfo.desc
    });
  },

  getRankInfo(level) {
    if (level >= 15) {
      return {
        icon: '🧠',
        title: '最强大脑',
        desc: '你的记忆力已经超越了99%的人类!你拥有非凡的序列记忆能力,堪比记忆大师赛选手!'
      };
    } else if (level >= 11) {
      return {
        icon: '🏆',
        title: '记忆大师',
        desc: '出色的记忆表现!你的工作记忆容量远超常人,可以轻松应对复杂的序列任务。'
      };
    } else if (level >= 8) {
      return {
        icon: '📷',
        title: '照相机记忆',
        desc: '你拥有出色的视觉记忆能力,就像大脑中有一台照相机,能够清晰记录色彩序列。'
      };
    } else if (level >= 5) {
      return {
        icon: '🧑',
        title: '普通人',
        desc: '你的记忆力处于正常水平。科学研究表明,大多数人的短期记忆容量在5-9个单位之间。'
      };
    } else {
      return {
        icon: '🐟',
        title: '金鱼记忆',
        desc: '别担心!金鱼的记忆其实可以持续几个月。多练习可以显著提升你的序列记忆能力!'
      };
    }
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

  shareResult() {
    tt.showShareMenu({
      withShareTicket: true
    });
  },

  onShareAppMessage() {
    return {
      title: `我在记忆序列大师中达到了第${this.data.level}关!段位:${this.data.rankTitle}`,
      path: '/pages/index/index'
    };
  }
});

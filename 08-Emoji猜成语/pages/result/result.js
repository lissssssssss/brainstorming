Page({
  data: {
    score: 0,
    highScore: 0,
    isNewRecord: false,
    accuracy: 0,
    resultIcon: '',
    resultTitle: '',
    levelDesc: ''
  },

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const total = parseInt(options.total) || 1;
    const allDone = options.allDone === '1';
    const highScore = tt.getStorageSync('emojiHighScore') || 0;
    const isNewRecord = score >= highScore && score > 0;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    const { icon, title, desc } = this.getLevel(score, allDone);

    this.setData({
      score,
      highScore: Math.max(score, highScore),
      isNewRecord,
      accuracy,
      resultIcon: icon,
      resultTitle: title,
      levelDesc: desc
    });
  },

  getLevel(score, allDone) {
    if (allDone || score >= 25) {
      return {
        icon: '👑',
        title: '成语大王',
        desc: '你的成语储备量惊人!对中华文化的理解深刻而全面,堪称成语达人!'
      };
    } else if (score >= 15) {
      return {
        icon: '📚',
        title: '学富五车',
        desc: '你有着丰富的成语知识,对Emoji与成语的关联有很好的联想能力。继续加油!'
      };
    } else if (score >= 10) {
      return {
        icon: '🎓',
        title: '才华横溢',
        desc: '不错的表现!你对常用成语有较好的掌握,联想能力也相当出色。'
      };
    } else if (score >= 5) {
      return {
        icon: '📖',
        title: '勤学好问',
        desc: '你有一定的成语基础,但还有提升空间。多读书多积累,下次一定更好!'
      };
    } else {
      return {
        icon: '🌱',
        title: '初出茅庐',
        desc: '成语世界博大精深,这只是一个开始!多了解一些成语典故,你会进步很快的!'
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
      title: `我在Emoji猜成语中连对${this.data.score}题!你能超过我吗?`,
      path: '/pages/index/index'
    };
  }
});

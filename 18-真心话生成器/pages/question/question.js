var questionsDb = require('../../utils/questions-db');
var dedup = require('../../utils/dedup');

Page({
  data: {
    mode: 'normal',
    type: 'truth',
    question: '',
    skipsRemaining: 3,
    typeLabel: '',
    typeEmoji: '',
    typeColor: ''
  },

  onLoad: function(options) {
    var mode = options.mode || 'normal';
    var type = options.type || 'truth';
    var skips = getApp().globalData.skipsRemaining;

    this.setData({
      mode: mode,
      type: type,
      skipsRemaining: skips,
      typeLabel: mode === 'couple' ? '情侣互动' : (type === 'truth' ? '真心话' : '大冒险'),
      typeEmoji: mode === 'couple' ? '💕' : (type === 'truth' ? '🎤' : '🎯'),
      typeColor: mode === 'couple' ? '#E91E8C' : (type === 'truth' ? '#4361EE' : '#E63946')
    });

    this.generateQuestion();
  },

  generateQuestion: function() {
    var mode = this.data.mode;
    var type = this.data.type;
    var pool = [];

    if (mode === 'couple') {
      pool = questionsDb.questions.couple;
    } else {
      var questions = questionsDb.questions[type];
      if (mode === 'easy') {
        pool = questions.light;
      } else if (mode === 'normal') {
        pool = questions.light.concat(questions.medium);
      } else {
        pool = questions.light.concat(questions.medium).concat(questions.heavy);
      }
    }

    var question = dedup.getUniqueQuestion(pool);
    this.setData({ question: question });
  },

  onSkip: function() {
    var skips = this.data.skipsRemaining;
    if (skips <= 0) {
      tt.showToast({ title: '没有跳过次数了', icon: 'none' });
      return;
    }
    skips--;
    this.setData({ skipsRemaining: skips });
    getApp().globalData.skipsRemaining = skips;
    this.generateQuestion();
  },

  onNext: function() {
    tt.navigateBack();
  },

  onBackToHome: function() {
    tt.reLaunch({ url: '/pages/index/index' });
  }
});

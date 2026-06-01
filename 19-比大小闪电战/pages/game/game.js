var questionEngine = require('../../utils/question-engine');
var visualTricks = require('../../utils/visual-tricks');

Page({
  data: {
    round: 0,
    question: null,
    timeLimit: 3000,
    timeRemaining: 100,
    modeName: '',
    trick: null,
    isActive: true,
    countdown: 3,
    showCountdown: true,
    feedback: '',
    feedbackClass: ''
  },

  timer: null,
  countdownTimer: null,
  startTime: 0,
  timeInterval: null,

  onLoad: function() {
    this.startCountdown();
  },

  startCountdown: function() {
    var that = this;
    var count = 3;
    this.setData({ showCountdown: true, countdown: count });

    this.countdownTimer = setInterval(function() {
      count--;
      if (count <= 0) {
        clearInterval(that.countdownTimer);
        that.setData({ showCountdown: false });
        that.startRound();
      } else {
        that.setData({ countdown: count });
      }
    }, 800);
  },

  startRound: function() {
    var round = this.data.round + 1;
    var mode = questionEngine.getModeForRound(round);
    var modeName = questionEngine.getModeName(mode);
    var timeLimit = questionEngine.getTimeLimit(round);
    var question = questionEngine.generateQuestion(mode, round);
    var trick = visualTricks.applyVisualTrick(question, round);

    this.setData({
      round: round,
      question: question,
      timeLimit: timeLimit,
      timeRemaining: 100,
      modeName: modeName,
      trick: trick,
      isActive: true,
      feedback: '',
      feedbackClass: ''
    });

    this.startTimer(timeLimit);
  },

  startTimer: function(timeLimit) {
    var that = this;
    this.startTime = Date.now();

    this.timeInterval = setInterval(function() {
      var elapsed = Date.now() - that.startTime;
      var remaining = Math.max(0, 100 - (elapsed / timeLimit * 100));
      that.setData({ timeRemaining: remaining });

      if (remaining <= 0) {
        clearInterval(that.timeInterval);
        that.gameOver('timeout');
      }
    }, 50);
  },

  onTapLeft: function() {
    if (!this.data.isActive) return;
    this.checkAnswer('left');
  },

  onTapRight: function() {
    if (!this.data.isActive) return;
    this.checkAnswer('right');
  },

  checkAnswer: function(side) {
    var that = this;
    clearInterval(this.timeInterval);
    this.setData({ isActive: false });

    if (side === this.data.question.answer) {
      // Correct!
      this.setData({ feedback: '正确！', feedbackClass: 'correct' });
      setTimeout(function() {
        that.startRound();
      }, 500);
    } else {
      // Wrong!
      this.setData({ feedback: '错误！', feedbackClass: 'wrong' });
      setTimeout(function() {
        that.gameOver('wrong');
      }, 800);
    }
  },

  gameOver: function(reason) {
    clearInterval(this.timeInterval);
    var score = this.data.round - 1;
    if (score < 0) score = 0;

    // Save high score
    var highScore = tt.getStorageSync('highScore') || 0;
    if (score > highScore) {
      tt.setStorageSync('highScore', score);
    }

    tt.redirectTo({
      url: '/pages/result/result?score=' + score + '&reason=' + reason
    });
  },

  onUnload: function() {
    clearInterval(this.timeInterval);
    clearInterval(this.countdownTimer);
  }
});

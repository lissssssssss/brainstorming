const taskGenerator = require('../../utils/task-generator');
const gesture = require('../../utils/gesture');

const app = getApp();

Page({
  data: {
    round: 0,
    score: 0,
    lives: [1, 2, 3],
    emptyLives: [],
    livesCount: 3,
    leftTask: {},
    rightTask: {},
    leftCompleted: false,
    rightCompleted: false,
    leftFailed: false,
    rightFailed: false,
    timerPercent: 100,
    timerWarning: false,
    showCountdown: true,
    countdown: 3,
    showFeedback: false,
    feedbackText: '',
    feedbackType: ''
  },

  touchTrackerLeft: null,
  touchTrackerRight: null,
  timerInterval: null,
  roundTimer: null,
  screenWidth: 375,
  timeLimit: 5000,
  timeRemaining: 5000,
  gameActive: false,

  onLoad() {
    const sysInfo = tt.getSystemInfoSync();
    this.screenWidth = sysInfo.windowWidth;
    this.touchTrackerLeft = gesture.createTouchTracker();
    this.touchTrackerRight = gesture.createTouchTracker();
    this.startCountdown();
  },

  onUnload() {
    this.clearTimers();
  },

  clearTimers() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.roundTimer) {
      clearTimeout(this.roundTimer);
      this.roundTimer = null;
    }
  },

  startCountdown() {
    let count = 3;
    this.setData({ showCountdown: true, countdown: count });

    const interval = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(interval);
        this.setData({ showCountdown: false });
        this.startNewRound();
      } else {
        this.setData({ countdown: count });
      }
    }, 1000);
  },

  startNewRound() {
    const round = this.data.round + 1;
    const taskPair = taskGenerator.generateTaskPair(round);
    this.timeLimit = taskGenerator.getTimeLimit(round);
    this.timeRemaining = this.timeLimit;

    this.setData({
      round: round,
      leftTask: taskPair.left,
      rightTask: taskPair.right,
      leftCompleted: false,
      rightCompleted: false,
      leftFailed: false,
      rightFailed: false,
      timerPercent: 100,
      timerWarning: false
    });

    this.gameActive = true;
    this.startTimer();
  },

  startTimer() {
    this.clearTimers();
    const startTime = Date.now();

    this.timerInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      this.timeRemaining = Math.max(0, this.timeLimit - elapsed);
      const percent = (this.timeRemaining / this.timeLimit) * 100;

      this.setData({
        timerPercent: percent,
        timerWarning: percent < 30
      });

      if (this.timeRemaining <= 0) {
        this.clearTimers();
        this.onTimeUp();
      }
    }, 50);
  },

  onTimeUp() {
    this.gameActive = false;
    if (!this.data.leftCompleted || !this.data.rightCompleted) {
      this.loseLife();
    }
  },

  onTouchStart(e) {
    if (!this.gameActive) return;
    const touch = e.touches[0];
    if (!touch) return;

    const side = gesture.getTouchSide(touch.clientX, this.screenWidth);
    if (side === 'left') {
      this.touchTrackerLeft.start(touch.clientX, touch.clientY);
    } else {
      this.touchTrackerRight.start(touch.clientX, touch.clientY);
    }
  },

  onTouchEnd(e) {
    if (!this.gameActive) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const side = gesture.getTouchSide(touch.clientX, this.screenWidth);

    if (side === 'left' && this.data.leftTask.type === 'direction_swipe' && !this.data.leftCompleted) {
      const direction = this.touchTrackerLeft.end(touch.clientX, touch.clientY);
      if (direction) {
        this.checkSwipe('left', direction);
      }
    } else if (side === 'right' && this.data.rightTask.type === 'direction_swipe' && !this.data.rightCompleted) {
      const direction = this.touchTrackerRight.end(touch.clientX, touch.clientY);
      if (direction) {
        this.checkSwipe('right', direction);
      }
    }
  },

  checkSwipe(side, direction) {
    const task = side === 'left' ? this.data.leftTask : this.data.rightTask;
    if (direction === task.targetDirection.value) {
      this.completeTask(side);
    } else {
      this.failTask(side);
    }
  },

  onColorTap(e) {
    if (!this.gameActive) return;
    const { side, index } = e.currentTarget.dataset;
    const task = side === 'left' ? this.data.leftTask : this.data.rightTask;
    const isCompleted = side === 'left' ? this.data.leftCompleted : this.data.rightCompleted;

    if (isCompleted) return;

    if (index === task.correctIndex) {
      this.completeTask(side);
    } else {
      this.failTask(side);
    }
  },

  completeTask(side) {
    const leftDone = side === 'left' ? true : this.data.leftCompleted;
    const rightDone = side === 'right' ? true : this.data.rightCompleted;

    if (side === 'left') {
      this.setData({ leftCompleted: true });
    } else {
      this.setData({ rightCompleted: true });
    }

    // Check if both sides are completed
    if (leftDone && rightDone) {
      this.clearTimers();
      this.gameActive = false;
      const roundScore = taskGenerator.calculateRoundScore(
        this.data.round,
        this.timeRemaining,
        this.timeLimit
      );
      this.setData({ score: this.data.score + roundScore });
      this.showFeedbackMessage('完美!', 'success');

      setTimeout(() => {
        this.startNewRound();
      }, 800);
    }
  },

  failTask(side) {
    if (side === 'left') {
      this.setData({ leftFailed: true });
    } else {
      this.setData({ rightFailed: true });
    }
    this.loseLife();
  },

  loseLife() {
    this.clearTimers();
    this.gameActive = false;
    const newLives = this.data.livesCount - 1;

    const livesArr = [];
    const emptyArr = [];
    for (let i = 0; i < newLives; i++) livesArr.push(i);
    for (let i = 0; i < 3 - newLives; i++) emptyArr.push(i);

    this.setData({
      livesCount: newLives,
      lives: livesArr,
      emptyLives: emptyArr
    });

    if (newLives <= 0) {
      this.showFeedbackMessage('游戏结束', 'error');
      setTimeout(() => {
        this.endGame();
      }, 1000);
    } else {
      this.showFeedbackMessage('失误! -1♥', 'error');
      setTimeout(() => {
        this.startNewRound();
      }, 1000);
    }
  },

  showFeedbackMessage(text, type) {
    this.setData({
      showFeedback: true,
      feedbackText: text,
      feedbackType: type
    });
    setTimeout(() => {
      this.setData({ showFeedback: false });
    }, 700);
  },

  endGame() {
    const { score, round } = this.data;

    if (score > app.globalData.highScore) {
      app.globalData.highScore = score;
    }
    if (round > app.globalData.bestRound) {
      app.globalData.bestRound = round;
    }

    tt.redirectTo({
      url: `/pages/result/result?score=${score}&round=${round}`
    });
  }
});

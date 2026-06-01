const { generateColorPair } = require('../../utils/color-engine.js');
const { getLevelConfig } = require('../../utils/level-generator.js');

Page({
  data: {
    level: 1,
    score: 0,
    gridSize: 2,
    cells: [],
    cellSize: 150,
    cellWidth: 48,
    timeLeft: 10,
    timeLeftStr: '10.0',
    timerPercent: 100,
    showFeedback: false,
    feedbackText: '',
    feedbackType: ''
  },

  onLoad() {
    this.differentIndex = -1;
    this.isProcessing = false;
    this.startLevel();
  },

  onUnload() {
    this.cleanup();
  },

  startLevel() {
    const config = getLevelConfig(this.data.level);
    const { baseColor, differentColor } = generateColorPair(this.data.level);

    const totalCells = config.gridSize * config.gridSize;
    const differentIndex = Math.floor(Math.random() * totalCells);
    this.differentIndex = differentIndex;

    const cells = [];
    for (let i = 0; i < totalCells; i++) {
      cells.push({
        color: i === differentIndex ? differentColor : baseColor,
        isDifferent: i === differentIndex
      });
    }

    // Calculate cell size based on grid
    const screenWidth = 670; // approximate usable width in rpx
    const cellSize = Math.floor((screenWidth - (config.gridSize - 1) * 8) / config.gridSize);
    const cellWidth = Math.floor(100 / config.gridSize) - 1;

    this.setData({
      gridSize: config.gridSize,
      cells,
      cellSize,
      cellWidth,
      timeLeft: config.timeLimit,
      timeLeftStr: config.timeLimit.toFixed(1),
      timerPercent: 100,
      showFeedback: false
    });

    this.isProcessing = false;
    this.startTimer(config.timeLimit);
  },

  startTimer(duration) {
    const startTime = Date.now();
    const totalTime = duration * 1000;

    this.timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, totalTime - elapsed);
      const timeLeft = remaining / 1000;
      const timerPercent = (remaining / totalTime) * 100;

      if (remaining <= 0) {
        this.onTimeout();
        return;
      }

      this.setData({ timeLeft, timeLeftStr: timeLeft.toFixed(1), timerPercent });
    }, 100);
  },

  onCellTap(e) {
    if (this.isProcessing) return;

    const index = parseInt(e.currentTarget.dataset.index, 10);

    if (index === this.differentIndex) {
      this.onCorrect();
    } else {
      this.onWrong();
    }
  },

  onCorrect() {
    this.isProcessing = true;
    this.cleanup();

    const score = this.data.score + this.data.level * 10;
    const level = this.data.level + 1;

    this.setData({
      score,
      showFeedback: true,
      feedbackText: '正确！',
      feedbackType: 'correct'
    });

    setTimeout(() => {
      this.setData({ level, showFeedback: false });
      this.startLevel();
    }, 800);
  },

  onWrong() {
    this.isProcessing = true;
    this.cleanup();

    this.setData({
      showFeedback: true,
      feedbackText: '点错了！',
      feedbackType: 'wrong'
    });

    setTimeout(() => {
      this.endGame();
    }, 1000);
  },

  onTimeout() {
    this.isProcessing = true;
    this.cleanup();

    this.setData({
      showFeedback: true,
      feedbackText: '时间到！',
      feedbackType: 'timeout',
      timeLeft: 0,
      timeLeftStr: '0.0',
      timerPercent: 0
    });

    setTimeout(() => {
      this.endGame();
    }, 1000);
  },

  endGame() {
    const { level, score } = this.data;
    const highestLevel = tt.getStorageSync('colorHighestLevel') || 0;
    if (level - 1 > highestLevel) {
      tt.setStorageSync('colorHighestLevel', level - 1);
    }

    tt.redirectTo({
      url: `/pages/result/result?level=${level - 1}&score=${score}`
    });
  },

  cleanup() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
});

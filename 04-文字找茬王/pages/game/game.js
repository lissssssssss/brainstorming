const { getCharPair, getPairByDifficulty } = require('../../utils/char-pairs.js');
const { getLevelConfig } = require('../../utils/level-config.js');

Page({
  data: {
    level: 1,
    score: 0,
    gridSize: 3,
    cells: [],
    cellSize: 180,
    cellWidth: 32,
    fontSize: 60,
    timeLeft: 10,
    timeLeftStr: '10.0',
    timerPercent: 100,
    showComparison: false,
    comparisonTitle: '',
    baseChar: '',
    diffChar: '',
    comparisonHint: ''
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
    const pair = getPairByDifficulty(this.data.level);

    const totalCells = config.gridSize * config.gridSize;
    const differentIndex = Math.floor(Math.random() * totalCells);
    this.differentIndex = differentIndex;
    this.currentPair = pair;

    const cells = [];
    for (let i = 0; i < totalCells; i++) {
      cells.push({
        char: i === differentIndex ? pair.different : pair.base,
        isDifferent: i === differentIndex
      });
    }

    // Calculate cell size based on grid
    const screenWidth = 660;
    const cellSize = Math.floor((screenWidth - (config.gridSize - 1) * 8 - 40) / config.gridSize);
    const cellWidth = Math.floor(100 / config.gridSize) - 1;
    const fontSize = Math.max(28, Math.floor(cellSize * 0.5));

    this.setData({
      gridSize: config.gridSize,
      cells,
      cellSize,
      cellWidth,
      fontSize,
      timeLeft: config.timeLimit,
      timeLeftStr: config.timeLimit.toFixed(1),
      timerPercent: 100,
      showComparison: false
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

    // Show comparison briefly
    this.setData({
      score,
      showComparison: true,
      comparisonTitle: '正确！',
      baseChar: this.currentPair.base,
      diffChar: this.currentPair.different,
      comparisonHint: '继续下一关...'
    });

    setTimeout(() => {
      this.setData({ level, showComparison: false });
      this.startLevel();
    }, 1500);
  },

  onWrong() {
    this.isProcessing = true;
    this.cleanup();

    this.setData({
      showComparison: true,
      comparisonTitle: '答错了！',
      baseChar: this.currentPair.base,
      diffChar: this.currentPair.different,
      comparisonHint: '挑战结束'
    });

    setTimeout(() => {
      this.endGame();
    }, 2000);
  },

  onTimeout() {
    this.isProcessing = true;
    this.cleanup();

    this.setData({
      showComparison: true,
      comparisonTitle: '时间到！',
      baseChar: this.currentPair.base,
      diffChar: this.currentPair.different,
      comparisonHint: '挑战结束',
      timeLeft: 0,
      timeLeftStr: '0.0',
      timerPercent: 0
    });

    setTimeout(() => {
      this.endGame();
    }, 2000);
  },

  endGame() {
    const { level, score } = this.data;
    const finalLevel = level - 1;
    const highestLevel = tt.getStorageSync('charHighestLevel') || 0;
    if (finalLevel > highestLevel) {
      tt.setStorageSync('charHighestLevel', finalLevel);
    }

    tt.redirectTo({
      url: `/pages/result/result?level=${finalLevel}&score=${score}`
    });
  },

  cleanup() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
});

const puzzleGenerator = require('../../utils/puzzle-generator');
const shapeRenderer = require('../../utils/shape-renderer');
const hitDetection = require('../../utils/hit-detection');

const app = getApp();

const CANVAS_WIDTH = 300;
const CANVAS_HEIGHT = 150;
const DIFF_TYPE_HINTS = {
  'color_shift': '颜色差异',
  'position_offset': '位置差异',
  'size_change': '大小差异',
  'rotation': '角度差异'
};

Page({
  data: {
    level: 1,
    score: 0,
    lives: [1, 2, 3],
    emptyLives: [],
    livesCount: 3,
    wrongTaps: 0,
    timerPercent: 100,
    timerWarning: false,
    diffTypeHint: '',
    showLevelComplete: false,
    levelScore: 0
  },

  puzzle: null,
  ctxOriginal: null,
  ctxModified: null,
  timerInterval: null,
  timeLimit: 15000,
  timeRemaining: 15000,
  gameActive: false,
  canvasRect: null,

  onLoad() {
    this.startLevel();
  },

  onUnload() {
    this.clearTimer();
  },

  onReady() {
    this.initCanvas();
  },

  initCanvas() {
    this.ctxOriginal = tt.createCanvasContext('canvasOriginal');
    this.ctxModified = tt.createCanvasContext('canvasModified');
  },

  clearTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  startLevel() {
    const level = this.data.level;
    this.puzzle = puzzleGenerator.generatePuzzle(level);
    this.timeLimit = Math.max(8000, 15000 - (level - 1) * 500);
    this.timeRemaining = this.timeLimit;

    this.setData({
      wrongTaps: 0,
      timerPercent: 100,
      timerWarning: false,
      diffTypeHint: DIFF_TYPE_HINTS[this.puzzle.diffType] || '未知',
      showLevelComplete: false
    });

    // Render after a short delay to ensure canvas is ready
    setTimeout(() => {
      this.renderPuzzle();
      this.startTimer();
    }, 100);
  },

  renderPuzzle() {
    if (!this.puzzle) return;

    // Render original shapes
    shapeRenderer.renderShapes(
      this.ctxOriginal,
      this.puzzle.originalShapes,
      CANVAS_WIDTH,
      CANVAS_HEIGHT
    );
    this.ctxOriginal.draw();

    // Render modified shapes
    shapeRenderer.renderShapes(
      this.ctxModified,
      this.puzzle.modifiedShapes,
      CANVAS_WIDTH,
      CANVAS_HEIGHT
    );
    this.ctxModified.draw();

    this.gameActive = true;
  },

  startTimer() {
    this.clearTimer();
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
        this.clearTimer();
        this.onTimeUp();
      }
    }, 50);
  },

  onTimeUp() {
    this.gameActive = false;
    this.loseLife();
  },

  onCanvasTapOriginal(e) {
    this.handleCanvasTap(e, 'original');
  },

  onCanvasTapModified(e) {
    this.handleCanvasTap(e, 'modified');
  },

  handleCanvasTap(e, canvasType) {
    if (!this.gameActive || !this.puzzle) return;

    const touch = e.touches[0];
    if (!touch) return;

    // Touch coordinates from canvas events are already in the canvas coordinate system
    const x = touch.x;
    const y = touch.y;

    // Check if tap hits the difference area
    const isHit = hitDetection.checkHit(
      x, y,
      this.puzzle.diffPosition,
      this.puzzle.diffShape.size
    );

    if (isHit) {
      this.onCorrectTap();
    } else {
      this.onWrongTap(x, y, canvasType);
    }
  },

  onCorrectTap() {
    this.clearTimer();
    this.gameActive = false;

    // Calculate score with time bonus
    const timeBonus = Math.floor((this.timeRemaining / this.timeLimit) * 100);
    const levelScore = 100 + timeBonus + this.data.level * 10;

    // Show highlight on both canvases
    const pos = this.puzzle.diffPosition;
    const size = this.puzzle.diffShape.size;

    shapeRenderer.drawHighlight(this.ctxOriginal, pos.x, pos.y, size);
    this.ctxOriginal.draw(true);
    shapeRenderer.drawHighlight(this.ctxModified, pos.x, pos.y, size);
    this.ctxModified.draw(true);

    this.setData({
      score: this.data.score + levelScore,
      levelScore: levelScore,
      showLevelComplete: true
    });

    // Next level after delay
    setTimeout(() => {
      this.setData({
        level: this.data.level + 1,
        showLevelComplete: false
      });
      this.startLevel();
    }, 1500);
  },

  onWrongTap(x, y, canvasType) {
    const wrongTaps = this.data.wrongTaps + 1;
    this.setData({ wrongTaps });

    // Draw X mark
    const ctx = canvasType === 'original' ? this.ctxOriginal : this.ctxModified;
    shapeRenderer.drawWrongMark(ctx, x, y);
    ctx.draw(true);

    if (wrongTaps >= 3) {
      this.loseLife();
    }

    tt.vibrateShort();
  },

  loseLife() {
    this.clearTimer();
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
      setTimeout(() => this.endGame(), 800);
    } else {
      // Show the correct answer then move to next level
      if (this.puzzle) {
        const pos = this.puzzle.diffPosition;
        const size = this.puzzle.diffShape.size;
        shapeRenderer.drawHighlight(this.ctxOriginal, pos.x, pos.y, size);
        this.ctxOriginal.draw(true);
        shapeRenderer.drawHighlight(this.ctxModified, pos.x, pos.y, size);
        this.ctxModified.draw(true);
      }

      setTimeout(() => {
        this.setData({ level: this.data.level + 1 });
        this.startLevel();
      }, 1500);
    }
  },

  endGame() {
    const { score, level } = this.data;

    if (score > app.globalData.highScore) {
      app.globalData.highScore = score;
    }
    if (level > app.globalData.bestLevel) {
      app.globalData.bestLevel = level;
    }

    tt.redirectTo({
      url: `/pages/result/result?score=${score}&level=${level}`
    });
  }
});

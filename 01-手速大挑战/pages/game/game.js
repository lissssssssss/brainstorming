const GameEngine = require('../../utils/game-engine.js');

Page({
  data: {
    phase: 'countdown',
    countdown: 3,
    tapCount: 0,
    timeLeft: 10.0,
    timeLeftStr: '10.0',
    timerPercent: 100,
    ripples: []
  },

  onLoad() {
    this.gameEngine = new GameEngine();
    this.startCountdown();
  },

  onUnload() {
    this.cleanup();
  },

  startCountdown() {
    let count = 3;
    this.setData({ countdown: count, phase: 'countdown' });

    this.countdownTimer = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(this.countdownTimer);
        this.startTapping();
      } else {
        this.setData({ countdown: count });
      }
    }, 1000);
  },

  startTapping() {
    this.gameEngine.start();
    this.setData({ phase: 'tapping', timeLeft: 10.0, timeLeftStr: '10.0', timerPercent: 100 });

    this.gameTimer = setInterval(() => {
      const elapsed = this.gameEngine.getElapsed();
      const timeLeft = Math.max(0, 10 - elapsed / 1000);
      const timerPercent = (timeLeft / 10) * 100;

      if (timeLeft <= 0) {
        this.endGame();
        return;
      }

      this.setData({ timeLeft, timeLeftStr: timeLeft.toFixed(1), timerPercent });
    }, 100);
  },

  onTap(e) {
    if (this.data.phase !== 'tapping') return;

    const result = this.gameEngine.recordTap();

    if (result.valid) {
      const ripples = this.data.ripples.slice(-5);
      ripples.push({
        id: Date.now() + Math.random(),
        x: (e.detail && e.detail.x) || 150,
        y: (e.detail && e.detail.y) || 300
      });

      this.setData({
        tapCount: result.count,
        ripples: ripples
      });
    }
  },

  endGame() {
    clearInterval(this.gameTimer);
    this.gameEngine.stop();

    const finalCount = this.gameEngine.getValidCount();
    this.setData({ phase: 'finished', tapCount: finalCount, timeLeft: 0, timeLeftStr: '0.0', timerPercent: 0 });

    const bestScore = tt.getStorageSync('bestScore') || 0;
    if (finalCount > bestScore) {
      tt.setStorageSync('bestScore', finalCount);
    }

    setTimeout(() => {
      tt.navigateTo({
        url: `/pages/result/result?score=${finalCount}`
      });
    }, 1500);
  },

  cleanup() {
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    if (this.gameTimer) clearInterval(this.gameTimer);
  }
});

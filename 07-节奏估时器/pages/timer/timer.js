const PrecisionTimer = require('../../utils/precision-timer.js');

Page({
  data: {
    state: 'waiting', // waiting, counting, roundResult
    currentRound: 1,
    targetTime: 5,
    estimatedTime: '0.000',
    errorDisplay: '0.000',
    errorClass: 'good',
    errorDirection: '',
    roundResults: []
  },

  mode: '5',
  timer: null,
  targets: [],
  results: [],

  onLoad(options) {
    this.mode = options.mode || '5';
    this.generateTargets();
    this.setData({
      targetTime: this.targets[0]
    });
  },

  onUnload() {
    if (this.timer) {
      this.timer.stop();
    }
  },

  generateTargets() {
    this.targets = [];
    for (let i = 0; i < 5; i++) {
      if (this.mode === 'random') {
        // Random between 3 and 15
        const options = [3, 4, 5, 6, 7, 8, 10, 12, 15];
        this.targets.push(options[Math.floor(Math.random() * options.length)]);
      } else {
        this.targets.push(parseInt(this.mode));
      }
    }
  },

  startCounting() {
    this.timer = new PrecisionTimer();
    this.timer.start();
    this.setData({ state: 'counting' });
  },

  stopCounting() {
    if (!this.timer) return;

    const elapsed = this.timer.stop();
    const target = this.data.targetTime;
    const error = Math.abs(elapsed - target);
    const estimated = elapsed.toFixed(3);
    const errorDisplay = error.toFixed(3);

    let errorClass = 'good';
    if (error > 1) errorClass = 'bad';
    else if (error > 0.5) errorClass = 'bad';
    else if (error > 0.3) errorClass = 'ok';

    let errorDirection = '';
    if (elapsed > target) {
      errorDirection = `偏慢了 ${(elapsed - target).toFixed(3)} 秒`;
    } else if (elapsed < target) {
      errorDirection = `偏快了 ${(target - elapsed).toFixed(3)} 秒`;
    } else {
      errorDirection = '完美!';
    }

    // Save round result
    const roundResult = {
      target: target,
      estimated: estimated,
      error: errorDisplay,
      errorClass: errorClass,
      rawError: error
    };
    this.results.push(roundResult);

    const roundResults = this.results.map((r, i) => ({
      ...r,
      index: i
    }));

    this.setData({
      state: 'roundResult',
      estimatedTime: estimated,
      errorDisplay: errorDisplay,
      errorClass: errorClass,
      errorDirection: errorDirection,
      roundResults: roundResults
    });
  },

  nextRound() {
    const currentRound = this.data.currentRound;

    if (currentRound >= 5) {
      // Game over, go to results
      const resultsJson = JSON.stringify(this.results);
      tt.setStorageSync('timerResults', resultsJson);
      tt.setStorageSync('timerMode', this.mode);
      tt.redirectTo({
        url: '/pages/result/result'
      });
      return;
    }

    const nextRound = currentRound + 1;
    const nextTarget = this.targets[nextRound - 1];

    this.setData({
      state: 'waiting',
      currentRound: nextRound,
      targetTime: nextTarget
    });
  }
});

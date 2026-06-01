const { createTimer } = require('../../utils/timer.js');

Page({
  data: {
    state: 'idle', // idle, waiting, ready, tooEarly, result
    currentRound: 1,
    roundResults: [],
    lastTime: 0,
    rounds: [0, 1, 2, 3, 4]
  },

  onLoad() {
    this.timer = createTimer();
    this.delayTimeout = null;
  },

  onUnload() {
    this.cleanup();
  },

  onTap() {
    const { state } = this.data;

    switch (state) {
      case 'idle':
        this.startWaiting();
        break;
      case 'waiting':
        this.tooEarly();
        break;
      case 'ready':
        this.recordReaction();
        break;
      case 'tooEarly':
        this.startWaiting();
        break;
      case 'result':
        if (this.data.currentRound <= 5) {
          this.startWaiting();
        }
        break;
    }
  },

  startWaiting() {
    this.setData({ state: 'waiting' });

    // Random delay between 1-5 seconds
    const delay = 1000 + Math.random() * 4000;

    this.delayTimeout = setTimeout(() => {
      this.showGreen();
    }, delay);
  },

  showGreen() {
    this.timer.start();
    this.setData({ state: 'ready' });
  },

  tooEarly() {
    if (this.delayTimeout) {
      clearTimeout(this.delayTimeout);
      this.delayTimeout = null;
    }
    this.setData({ state: 'tooEarly' });
  },

  recordReaction() {
    const reactionTime = this.timer.stop();
    const roundResults = [...this.data.roundResults, reactionTime];
    const currentRound = this.data.currentRound + 1;

    this.setData({
      state: 'result',
      lastTime: reactionTime,
      roundResults,
      currentRound
    });

    // If all 5 rounds complete, go to result page
    if (roundResults.length >= 5) {
      setTimeout(() => {
        const timesStr = roundResults.join(',');
        tt.redirectTo({
          url: `/pages/result/result?times=${timesStr}`
        });
      }, 1500);
    }
  },

  cleanup() {
    if (this.delayTimeout) {
      clearTimeout(this.delayTimeout);
      this.delayTimeout = null;
    }
  }
});

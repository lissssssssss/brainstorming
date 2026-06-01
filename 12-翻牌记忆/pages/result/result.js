const scoring = require('../../utils/scoring');
const app = getApp();

const DIFF_LABELS = {
  '3x4': '3x4 简单',
  '4x4': '4x4 普通',
  '4x5': '4x5 困难',
  '5x6': '5x6 地狱'
};

Page({
  data: {
    score: 0,
    steps: 0,
    timeDisplay: '00:00',
    efficiency: 0,
    stars: 0,
    starsArray: [],
    emptyStars: [],
    diffLabel: '',
    isNewRecord: false
  },

  diffId: '4x4',

  onLoad(options) {
    const score = parseInt(options.score) || 0;
    const steps = parseInt(options.steps) || 0;
    const timeSeconds = parseInt(options.time) || 0;
    const stars = parseInt(options.stars) || 0;
    const efficiency = parseInt(options.efficiency) || 0;
    this.diffId = options.diff || '4x4';

    const starsArray = [];
    const emptyStars = [];
    for (let i = 0; i < stars; i++) starsArray.push(i);
    for (let i = 0; i < 3 - stars; i++) emptyStars.push(i);

    // Check if new record
    const records = app.globalData.records || {};
    const record = records[this.diffId];
    const isNewRecord = record && record.bestSteps === steps;

    this.setData({
      score,
      steps,
      timeDisplay: scoring.formatTime(timeSeconds),
      efficiency,
      stars,
      starsArray,
      emptyStars,
      diffLabel: DIFF_LABELS[this.diffId] || this.diffId,
      isNewRecord
    });
  },

  playAgain() {
    const diffMap = {
      '3x4': { rows: 3, cols: 4 },
      '4x4': { rows: 4, cols: 4 },
      '4x5': { rows: 4, cols: 5 },
      '5x6': { rows: 5, cols: 6 }
    };
    const diff = diffMap[this.diffId] || { rows: 4, cols: 4 };

    tt.redirectTo({
      url: `/pages/game/game?rows=${diff.rows}&cols=${diff.cols}&id=${this.diffId}`
    });
  },

  goHome() {
    tt.reLaunch({
      url: '/pages/index/index'
    });
  }
});

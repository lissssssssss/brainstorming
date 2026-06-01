const { getRating, calculateAverage } = require('../../utils/rating.js');

Page({
  data: {
    roundTimes: [],
    avgTime: 0,
    fastestTime: 0,
    slowestTime: 0,
    bestTime: 0,
    rating: '',
    ratingClass: ''
  },

  onLoad(options) {
    const times = options.times.split(',').map(Number);
    this.processResults(times);
  },

  processResults(times) {
    const avgTime = calculateAverage(times);
    const fastestTime = Math.min(...times);
    const slowestTime = Math.max(...times);
    const ratingInfo = getRating(avgTime);

    // Mark excluded rounds (highest and lowest)
    const roundTimes = times.map((time, index) => {
      const excluded = (time === fastestTime && times.indexOf(fastestTime) === index) ||
                       (time === slowestTime && times.lastIndexOf(slowestTime) === index);
      const isBest = time === fastestTime && !excluded;
      return { time, excluded, isBest };
    });

    // Only mark one fastest and one slowest as excluded
    let foundMin = false;
    let foundMax = false;
    roundTimes.forEach(item => {
      item.excluded = false;
      item.isBest = false;
    });

    for (let i = 0; i < roundTimes.length; i++) {
      if (!foundMin && roundTimes[i].time === fastestTime) {
        roundTimes[i].excluded = true;
        foundMin = true;
      } else if (!foundMax && roundTimes[i].time === slowestTime) {
        roundTimes[i].excluded = true;
        foundMax = true;
      }
    }

    // Find the best non-excluded time
    let bestInRound = Infinity;
    roundTimes.forEach(item => {
      if (!item.excluded && item.time < bestInRound) {
        bestInRound = item.time;
      }
    });
    roundTimes.forEach(item => {
      if (!item.excluded && item.time === bestInRound) {
        item.isBest = true;
      }
    });

    // Update best time in storage
    const storedBest = tt.getStorageSync('bestReactionTime') || 9999;
    const bestTime = Math.min(storedBest, avgTime);
    if (avgTime < storedBest) {
      tt.setStorageSync('bestReactionTime', avgTime);
    }

    this.setData({
      roundTimes,
      avgTime,
      fastestTime,
      slowestTime,
      bestTime,
      rating: ratingInfo.name,
      ratingClass: ratingInfo.class
    });
  },

  retry() {
    tt.redirectTo({
      url: '/pages/test/test'
    });
  },

  goHome() {
    tt.reLaunch({
      url: '/pages/index/index'
    });
  },

  onShareAppMessage() {
    const { avgTime, rating } = this.data;
    return {
      title: `我的反应速度是${avgTime}ms（${rating}级别），你比我快吗？`,
      path: '/pages/index/index'
    };
  }
});

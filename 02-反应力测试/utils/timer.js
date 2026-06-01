/**
 * High-precision timer utility for reaction time measurement
 */

function createTimer() {
  let startTime = 0;

  return {
    /**
     * Start the timer
     */
    start() {
      startTime = Date.now();
    },

    /**
     * Stop the timer and return elapsed time in milliseconds
     * @returns {number} Elapsed time in ms
     */
    stop() {
      const elapsed = Date.now() - startTime;
      startTime = 0;
      return elapsed;
    },

    /**
     * Get current elapsed time without stopping
     * @returns {number} Elapsed time in ms
     */
    getElapsed() {
      if (startTime === 0) return 0;
      return Date.now() - startTime;
    },

    /**
     * Check if timer is running
     * @returns {boolean}
     */
    isRunning() {
      return startTime > 0;
    },

    /**
     * Reset the timer
     */
    reset() {
      startTime = 0;
    }
  };
}

/**
 * Create a countdown timer
 * @param {number} duration - Duration in ms
 * @param {function} onTick - Callback for each tick (receives remaining ms)
 * @param {function} onComplete - Callback when timer completes
 * @param {number} interval - Tick interval in ms (default 100)
 */
function createCountdown(duration, onTick, onComplete, interval = 100) {
  let timerId = null;
  let remaining = duration;
  let startTime = 0;

  function start() {
    startTime = Date.now();
    timerId = setInterval(() => {
      remaining = duration - (Date.now() - startTime);
      if (remaining <= 0) {
        remaining = 0;
        stop();
        if (onComplete) onComplete();
      } else {
        if (onTick) onTick(remaining);
      }
    }, interval);
  }

  function stop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function getRemainingTime() {
    return remaining;
  }

  return { start, stop, getRemainingTime };
}

module.exports = {
  createTimer,
  createCountdown
};

const SequenceManager = require('../../utils/sequence-manager.js');
const Animation = require('../../utils/animation.js');

Page({
  data: {
    level: 1,
    statusText: '准备开始...',
    activeColor: '',
    gameState: 'idle', // idle, showing, input, success, fail
    inputIndex: 0,
    sequenceLength: 0,
    progressPercent: 0,
    speedLabel: '正常'
  },

  onLoad() {
    this.sequenceManager = new SequenceManager();
    this.inputSequence = [];
    this.showTimer = null;
    this.showIndex = 0;
    this.isShowingSequence = false;
    this.showTimerIds = [];
    this.activeColorTimer = null;
    this.startRound();
  },

  onUnload() {
    this.clearTimers();
  },

  clearTimers() {
    if (this.showTimer) {
      clearTimeout(this.showTimer);
      this.showTimer = null;
    }
    if (this.showTimerIds && this.showTimerIds.length > 0) {
      this.showTimerIds.forEach(id => clearTimeout(id));
      this.showTimerIds = [];
    }
    if (this.activeColorTimer) {
      clearTimeout(this.activeColorTimer);
      this.activeColorTimer = null;
    }
    this.isShowingSequence = false;
  },

  startRound() {
    this.sequenceManager.addStep();
    const sequence = this.sequenceManager.getSequence();
    this.inputSequence = [];
    this.showIndex = 0;

    const speed = this.getSpeed();
    const speedLabel = this.getSpeedLabel();

    this.setData({
      level: sequence.length,
      statusText: '请观察序列...',
      gameState: 'showing',
      inputIndex: 0,
      sequenceLength: sequence.length,
      progressPercent: 0,
      speedLabel: speedLabel
    });

    this.isShowingSequence = true;
    this.showTimerIds = [];

    const timerId = setTimeout(() => {
      this.showSequence(sequence, speed);
    }, 800);
    this.showTimerIds.push(timerId);
  },

  getSpeed() {
    const level = this.sequenceManager.getSequence().length;
    if (level <= 4) return 800;
    if (level <= 7) return 650;
    if (level <= 10) return 500;
    if (level <= 14) return 400;
    return 300;
  },

  getSpeedLabel() {
    const level = this.sequenceManager.getSequence().length;
    if (level <= 4) return '正常';
    if (level <= 7) return '较快';
    if (level <= 10) return '快速';
    if (level <= 14) return '极速';
    return '闪电';
  },

  showSequence(sequence, speed) {
    if (!this.isShowingSequence) return;

    if (this.showIndex >= sequence.length) {
      this.isShowingSequence = false;
      this.setData({
        activeColor: '',
        statusText: '请按顺序点击!',
        gameState: 'input'
      });
      return;
    }

    const color = sequence[this.showIndex];
    this.setData({ activeColor: color });

    this.showTimer = setTimeout(() => {
      if (!this.isShowingSequence) return;
      this.setData({ activeColor: '' });
      const timerId = setTimeout(() => {
        if (!this.isShowingSequence) return;
        this.showIndex++;
        this.showSequence(sequence, speed);
      }, 200);
      this.showTimerIds.push(timerId);
    }, speed);
    this.showTimerIds.push(this.showTimer);
  },

  onBlockTap(e) {
    if (this.data.gameState !== 'input') return;

    const color = e.currentTarget.dataset.color;
    const sequence = this.sequenceManager.getSequence();
    const currentIndex = this.inputSequence.length;

    // Flash the tapped block - clear previous timer to avoid overwrite
    if (this.activeColorTimer) {
      clearTimeout(this.activeColorTimer);
      this.activeColorTimer = null;
    }
    this.setData({ activeColor: color });
    this.activeColorTimer = setTimeout(() => {
      this.setData({ activeColor: '' });
      this.activeColorTimer = null;
    }, 200);

    if (color === sequence[currentIndex]) {
      this.inputSequence.push(color);
      const newIndex = this.inputSequence.length;
      const percent = Math.floor((newIndex / sequence.length) * 100);

      this.setData({
        inputIndex: newIndex,
        progressPercent: percent
      });

      if (newIndex === sequence.length) {
        // Round complete
        this.setData({
          statusText: '正确! 准备下一轮...',
          gameState: 'success'
        });
        setTimeout(() => {
          this.startRound();
        }, 1200);
      }
    } else {
      // Game over
      this.setData({
        statusText: '错误! 游戏结束',
        gameState: 'fail'
      });

      const finalLevel = sequence.length - 1;
      const bestLevel = tt.getStorageSync('bestLevel') || 0;
      if (finalLevel > bestLevel) {
        tt.setStorageSync('bestLevel', finalLevel);
      }

      setTimeout(() => {
        tt.redirectTo({
          url: `/pages/result/result?level=${finalLevel}`
        });
      }, 1500);
    }
  }
});

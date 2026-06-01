var wheelPhysics = require('../../utils/wheel-physics');

Page({
  data: {
    mode: 'normal',
    rotation: 0,
    isSpinning: false,
    result: '',
    showResult: false
  },

  wheel: null,

  onLoad: function(options) {
    this.setData({ mode: options.mode || 'normal' });
    this.wheel = new wheelPhysics.WheelPhysics();
    var that = this;

    this.wheel.onUpdate = function(angle) {
      that.setData({ rotation: angle });
    };

    this.wheel.onStop = function(angle) {
      var result = that.wheel.getResult(angle);
      that.setData({
        isSpinning: false,
        result: result,
        showResult: true
      });

      // Navigate to question after short delay
      setTimeout(function() {
        tt.navigateTo({
          url: '/pages/question/question?mode=' + that.data.mode + '&type=' + result
        });
        that.setData({ showResult: false });
      }, 1000);
    };
  },

  onSpin: function() {
    if (this.data.isSpinning) return;

    this.setData({ isSpinning: true, showResult: false });
    var velocity = 15 + Math.random() * 15;
    this.wheel.spin(velocity);
  },

  onUnload: function() {
    if (this.wheel) {
      this.wheel.stop();
    }
  }
});

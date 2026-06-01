var shapes = require('../../utils/shapes');
var paintEngine = require('../../utils/paint-engine');

Page({
  data: {
    shapeId: 'circle',
    shapeName: '',
    outOfBounds: 0,
    maxOutOfBounds: 3,
    coverage: 0,
    selectedColor: '#4CAF50',
    colors: ['#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0', '#00BCD4'],
    brushSize: 15,
    isGameOver: false
  },

  engine: null,
  canvasWidth: 300,
  canvasHeight: 300,
  moveCount: 0,
  lastCoverageUpdate: 0,

  onLoad: function(options) {
    var shapeId = options.shape || 'circle';
    var shape = shapes.getShapeById(shapeId);
    this.setData({
      shapeId: shapeId,
      shapeName: shape.name
    });

    this.initCanvas(shape);
  },

  initCanvas: function(shape) {
    var that = this;
    var query = tt.createSelectorQuery();
    query.select('#paintCanvas')
      .fields({ node: true, size: true })
      .exec(function(res) {
        if (!res[0]) {
          console.error('Canvas not found');
          return;
        }
        var canvas = res[0].node;
        var ctx = canvas.getContext('2d');
        var dpr = tt.getSystemInfoSync().pixelRatio;

        // Get actual size from layout
        var width = res[0].width || 300;
        var height = res[0].height || 300;

        that.canvasWidth = Math.floor(width);
        that.canvasHeight = Math.floor(height);

        canvas.width = that.canvasWidth * dpr;
        canvas.height = that.canvasHeight * dpr;
        ctx.scale(dpr, dpr);

        // Initialize paint engine
        that.engine = new paintEngine.PaintEngine(
          canvas, ctx, shape,
          that.canvasWidth, that.canvasHeight
        );

        that.engine.onOutOfBounds = function(count) {
          that.setData({ outOfBounds: count });
          tt.vibrateShort();
        };

        that.engine.onGameOver = function() {
          that.setData({ isGameOver: true });
          var coverage = that.engine.getCoverage();
          that.setData({ coverage: coverage });
          setTimeout(function() {
            tt.redirectTo({
              url: '/pages/result/result?coverage=' + coverage + '&shape=' + that.data.shapeId
            });
          }, 1000);
        };

        that.engine.init();
      });
  },

  onTouchStart: function(e) {
    if (this.data.isGameOver || !this.engine) return;
    var touch = e.touches[0];
    var x = touch.x;
    var y = touch.y;
    this.engine.startStroke(x, y);
    this.updateCoverage();
  },

  onTouchMove: function(e) {
    if (this.data.isGameOver || !this.engine) return;
    var touch = e.touches[0];
    var x = touch.x;
    var y = touch.y;
    this.engine.continueStroke(x, y);

    // Throttled coverage update: every 10 moves or every 100ms
    this.moveCount++;
    var now = Date.now();
    if (this.moveCount % 10 === 0 || (now - this.lastCoverageUpdate) >= 100) {
      this.lastCoverageUpdate = now;
      this.updateCoverage();
    }
  },

  onTouchEnd: function() {
    if (this.data.isGameOver || !this.engine) return;
    this.engine.endStroke();
    this.updateCoverage();
  },

  updateCoverage: function() {
    if (!this.engine) return;
    var coverage = this.engine.getCoverage();
    this.setData({ coverage: coverage });
  },

  onSelectColor: function(e) {
    var color = e.currentTarget.dataset.color;
    this.setData({ selectedColor: color });
    if (this.engine) {
      this.engine.setBrushColor(color);
    }
  },

  onFinish: function() {
    if (!this.engine) return;
    var coverage = this.engine.getCoverage();
    tt.redirectTo({
      url: '/pages/result/result?coverage=' + coverage + '&shape=' + this.data.shapeId
    });
  }
});

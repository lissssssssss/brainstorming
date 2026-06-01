var cardRenderer = require('../../utils/card-renderer');

Page({
  data: {
    persona: null,
    categoryName: '',
    luckyColor: null,
    luckyNumber: 0,
    advice: '',
    nickname: '',
    date: '',
    gradientStyle: ''
  },

  resultData: null,

  onLoad: function(options) {
    try {
      var data = tt.getStorageSync('resultData');
      if (!data) {
        console.error('No result data found in storage');
        tt.navigateBack();
        return;
      }
      this.resultData = data;
      this.setData({
        persona: data.persona,
        categoryName: data.categoryName,
        luckyColor: data.luckyColor,
        luckyNumber: data.luckyNumber,
        advice: data.advice,
        nickname: data.nickname,
        date: data.date,
        gradientStyle: 'background: linear-gradient(135deg, ' + data.persona.colors[0] + ', ' + data.persona.colors[1] + ')'
      });
    } catch (e) {
      console.error('Failed to parse result data', e);
      tt.navigateBack();
    }
  },

  onShareCard: function() {
    var that = this;
    var query = tt.createSelectorQuery();
    query.select('#shareCanvas')
      .fields({ node: true, size: true })
      .exec(function(res) {
        if (!res[0]) {
          tt.showToast({ title: '生成失败', icon: 'none' });
          return;
        }
        var canvas = res[0].node;
        var ctx = canvas.getContext('2d');
        var dpr = tt.getSystemInfoSync().pixelRatio;
        var width = 375;
        var height = 560;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        cardRenderer.renderCard(ctx, that.resultData, width, height);

        // Save to temp file
        tt.canvasToTempFilePath({
          canvas: canvas,
          success: function(res) {
            tt.saveImageToPhotosAlbum({
              filePath: res.tempFilePath,
              success: function() {
                tt.showToast({ title: '已保存到相册', icon: 'success' });
              },
              fail: function() {
                tt.showToast({ title: '保存失败', icon: 'none' });
              }
            });
          }
        });
      });
  },

  onRetry: function() {
    tt.reLaunch({ url: '/pages/index/index' });
  },

  onShareAppMessage: function() {
    return {
      title: this.data.nickname + '的今日人设是「' + this.data.persona.name + '」，来看看你的！',
      path: '/pages/index/index'
    };
  }
});

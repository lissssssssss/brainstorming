var shapes = require('../../utils/shapes');

Page({
  data: {
    coverage: 0,
    shapeId: '',
    shapeName: '',
    grade: '',
    gradeColor: '',
    gradeEmoji: '',
    message: ''
  },

  onLoad: function(options) {
    var coverage = parseInt(options.coverage) || 0;
    var shapeId = options.shape || 'circle';
    var shape = shapes.getShapeById(shapeId);

    var grade, gradeColor, gradeEmoji, message;

    if (coverage >= 90) {
      grade = 'S';
      gradeColor = '#FFD700';
      gradeEmoji = '🏆';
      message = '完美！你是涂色大师！';
    } else if (coverage >= 75) {
      grade = 'A';
      gradeColor = '#4CAF50';
      gradeEmoji = '🌟';
      message = '太棒了！涂得非常好！';
    } else if (coverage >= 60) {
      grade = 'B';
      gradeColor = '#2196F3';
      gradeEmoji = '👍';
      message = '不错哦，继续加油！';
    } else if (coverage >= 40) {
      grade = 'C';
      gradeColor = '#FF9800';
      gradeEmoji = '😊';
      message = '还可以，再试试看？';
    } else {
      grade = 'D';
      gradeColor = '#E91E63';
      gradeEmoji = '💪';
      message = '多多练习，你能做得更好！';
    }

    this.setData({
      coverage: coverage,
      shapeId: shapeId,
      shapeName: shape.name,
      grade: grade,
      gradeColor: gradeColor,
      gradeEmoji: gradeEmoji,
      message: message
    });
  },

  onRetry: function() {
    tt.redirectTo({
      url: '/pages/game/game?shape=' + this.data.shapeId
    });
  },

  onChangeShape: function() {
    tt.reLaunch({ url: '/pages/index/index' });
  },

  onShareAppMessage: function() {
    return {
      title: '我在涂色不出界中涂了' + this.data.shapeName + '，覆盖率' + this.data.coverage + '%！',
      path: '/pages/index/index'
    };
  }
});
